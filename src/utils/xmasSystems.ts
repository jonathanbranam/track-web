// The finale's list of systems: the pinball machine's, repaired one by one. There
// is no list to keep: a puzzle of a puzzle step, or any other game, may name a
// system in its settings, and the list is those in the games' order. A name is
// public from the start; what solving it gave only once it is solved.
import type { XmasFinaleGame } from '../repositories/interfaces'
import type { PlayContext } from './xmasFinaleKinds'
import { puzzleState, type Puzzle } from './xmasPuzzleStep'
import { orderState } from './xmasScanOrder'
import { TEST_PICTURE, TEST_RAN, testModeOf } from './xmasTestMode'

export interface SystemRow {
  /** Stays the same from poll to poll, so a screen can see it change. */
  id: string
  name: string
  ok: boolean
  /** Not open yet: it waits on others. */
  locked?: boolean
  /** The last one: it can only be repaired once everything else is. */
  last?: boolean
  /** Null until repaired. */
  gives: string | null
  /** Rudy's line: with it, repairing this gets a story screen on the TV. */
  rudy?: string
  /** What its phones say of it while it is not repaired. */
  note?: string
  /** Its card is on the screen too. */
  onCard?: boolean
}

const settingsOf = (game: XmasFinaleGame) =>
  game.settings as { system?: string; gives?: string; closing?: string; puzzles?: Puzzle[]; about?: string }

export function systemNames(game: XmasFinaleGame): string[] {
  const { system, puzzles } = settingsOf(game)
  if (game.kind === 'puzzle') return [...(puzzles ?? []), testModeOf(game)].flatMap((p) => p?.system ?? [])
  return system ? [system] : []
}

/** Skipped games have no part in it, as in the restore progress. */
export function finaleSystems(games: XmasFinaleGame[], context: (game: XmasFinaleGame) => PlayContext, onScreen?: number): SystemRow[] {
  const rows = rowsOf(games, context, onScreen)
  // Once it is all that is left, the last one no longer waits on anything.
  return rows.every((r) => r.ok || r.last) ? rows.map(({ last: _, ...row }) => row) : rows
}

function rowsOf(games: XmasFinaleGame[], context: (game: XmasFinaleGame) => PlayContext, onScreen?: number): SystemRow[] {
  return games.flatMap((game): SystemRow[] => {
    if (game.run?.status === 'skipped' || !systemNames(game).length) return []
    if (game.kind !== 'puzzle') {
      const { system, gives, about } = settingsOf(game)
      const ok = game.run?.status === 'solved'
      // The last light's line, which the ending would otherwise cover.
      const order = ok && game.kind === 'scan-order' ? orderState(context(game)) : null
      const rudy = order && order.lit.length === order.items.length ? order.items.at(-1)!.rudy : undefined
      // A fault from the start. The restoring game's is played after all the others.
      return [{ id: `${game.id}`, name: system!, ok, ...(!game.run && game.restoreSystem && { last: true }), gives: ok ? (gives ?? '') : null, ...(!ok && about && { note: about }), ...(rudy && { rudy }) }]
    }
    const ctx = context(game)
    const test = testModeOf(game)?.system
    // Repaired the first time the test runs.
    const ran = test && ctx.all.some((a) => a.value === TEST_RAN)
    const rows: SystemRow[] = test ? [{ id: `${game.id}:${TEST_PICTURE}`, name: test, ok: !!ran, gives: ran ? '' : null }] : []
    return puzzleState(ctx).puzzles.flatMap(({ puzzle, symbol, solved, waiting }) =>
      puzzle.system
        ? {
            id: `${game.id}:${symbol}`,
            name: puzzle.system,
            ok: solved,
            ...(waiting.length && { locked: true }),
            gives: solved ? (puzzle.gives ?? '') : null,
            ...(solved && puzzle.rudy && { rudy: puzzle.rudy }),
            ...(game.id === onScreen && { onCard: true }),
          }
        : []
    ).concat(rows)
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
