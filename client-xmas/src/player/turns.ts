// The words for whose turn it is, the same on the Terminal, the phones and the
// admin's page.
import type { Turn } from '../terminal/api'

export const personName = (name: string | null) => name ?? 'No name'

export const whoseTurn = (name: string | null) => (name === null ? 'A present with no name' : `${name}'s turn`)

/** "Open 2 this round", "1 more" or "Open together"; nothing for one present alone. */
export function howMany({ more, items }: Pick<Turn, 'more' | 'items'>): string {
  if (items.length > 1) return `Open ${items.length} this round`
  if (items[0].length > 1) return 'Open together'
  return more ? '1 more' : ''
}
