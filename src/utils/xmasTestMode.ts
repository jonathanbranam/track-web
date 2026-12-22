// The finale's test mode: the pinball machine's service panel on the family's
// phones. The right sequence of its buttons makes the TV run a self-test and then
// show the test's result for a while, as often as they like. A puzzle step holds
// it, in its settings (`testMode`), and it is there once that game has begun.
// The sequence and the result never leave the server before it is entered.
import type { IXmasFinaleRepository, XmasFinaleGame } from '../repositories/interfaces'
import { gettingReady, type PlayContext } from './xmasFinaleKinds'
import { TEST_RAN, puzzleOpen, type PuzzleSymbol } from './xmasPuzzleStep'

export { TEST_RAN }

export const TEST_BUTTONS = ['left', 'right', 'start', 'coin'] as const
export type TestButton = (typeof TEST_BUTTONS)[number]
/** The result's picture is kept with the puzzles' own, under this name. */
export const TEST_PICTURE = 'test-mode'
/** How long SELF-TEST RUNNING shows before the result. */
export const SELF_TEST_MS = 6_000
export const TEST_SECONDS = 300

export interface TestMode {
  sequence: TestButton[]
  /** How long the result stays. */
  seconds?: number
  /** Shown when there is no picture. */
  text?: string
  /** The system on the TV's list that the first run repairs. */
  system?: string
  /** A puzzle of the step, with no answers or tag, that the first run solves. Instead of `system`. */
  solves?: PuzzleSymbol
}

export interface TestRun {
  gameId: number
  at: string
}

export const testModeOf = (game: XmasFinaleGame) =>
  game.kind === 'puzzle' ? (game.settings as { testMode?: TestMode }).testMode : undefined

const reached = (game: XmasFinaleGame) => !!game.run && game.run.status !== 'skipped' && !gettingReady(game)

// With `solves`, the panel comes with that puzzle.
function available(finale: IXmasFinaleRepository, game: XmasFinaleGame) {
  const mode = testModeOf(game)
  return !!mode && reached(game) && (!mode.solves || puzzleOpen(game, finale.listActions(game.id), mode.solves))
}

/** The game whose test mode the family has now, or null. */
export function testGame(finale: IXmasFinaleRepository): XmasFinaleGame | null {
  if (!finale.isOn()) return null
  return finale.listGames().find((g) => available(finale, g)) ?? null
}

/** The test on the TV now, or null. It ends by itself; nothing runs on a timer. */
export function testRun(finale: IXmasFinaleRepository) {
  const stored = finale.testRun()
  const game = stored && testGame(finale)
  if (!game || game.id !== stored.gameId) return null
  const mode = testModeOf(game)!
  const since = Date.now() - Date.parse(stored.at)
  if (since >= SELF_TEST_MS + (mode.seconds ?? TEST_SECONDS) * 1000) return null
  return { game, mode, at: stored.at, phase: since < SELF_TEST_MS ? ('running' as const) : ('result' as const) }
}

export const rightSequence = (mode: TestMode, pressed: string[]) =>
  pressed.length === mode.sequence.length && mode.sequence.every((button, i) => button === pressed[i])

/** Runs the test from the top, and records that it has run. */
export function startTest(finale: IXmasFinaleRepository, context: (game: XmasFinaleGame) => PlayContext, game: XmasFinaleGame, userId: number) {
  const ctx = context(game)
  if (!ctx.all.some((a) => a.value === TEST_RAN)) finale.addAction(game.id, ctx.all.length, userId, TEST_RAN)
  finale.setTestRun({ gameId: game.id, at: new Date().toISOString() })
}
