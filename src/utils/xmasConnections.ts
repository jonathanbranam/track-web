// Rules of the Connections mini game: one player's board from their guesses.
import { createHash } from 'node:crypto'
import type { XmasConnGuess, XmasConnPuzzle } from '../repositories/interfaces'

export const MAX_MISTAKES = 4
export const GROUPS = 4

/** Stands in for a broken tile's word. Longer than any word may be, so it is never one. */
export const LOST_TILE = 'tile-lost-not-a-real-word'

/** How words are compared. */
export const wordKey = (word: string) => word.trim().toLowerCase()

/** The group all four words belong to, else null and whether three of them share one. */
export function judge(puzzle: XmasConnPuzzle, words: string[]): { level: number | null; oneAway: boolean } {
  const keys = words.map(wordKey)
  const counts = puzzle.groups.map((g) => g.words.filter((w) => keys.includes(wordKey(w))).length)
  const level = counts.indexOf(4)
  return level === -1 ? { level: null, oneAway: counts.includes(3) } : { level, oneAway: false }
}

/**
 * One player's guesses on one puzzle (oldest first). A retry marker starts the
 * board over; a solve stands whatever came after.
 */
export function board(guesses: XmasConnGuess[]) {
  let round: XmasConnGuess[] = []
  let tries = 0
  let solvedAt: string | null = null
  let solvedRound: XmasConnGuess[] = []
  for (const g of guesses) {
    if (!g.words) {
      round = []
      continue
    }
    if (round.length === 0) tries++
    round.push(g)
    if (!solvedAt && round.filter((r) => r.level !== null).length === GROUPS) {
      solvedAt = g.createdAt
      solvedRound = round
    }
  }
  const current = solvedAt ? solvedRound : round
  const made = guesses.filter((g) => g.words)
  const mistakes = current.filter((g) => g.level === null).length
  return {
    /** The current (or winning) round. */
    round: current,
    solvedAt,
    mistakes,
    failed: !solvedAt && mistakes >= MAX_MISTAKES,
    tries,
    guesses: made.length,
    allMistakes: made.filter((g) => g.level === null).length,
  }
}

/** Words in an order that is stable for this seed and says nothing about the groups. */
export function shuffled(words: string[], seed: string): string[] {
  const rank = (word: string) => createHash('sha256').update(`${seed}:${wordKey(word)}`).digest('hex')
  return [...words].sort((a, b) => rank(a).localeCompare(rank(b)))
}

/** '2026-12-13' as 'Sun, Dec 13': the same as client-xmas's puzzleDay, which it must match. */
export function puzzleDay(date: string): string {
  return new Date(`${date}T12:00:00Z`).toLocaleDateString('en-US', {
    timeZone: 'UTC',
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })
}

/**
 * The names players see for grids, given the grids they can see. A grid is
 * named by its release day; when several share a day they are numbered within
 * it, (1), (2), ..., in id order (there is no release time). `part` is that
 * number, or null when the day has one grid. Only the grids passed in count, so
 * a grid the player cannot see never changes another's number.
 */
export function gridNames(grids: { id: number; releaseDate: string }[]): Map<number, { name: string; part: number | null }> {
  const sorted = [...grids].sort((a, b) => (a.releaseDate < b.releaseDate ? -1 : a.releaseDate > b.releaseDate ? 1 : a.id - b.id))
  const perDay = new Map<string, number>()
  for (const g of sorted) perDay.set(g.releaseDate, (perDay.get(g.releaseDate) ?? 0) + 1)
  const seen = new Map<string, number>()
  return new Map(
    sorted.map((g) => {
      const part = perDay.get(g.releaseDate)! > 1 ? (seen.get(g.releaseDate) ?? 0) + 1 : null
      seen.set(g.releaseDate, (seen.get(g.releaseDate) ?? 0) + 1)
      return [g.id, { name: `${puzzleDay(g.releaseDate)}${part ? ` (${part})` : ''}`, part }]
    })
  )
}
