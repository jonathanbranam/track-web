// Marking presents opened from the admin's Xmas morning screen, and taking it back
// (openspec/specs/xmas-gifts, "Marking opened from the Opening screen").
import { openPresent } from '../player/api'
import { adminApi, type Gift } from './api'

export interface Marked {
  /** What this mark itself opened, and so all its Undo takes back. */
  gifts: Gift[]
  /** Box IDs that were opened before it, left alone. */
  already: string[]
  /** Box IDs of no present in use. */
  unknown: string[]
  warnings: string[]
  /** Something was not saved; `gifts` still has what was. */
  error?: string
}

type Api = Pick<typeof adminApi, 'gifts' | 'markOpened' | 'clearOpened'> & { openPresent: typeof openPresent }
const realApi: Api = { ...adminApi, openPresent }

const box = (g: Gift) => g.boxId.toUpperCase()
const who = (g: Gift) => g.recipient ?? 'No name'

export const describeGift = (g: Gift) => `${who(g)}: ${box(g)}, ${g.paper ? `${g.paper} paper` : 'paper not noted'}`

const list = (gifts: Gift[]) => gifts.map((g) => `${box(g)} (${who(g)})`).join(', ')

/** What it should have waited for, and the rest of its set, both still unopened. */
function warningsFor(gift: Gift, gifts: Gift[]): string[] {
  const byId = new Map(gifts.map((g) => [g.id, g]))
  const isLeft = (g: Gift | undefined) => !!g && !g.retired && !g.openedAt
  const seen = new Set([gift.id])
  let first: Gift | undefined
  for (let id = gift.openAfter; id !== null && !seen.has(id) && !first; id = byId.get(id)?.openAfter ?? null) {
    seen.add(id)
    if (isLeft(byId.get(id))) first = byId.get(id)
  }
  const set = gift.openWith.flatMap((id) => byId.get(id) ?? []).filter(isLeft)
  return [
    ...(first ? [`${box(gift)} was to wait for ${list([first])}.`] : []),
    ...(set.length ? [`${box(gift)} is to be opened together with ${list(set)}.`] : []),
  ]
}

/** Marks exactly these boxes, those not opened yet. */
export async function markOpened(boxIds: string[], api: Api = realApi): Promise<Marked> {
  const result: Marked = { gifts: [], already: [], unknown: [], warnings: [] }
  try {
    // Read afresh: the page may be some seconds behind the phones.
    const { gifts } = await api.gifts()
    const left: Gift[] = []
    for (const id of boxIds) {
      const gift = gifts.find((g) => !g.retired && box(g) === id.toUpperCase())
      if (!gift) result.unknown.push(id.toUpperCase())
      else if (gift.openedAt) result.already.push(box(gift))
      else left.push(gift)
    }
    const ids = left.map((g) => g.id)
    const inSet = left.length > 1 ? gifts.filter((g) => left[0].openWith.includes(g.id) && !g.retired && !g.openedAt) : []
    // In one go when that marks these and no others, so that the set counts for one turn.
    if (left.length > 1 && inSet.length === left.length - 1 && inSet.every((g) => ids.includes(g.id))) {
      await api.openPresent(left[0].boxId, true)
      result.gifts = left
    } else {
      for (const gift of left) {
        await api.markOpened(gift.id)
        result.gifts.push(gift)
      }
    }
    if (boxIds.length === 1) result.warnings = result.gifts.flatMap((g) => warningsFor(g, gifts))
  } catch (e) {
    result.error = (e as Error).message
  }
  return result
}

/** Puts these back. Answers those still marked, with why, when it could not. */
export async function undoOpened(gifts: Gift[], api: Api = realApi): Promise<{ left: Gift[]; error?: string }> {
  for (const [i, gift] of gifts.entries()) {
    try {
      await api.clearOpened(gift.id)
    } catch (e) {
      return { left: gifts.slice(i), error: (e as Error).message }
    }
  }
  return { left: [] }
}
