// The finale's test mode: the pinball machine's service panel on the family's
// phones. The right sequence of its buttons makes the TV run a self-test and then
// show the test's result for a while, as often as they like. A puzzle step holds
// it, in its settings (`testMode`), and it is there once that game has begun.
// The sequence and the result never leave the server before it is entered.
import type { IXmasFinaleRepository, XmasFinaleGame } from '../repositories/interfaces'
import { gettingReady, type PlayContext } from './xmasFinaleKinds'
import { TEST_RAN, puzzleOpen, solverOf, type Puzzle, type PuzzleSymbol } from './xmasPuzzleStep'

export { TEST_RAN }

export const TEST_BUTTONS = ['left', 'right', 'start', 'coin'] as const
export type TestButton = (typeof TEST_BUTTONS)[number]
/** The result's picture is kept with the puzzles' own, under this name. */
export const TEST_PICTURE = 'test-mode'
/** How long SELF-TEST RUNNING shows before the result. */
export const SELF_TEST_MS = 6_000
export const TEST_SECONDS = 300
/** How long the TV takes to play one entered press (client-xmas/src/finale/TestPlay.tsx). */
export const PRESS_MS = 1_000
/** Time for a TV to hear of a play, so that it is not cut short. */
export const PLAY_LAG_MS = 2_500
export const NO_RESPONSE_MS = 4_000
/** And how much longer when there is a line to read under it. */
export const MOCK_MS = 4_000
/** What a line shown after NO RESPONSE is recorded as: `mock:<when it shows>|<line>`. */
export const MOCKED = 'mock:'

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
  /** Rudy's lines after NO RESPONSE, one at random. Without them, only NO RESPONSE. */
  mocks?: string[]
}

export interface TestRun {
  gameId: number
  /** When the TV starts it: later than it was entered while the TV has something else to finish. */
  at: string
  /** What was entered, to be played first. None for a run from the Remote, or "Run it again". */
  pressed?: TestButton[]
  wrong?: true
  /** Rudy's line for a wrong one. */
  line?: string
}

/** From `at` to the end of the presses. */
export const playMs = (pressed?: TestButton[]) => (pressed ? pressed.length * PRESS_MS + PLAY_LAG_MS : 0)

export const testModeOf = (game: XmasFinaleGame) =>
  game.kind === 'puzzle' ? (game.settings as { testMode?: TestMode }).testMode : undefined

const reached = (game: XmasFinaleGame) => !!game.run && game.run.status !== 'skipped' && !gettingReady(game)

/**
 * The puzzle the test solves, once it is solved and both its page and the test
 * pattern are there: from then on that page is the pattern and there is no panel.
 * Null otherwise.
 */
export function testSolved({ game, all }: Pick<PlayContext, 'game' | 'all'>): PuzzleSymbol | null {
  const solves = testModeOf(game)?.solves
  const { puzzles = [], pictures = {} } = game.settings as { puzzles?: Puzzle[]; pictures?: Record<string, unknown> }
  const puzzle = puzzles.find((p) => p.symbol === solves)
  if (!solves || !puzzle || !game.run || !pictures[solves] || !pictures[TEST_PICTURE]) return null
  return game.run.status === 'solved' || solverOf(game, all, puzzle) ? solves : null
}

/** A line not the same as the last one. */
export function pickMock(mocks: string[], last: string | undefined, random = Math.random()) {
  const others = mocks.filter((line) => line !== last)
  const from = others.length ? others : mocks
  return from[Math.floor(random * from.length)]
}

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

/**
 * The test on the TV now, or null. It ends by itself; nothing runs on a timer.
 * `waiting` (not on the TV yet), `playing` the presses, then either
 * `noresponse`, or `running` the self-test and the `result`.
 */
export function testRun(finale: IXmasFinaleRepository) {
  const stored = finale.testRun()
  const game = stored && testGame(finale)
  if (!game || game.id !== stored.gameId) return null
  const mode = testModeOf(game)!
  const since = Date.now() - Date.parse(stored.at)
  const played = playMs(stored.pressed)
  const length = stored.wrong ? played + NO_RESPONSE_MS + (stored.line ? MOCK_MS : 0) : played + SELF_TEST_MS + (mode.seconds ?? TEST_SECONDS) * 1000
  if (since >= length) return null
  const phase =
    since < 0
      ? ('waiting' as const)
      : since < played
        ? ('playing' as const)
        : stored.wrong
          ? ('noresponse' as const)
          : since < played + SELF_TEST_MS
            ? ('running' as const)
            : ('result' as const)
  return { game, mode, at: stored.at, pressed: stored.pressed, wrong: !!stored.wrong, line: stored.line, phase }
}

export const rightSequence = (mode: TestMode, pressed: string[]) =>
  pressed.length === mode.sequence.length && mode.sequence.every((button, i) => button === pressed[i])

/** The presses to play first, and when the TV can start. */
export type TestPlay = Pick<TestRun, 'at' | 'pressed'>

/** Runs the test from the top, and records that it has run. */
export function startTest(finale: IXmasFinaleRepository, context: (game: XmasFinaleGame) => PlayContext, game: XmasFinaleGame, userId: number, play?: TestPlay) {
  const ctx = context(game)
  if (!ctx.all.some((a) => a.value === TEST_RAN)) finale.addAction(game.id, ctx.all.length, userId, TEST_RAN)
  finale.setTestRun({ gameId: game.id, at: new Date().toISOString(), ...play })
}
