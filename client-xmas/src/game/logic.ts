import type { Game, GameClue } from './api'

/**
 * The one banner for what is new in the hunt, or null: the count of new clues
 * from every source, else a new step waiting for an answer.
 */
export function clueNotice(game: { clues: Pick<GameClue, 'state' | 'isNew'>[]; received: { isNew: boolean }[] }): string | null {
  const count = game.received.filter((c) => c.isNew).length
  if (count) return `${count} new ${count === 1 ? 'clue' : 'clues'}. Tap to see.`
  if (game.clues.some((c) => c.isNew && c.state === 'answer')) return 'NEW: a puzzle step is waiting in the hunt. Tap to open.'
  return null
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
