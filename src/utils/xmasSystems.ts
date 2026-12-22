// The finale's list of systems: the pinball machine's, repaired one by one. There
// is no list to keep: a puzzle of a puzzle step, or any other game, may name a
// system in its settings, and the list is those in the games' order. A name is
// public from the start; what solving it gave only once it is solved.
import type { XmasFinaleGame } from '../repositories/interfaces'
import type { PlayContext } from './xmasFinaleKinds'
import { puzzleState, type Puzzle } from './xmasPuzzleStep'

export interface SystemRow {
  /** Stays the same from poll to poll, so a screen can see it change. */
  id: string
  name: string
  ok: boolean
  /** It waits on others and is not open yet. */
  locked?: boolean
  /** Null until repaired. */
  gives: string | null
  /** Its card is on the screen too. */
  onCard?: boolean
}

const settingsOf = (game: XmasFinaleGame) =>
  game.settings as { system?: string; gives?: string; closing?: string; puzzles?: Puzzle[] }

export function systemNames(game: XmasFinaleGame): string[] {
  const { system, puzzles } = settingsOf(game)
  if (game.kind === 'puzzle') return (puzzles ?? []).flatMap((p) => p.system ?? [])
  return system ? [system] : []
}

/** Skipped games have no part in it, as in the restore progress. */
export function finaleSystems(games: XmasFinaleGame[], context: (game: XmasFinaleGame) => PlayContext, onScreen?: number): SystemRow[] {
  return games.flatMap((game): SystemRow[] => {
    if (game.run?.status === 'skipped' || !systemNames(game).length) return []
    if (game.kind !== 'puzzle') {
      const { system, gives } = settingsOf(game)
      const ok = game.run?.status === 'solved'
      return [{ id: `${game.id}`, name: system!, ok, gives: ok ? (gives ?? '') : null }]
    }
    return puzzleState(context(game)).puzzles.flatMap(({ puzzle, symbol, solved, waiting }) =>
      puzzle.system
        ? {
            id: `${game.id}:${symbol}`,
            name: puzzle.system,
            ok: solved,
            ...(waiting.length && { locked: true }),
            gives: solved ? (puzzle.gives ?? '') : null,
            ...(game.id === onScreen && { onCard: true }),
          }
        : []
    )
  })
}

/**
 * The closing message of the solved games that have one, the last solved last.
 * Ask only once the system is restored.
 */
export function closingMessage(games: XmasFinaleGame[]): string | null {
  const lines = games
    .filter((g) => g.run?.status === 'solved' && settingsOf(g).closing)
    .sort((a, b) => a.run!.finishedAt!.localeCompare(b.run!.finishedAt!))
    .map((g) => settingsOf(g).closing)
  return lines.length ? lines.join('\n') : null
}
