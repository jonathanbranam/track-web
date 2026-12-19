// The daily games a player still has to finish, from the three games' lists
// (openspec/specs/xmas-gifts, "Unfinished games on the home page").
import type { ConnSummary } from './connections/api'
import type { SnowSummary } from './snowflake/api'
import type { PuzzleSummary } from './words/api'
import { puzzleDay } from './words/logic'

export interface DailyGame {
  /** The day it is named by. */
  name: string
  path: string
  released: boolean
  /** Released, not solved and still playable; a lost one is not. */
  unfinished: boolean
  /** Today's, and not opened yet. */
  newToday: boolean
}

export const wordGames = (today: string, puzzles: PuzzleSummary[]): DailyGame[] =>
  puzzles.map((p) => ({
    name: puzzleDay(p.date),
    path: `/words/${p.date}`,
    released: p.playable,
    unfinished: p.playable && !p.over,
    newToday: p.date === today && p.newPuzzle,
  }))

export const gridGames = (puzzles: ConnSummary[]): DailyGame[] =>
  puzzles.map((p) => ({
    name: p.name,
    path: `/connections/${p.id}`,
    released: p.playable,
    unfinished: p.playable && !p.solved && !p.failed,
    newToday: p.today && p.newPuzzle,
  }))

export const snowGames = (puzzles: SnowSummary[]): DailyGame[] =>
  puzzles.map((p) => ({
    name: puzzleDay(p.date),
    path: `/snowflake/${p.date}`,
    released: true,
    unfinished: !p.solved,
    newToday: p.today && p.newPuzzle,
  }))

/** What one game's home button says and opens. `list` is the game's list page. */
export function gameButton(list: string, games: DailyGame[]) {
  const open = games.filter((g) => g.unfinished)
  if (open.length === 0) {
    return { alert: false, to: list, line: games.some((g) => g.released) ? 'All done' : null, newToday: false }
  }
  const one = open.length === 1 ? open[0] : null
  return {
    alert: true,
    to: one ? one.path : list,
    line: one ? `1 unfinished: ${one.name}` : `${open.length} unfinished`,
    newToday: open.some((g) => g.newToday),
  }
}

/** The one banner for today's games not opened yet, or null. Older ones never make one. */
export function gamesNotice(games: DailyGame[]): string | null {
  const count = games.filter((g) => g.newToday).length
  return count ? `${count} new ${count === 1 ? 'game' : 'games'} to play. Tap to see.` : null
}
