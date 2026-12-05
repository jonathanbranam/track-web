import type { GameClue } from './api'

/** The banner for what is new in the hunt, or null. A step that has only appeared is not an unlock. */
export function huntNotice(clues: Pick<GameClue, 'state' | 'isNew'>[]): string | null {
  const fresh = clues.filter((c) => c.isNew)
  if (fresh.length === 0) return null
  if (fresh.some((c) => c.state === 'unlocked')) return 'NEW: something was unlocked in the hunt. Tap to open.'
  return 'NEW: a puzzle step is waiting in the hunt. Tap to open.'
}
