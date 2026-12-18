// "Scan in order": the family opens the items' tags in their right order. Each
// counted scan is one action, its step the scan's place in the run. The family is
// never sent a tag, a label, the order or which item is next.
import type { FinaleKind, PlayContext } from './xmasFinaleKinds'

export interface ScanItem {
  tag: string
  label: string
}

/** Before a tag in an action's value: the Remote marked the item, nobody scanned it. */
export const MARKED = 'marked:'

const itemsOf = (ctx: PlayContext) => (ctx.game.settings as unknown as { items: ScanItem[] }).items

export function orderState(ctx: PlayContext) {
  const items = itemsOf(ctx)
  let right = 0
  let wrong = 0
  let last: { userId: number | null; result: 'right' | 'wrong' } | null = null
  for (const { userId, value } of [...ctx.all].sort((a, b) => a.step - b.step)) {
    const marked = value.startsWith(MARKED)
    const ok = (marked ? value.slice(MARKED.length) : value) === items[right]?.tag
    right = ok ? right + 1 : 0
    if (!ok) wrong++
    last = { userId: marked ? null : userId, result: ok ? 'right' : 'wrong' }
  }
  // Finished from the Remote, every light is green however far they got.
  if (ctx.game.run?.status === 'solved') right = items.length
  return { items, right, tries: wrong + 1, last }
}

function view(ctx: PlayContext) {
  const { items, right, tries, last } = orderState(ctx)
  return {
    text: ctx.game.text,
    total: items.length,
    right,
    tries,
    last: last && { name: ctx.family.find((p) => p.userId === last.userId)?.name ?? null, result: last.result },
    elf: ctx.elfName,
  }
}

export const scanOrderKind: FinaleKind = {
  tv: view,
  player: view,
  scans: {
    scan(ctx, publicId) {
      const { items, right } = orderState(ctx)
      if (!items.some((i) => i.tag === publicId)) return null
      // The one just accepted, again: two people at once, or a phone reloading.
      if (items[right - 1]?.tag === publicId) return { result: 'repeat' }
      return { result: items[right]?.tag === publicId ? 'right' : 'wrong', record: publicId }
    },
    solved: (ctx) => orderState(ctx).right === itemsOf(ctx).length,
  },
}
