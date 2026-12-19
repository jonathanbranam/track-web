import type { Game, GameClue } from './api'

/** The banner for what is new in the hunt, or null. A step that has only appeared is not an unlock. */
export function huntNotice(clues: Pick<GameClue, 'state' | 'isNew'>[]): string | null {
  const fresh = clues.filter((c) => c.isNew)
  if (fresh.length === 0) return null
  if (fresh.some((c) => c.state === 'unlocked')) return 'NEW: something was unlocked in the hunt. Tap to open.'
  return 'NEW: a puzzle step is waiting in the hunt. Tap to open.'
}

/** The home box's line: open clues, then steps to answer and solved puzzles when there are any. */
export function huntSummary(game: { clues: Pick<GameClue, 'state'>[]; received: Pick<Game['received'][number], 'used'>[]; solved: unknown[] }): string {
  const open = game.received.filter((c) => !c.used).length
  const steps = game.clues.filter((c) => c.state === 'answer').length
  const parts = [`${open} open ${open === 1 ? 'clue' : 'clues'}`]
  if (steps) parts.push(`${steps} ${steps === 1 ? 'needs' : 'need'} an answer`)
  if (game.solved.length) parts.push(`${game.solved.length} solved`)
  return parts.join(', ')
}
