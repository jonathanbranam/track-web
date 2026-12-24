// "Scan in order": the family opens the items' tags in their right order. Each
// counted scan is one action, its step the scan's place in the run. The family is
// never sent a tag, a label, the order or which item is next.
import type { FinaleKind, PlayContext } from './xmasFinaleKinds'

export interface ScanItem {
  tag: string
  label: string
  rudy?: string
}

/** Before a tag in an action's value: the Remote marked the item, nobody scanned it. */
export const MARKED = 'marked:'

const itemsOf = (ctx: PlayContext) => (ctx.game.settings as unknown as { items: ScanItem[] }).items
/** The wrong ones: scanning one is a wrong scan, and they are in no count. */
export const decoysOf = (ctx: PlayContext) => (ctx.game.settings as unknown as { decoys?: ScanItem[] }).decoys ?? []

export function orderState(ctx: PlayContext) {
  const items = itemsOf(ctx)
  let right = 0
  let wrong = 0
  let last: { userId: number | null; result: 'right' | 'wrong'; tag: string } | null = null
  /** When each item's light first came on, in the items' order: what has been heard. */
  const lit: string[] = []
  for (const { userId, value, at } of [...ctx.all].sort((a, b) => a.step - b.step)) {
    const marked = value.startsWith(MARKED)
    const tag = marked ? value.slice(MARKED.length) : value
    const ok = tag === items[right]?.tag
    right = ok ? right + 1 : 0
    if (!ok) wrong++
    if (right > lit.length) lit.push(at)
    last = { userId: marked ? null : userId, result: ok ? 'right' : 'wrong', tag }
  }
  /** His line for the light that came on last, if the last scan was right. */
  const line = (last?.result === 'right' && items[right - 1]?.rudy) || null
  // Finished from the Remote, every light is green however far they got.
  if (ctx.game.run?.status === 'solved') right = items.length
  /** His line for the last scan, if it was of a wrong one that has a line. */
  const laugh = (last?.result === 'wrong' && decoysOf(ctx).find((d) => d.tag === last!.tag)?.rudy) || null
  return { items, right, tries: wrong + 1, last, line, laugh, lit }
}

function view(ctx: PlayContext) {
  const { items, right, tries, last, line } = orderState(ctx)
  const { system } = ctx.game.settings as { system?: string }
  return {
    text: ctx.game.text,
    ...(system && { system }),
    total: items.length,
    right,
    tries,
    last: last && { name: ctx.family.find((p) => p.userId === last.userId)?.name ?? null, result: last.result },
    elf: ctx.elfName,
    ...(line && { line }),
  }
}

// Phones show none of his reaction to a wrong scan, so only the TV is sent it.
function tv(ctx: PlayContext) {
  const { laugh } = orderState(ctx)
  return { ...view(ctx), ...(laugh && { laugh }) }
}

export const scanOrderKind: FinaleKind = {
  tv,
  player: view,
  scans: {
    scan(ctx, publicId) {
      const { items, right } = orderState(ctx)
      if (![...items, ...decoysOf(ctx)].some((i) => i.tag === publicId)) return null
      // The one just accepted, again: two people at once, or a phone reloading.
      if (items[right - 1]?.tag === publicId) return { result: 'repeat' }
      return { result: items[right]?.tag === publicId ? 'right' : 'wrong', record: publicId }
    },
    solved: (ctx) => orderState(ctx).right === itemsOf(ctx).length,
  },
}
