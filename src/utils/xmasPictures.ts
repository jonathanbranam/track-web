// The finale's pictures on the TV: one per puzzle of a puzzle step, uploaded
// through the admin API and kept in the game's settings (`pictures`, by symbol),
// so backups carry them. A picture is served only once its puzzle has been
// reached, and only the TV and the admin are ever served one.
//
// A puzzle may have a second one, its repair animation (`repairs`, by symbol): an
// SVG whose CSS plays once, which the TV shows as the puzzle is solved. It gives
// the answer away, so before that it is neither served nor named.
import { createHash } from 'crypto'
import type { IXmasFinaleRepository, XmasFinaleGame } from '../repositories/interfaces'
import { finaleScreen, gettingReady, type PlayContext } from './xmasFinaleKinds'
import { TEST_RAN, puzzleState, solverOf, type Puzzle } from './xmasPuzzleStep'
import { MEMORY_PICTURE, isMemoryGame, memoryPicture, memoryReached } from './xmasMemory'
import { TEST_PICTURE, playedOutAt, resultEndsAt, solvedSince, testModeOf, testRun, testSolved } from './xmasTestMode'

export const PICTURE_TYPES = ['image/png', 'image/svg+xml'] as const
export const PICTURE_MAX_BYTES = 1024 * 1024
/** How long the puzzle screen keeps the TV after a solve, before a picture comes up by itself. */
export const PICTURE_HOLD_MS = 8_000
/** How long the TV keeps a repair animation up (client-xmas/src/finale/show.ts). */
export const REPAIR_MS = 20_000
/** And a story screen (StoryBeat). */
export const STORY_MS = 15_000
/** How late a TV may be in starting one: it polls, then loads. */
const TV_LAG_MS = 3_000

export interface Picture {
  type: (typeof PICTURE_TYPES)[number]
  /** Base64. */
  data: string
  /** Percent of the screen's width. */
  width: number
  /** Changes with the file, so an open TV loads the new one. */
  v: string
}

/** What was picked last, on a phone or the Remote: a picture, or (null) the machine. */
export interface PictureChoice {
  picture: { gameId: number; symbol: string } | null
  at: string
}

export const picturesOf = (game: XmasFinaleGame) => (game.settings as { pictures?: Record<string, Picture> }).pictures ?? {}

export const repairsOf = (game: XmasFinaleGame) => (game.settings as { repairs?: Record<string, Picture> }).repairs ?? {}

/** The settings without the pictures, which have routes of their own. */
export function withoutPictures(settings: Record<string, unknown>) {
  const { pictures: _, repairs: __, ...rest } = settings
  return rest
}

/** The pictures of the symbols these settings still have. */
export function keptPictures(game: XmasFinaleGame, settings: Record<string, unknown>) {
  const symbols = new Set((settings.puzzles as { symbol: string }[] | undefined)?.map((p) => p.symbol))
  const kept = Object.entries(picturesOf(game)).filter(([symbol]) => symbols.has(symbol) || (symbol === TEST_PICTURE && !!settings.testMode))
  const repairs = Object.entries(repairsOf(game)).filter(([symbol]) => symbols.has(symbol))
  return {
    ...settings,
    ...(kept.length && { pictures: Object.fromEntries(kept) }),
    ...(repairs.length && { repairs: Object.fromEntries(repairs) }),
  }
}

export const makePicture = (type: Picture['type'], bytes: Buffer, width: number): Picture => ({
  type,
  data: bytes.toString('base64'),
  width,
  v: createHash('sha1').update(bytes).digest('hex').slice(0, 12),
})

/** What is wrong with this file as a picture of this type, or null. */
export function pictureProblem(type: Picture['type'], bytes: Buffer): string | null {
  if (type === 'image/png') {
    return bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) ? null : 'That file is not a PNG'
  }
  // Past the XML declaration, doctype and comments, to the root element.
  const root = bytes
    .toString('utf8')
    .replace(/^\uFEFF/, '')
    .replace(/^(\s|<\?[\s\S]*?\?>|<!--[\s\S]*?-->|<!DOCTYPE[^>]*>)+/i, '')
  const tag = /^<svg(\s[^>]*)?>/i.exec(root)
  if (!tag) return 'That file is not an SVG'
  return /\sviewBox\s*=/.test(tag[0]) ? null : 'The SVG needs a viewBox on its <svg> element, or it cannot be sized'
}

/** Whether the TV may be served this picture now. */
export function pictureServed(finale: IXmasFinaleRepository, context: (game: XmasFinaleGame) => PlayContext, game: XmasFinaleGame, symbol: string): boolean {
  if (symbol !== TEST_PICTURE) return pictureReached(finale, context, game, symbol)
  const test = testRun(finale)
  return test?.phase === 'result' && test.game.id === game.id
}

/** Begun, with this puzzle open (or solved). Start over takes it away again. */
export function pictureReached(finale: IXmasFinaleRepository, context: (game: XmasFinaleGame) => PlayContext, game: XmasFinaleGame, symbol: string): boolean {
  if (symbol === MEMORY_PICTURE) return isMemoryGame(game) && memoryReached(finale, game)
  if (game.kind !== 'puzzle' || !game.run || game.run.status === 'skipped' || gettingReady(game)) return false
  const found = puzzleState(context(game)).puzzles.find((p) => p.symbol === symbol)
  return !!found && !found.waiting.length
}

/**
 * When the story screen of a puzzle the self-test solved plays: the result has
 * the TV until it is taken down, so then, not at the solve. Null if it has not
 * come yet or never will. Undefined for any other puzzle.
 */
function testStoryAt(finale: IXmasFinaleRepository, context: (game: XmasFinaleGame) => PlayContext, game: XmasFinaleGame, puzzle: Puzzle) {
  const mode = testModeOf(game)
  if (mode?.solves !== puzzle.symbol || solverOf(game, context(game).all, puzzle)?.value !== TEST_RAN) return undefined
  const run = finale.testRun()
  if (!run?.first || run.gameId !== game.id || solvedSince(finale, game, run.at)) return null
  const at = run.machineAt ? Date.parse(run.machineAt) : run.off ? Infinity : resultEndsAt(run, mode)
  return at <= Date.now() ? at : null
}

/**
 * The solved puzzles of a puzzle step, oldest first, and when the TV shows what
 * of each: its repair animation, then its story screen, one after the other. A
 * repair skipped from the Remote ends when it was skipped. One solved while a
 * self-test is being played waits for that to finish.
 */
function solveShows(finale: IXmasFinaleRepository, context: (game: XmasFinaleGame) => PlayContext, game: XmasFinaleGame) {
  if (game.kind !== 'puzzle' || !game.run || game.run.status === 'skipped' || gettingReady(game)) return []
  const cuts = finale.repairCuts()
  const repairs = repairsOf(game)
  const run = finale.testRun()
  const test = run && !run.off ? { from: Date.parse(run.at), to: playedOutAt(run), own: run.gameId === game.id ? testModeOf(game)?.solves : undefined } : null
  let end = 0
  return puzzleState(context(game))
    .puzzles.flatMap(({ puzzle, symbol, solved, solvedAt }) => {
      // Finished from the Remote, a puzzle nobody solved was solved then.
      const at = solvedAt ?? game.run!.finishedAt
      return solved && at ? [{ puzzle, symbol, at }] : []
    })
    .sort((a, b) => a.at.localeCompare(b.at))
    .map(({ puzzle, symbol, at }) => {
      const repair = repairs[symbol] as Picture | undefined
      // One from before this solve belongs to a run since played again.
      const skipped = cuts[`${game.id}:${symbol}`]
      const cut = skipped && skipped >= at ? Date.parse(skipped) : undefined
      const solved = Date.parse(at)
      const held = test && symbol !== test.own && solved >= test.from && solved < test.to ? test.to : solved
      const story = repair ? undefined : testStoryAt(finale, context, game, puzzle)
      const start = Math.max(end, story ?? held)
      const repairEnd = start + (repair ? Math.max(0, Math.min(REPAIR_MS, (cut ?? Infinity) - start)) : 0)
      end = repairEnd + (puzzle.system && puzzle.rudy && story !== null ? STORY_MS : 0)
      return { gameId: game.id, symbol, system: puzzle.system, at, repair, cut: cut !== undefined, start, repairEnd, end }
    })
}

/** When the last repair animation and story screen are over, or 0 if none has played. */
export function showsEnd(finale: IXmasFinaleRepository, context: (game: XmasFinaleGame) => PlayContext) {
  return finale
    .listGames()
    .flatMap((game) => solveShows(finale, context, game))
    .reduce((last, s) => (s.end > s.start ? Math.max(last, s.end + TV_LAG_MS) : last), 0)
}

/** When the TV can next put something else up: now, or once its repair animations and story screens are over. */
export function tvFreeAt(finale: IXmasFinaleRepository, context: (game: XmasFinaleGame) => PlayContext) {
  return Math.max(Date.now(), showsEnd(finale, context))
}

/** The repair animations of what has been solved: all the TV is told of any. */
export function tvRepairs(finale: IXmasFinaleRepository, context: (game: XmasFinaleGame) => PlayContext) {
  return finale
    .listGames()
    .flatMap((game) => (Object.keys(repairsOf(game)).length ? solveShows(finale, context, game) : []))
    .flatMap(({ gameId, symbol, at, repair, cut }) => (repair ? [{ gameId, symbol, width: repair.width, v: repair.v, at, ...(cut && { cut }) }] : []))
}

/** The repair animation of a solved puzzle, or undefined: it may be served, or skipped. */
export function solvedRepair(finale: IXmasFinaleRepository, context: (game: XmasFinaleGame) => PlayContext, game: XmasFinaleGame, symbol: string) {
  return solveShows(finale, context, game).find((s) => s.symbol === symbol)?.repair
}

/** The repair animation the TV is playing about now, for the Remote. */
export function playingRepair(finale: IXmasFinaleRepository, context: (game: XmasFinaleGame) => PlayContext) {
  const now = Date.now()
  const found = finale
    .listGames()
    .flatMap((game) => (Object.keys(repairsOf(game)).length ? solveShows(finale, context, game) : []))
    .find((s) => s.repair && !s.cut && now >= s.start && now < s.repairEnd + TV_LAG_MS)
  return found ? { gameId: found.gameId, symbol: found.symbol, ...(found.system && { system: found.system }) } : null
}

/** The file held at its last frame: a repair animation as the page of what it repaired. */
function heldAtEnd(repair: Picture): Picture {
  const svg = Buffer.from(repair.data, 'base64').toString('utf8')
  const end = svg.lastIndexOf('</svg>')
  // Every animation starts as long ago as the TV would have played it.
  const style = `<style>*,*::before,*::after{animation-delay:-${REPAIR_MS / 1000}s!important}</style>`
  const held = end < 0 ? svg : svg.slice(0, end) + style + svg.slice(end)
  return { ...repair, data: Buffer.from(held).toString('base64'), v: `${repair.v}-end` }
}

/**
 * What a puzzle's page is now: its picture, or, once it is solved and has a
 * repair animation in SVG, the last frame of that. The solved self-test's page is
 * the test pattern, at the pattern's own size and place. MEMORY's is drawn here.
 */
export function pageOf(finale: IXmasFinaleRepository, context: (game: XmasFinaleGame) => PlayContext, game: XmasFinaleGame, symbol: string): Picture | undefined {
  if (symbol === MEMORY_PICTURE && isMemoryGame(game)) return memoryPicture(context(game))
  const picture = picturesOf(game)[symbol] as Picture | undefined
  if (picture && testSolved(context(game)) === symbol) return picturesOf(game)[TEST_PICTURE]
  if (!picture || symbol === TEST_PICTURE) return picture
  const repair = solvedRepair(finale, context, game, symbol)
  return repair?.type === 'image/svg+xml' ? heldAtEnd(repair) : picture
}

/**
 * The picture picked for the TV, and the one it is to show now, or null for
 * each. A pick stands until something is solved or the screen moves on; made
 * during a repair animation or a story screen, it is `waiting` until that is
 * over. With no pick a step whose puzzles all name a system is the machine;
 * any other shows the picture of its puzzle that is open and unsolved, if only
 * one is.
 */
export function tvPick(finale: IXmasFinaleRepository, context: (game: XmasFinaleGame) => PlayContext) {
  const nothing = { picked: null, picture: null, waiting: false }
  const screen = finaleScreen(finale)
  if (screen.screen === 'off') return nothing
  const current = screen.screen === 'game' && screen.game.kind === 'puzzle' && !gettingReady(screen.game) ? screen.game : null
  const puzzles = current ? puzzleState(context(current)).puzzles : []
  const solvedAt = [current?.run?.finishedAt, ...puzzles.map((p) => p.solvedAt)].reduce<string>((last, at) => (at && at > last ? at : last), '')

  const found = (game: XmasFinaleGame | null, symbol: string) => {
    if (!game || !pictureReached(finale, context, game, symbol)) return null
    const page = pageOf(finale, context, game, symbol)
    return page ? { gameId: game.id, symbol, width: page.width, v: page.v } : null
  }

  const choice = finale.pictureChoice()
  if (choice && choice.at >= solvedAt) {
    const picked = choice.picture && found(finale.getGame(choice.picture.gameId), choice.picture.symbol)
    if (!picked) return nothing
    const waiting = tvFreeAt(finale, context) > Date.now()
    return { picked, picture: waiting ? null : picked, waiting }
  }
  if (current?.run?.status !== 'running' || puzzles.every((p) => p.puzzle.system)) return nothing
  // Held until the repair animations and story screens are over.
  const shown = solvedAt ? Math.max(Date.parse(solvedAt), ...solveShows(finale, context, current).map((s) => s.end)) : 0
  if (solvedAt && Date.now() < shown + PICTURE_HOLD_MS) return nothing
  // By itself only when there is nothing else to work on.
  const open = puzzles.filter((p) => !p.solved && !p.waiting.length)
  const picture = open.length === 1 ? found(current, open[0].symbol) : null
  return { picked: picture, picture, waiting: false }
}

export const shownPicture = (finale: IXmasFinaleRepository, context: (game: XmasFinaleGame) => PlayContext) => tvPick(finale, context).picture

/** What a pick is told while a self-test has the TV: it is not cut off. */
export const SELF_TEST_BUSY = 'The TV is busy with the self-test. Try again in a moment.'

/** Entered and not yet at its result. A result itself makes way for a pick. */
export function selfTesting(finale: IXmasFinaleRepository) {
  const run = testRun(finale)
  return !!run && run.phase !== 'result'
}

// Kept, marked as off the TV, for when its story screen plays.
function takeDownTest(finale: IXmasFinaleRepository, machine: boolean) {
  const run = finale.testRun()
  // One already over by itself is left alone.
  if (!run || (!run.off && !testRun(finale))) return
  finale.setTestRun({ ...run, off: true, ...(machine && !run.machineAt && { machineAt: new Date().toISOString() }) })
}

/** Puts a picture reached on the TV. False when there is no such picture, or it is not reached. */
export function showPicture(finale: IXmasFinaleRepository, context: (game: XmasFinaleGame) => PlayContext, { gameId, symbol }: { gameId: number; symbol: string }) {
  const game = finale.getGame(gameId)
  if (!game || !pictureReached(finale, context, game, symbol) || !pageOf(finale, context, game, symbol)) return false
  takeDownTest(finale, false)
  finale.choosePicture({ picture: { gameId, symbol }, at: new Date().toISOString() })
  return true
}

/** Picks the machine: whatever picture or test result is up comes off the TV. */
export function hidePicture(finale: IXmasFinaleRepository) {
  takeDownTest(finale, true)
  finale.choosePicture({ picture: null, at: new Date().toISOString() })
}

/**
 * For the Remote and the phones: every picture reached, in the games' order,
 * the picked one marked (none while a test has the TV).
 */
export function reachedPictures(finale: IXmasFinaleRepository, context: (game: XmasFinaleGame) => PlayContext) {
  const run = testRun(finale)
  const picked = run && !run.wrong ? null : tvPick(finale, context).picked
  return finale.listGames().flatMap((game) =>
    // In the puzzles' order, as the systems list is, whatever order they were uploaded in.
    (isMemoryGame(game)
      ? [{ symbol: MEMORY_PICTURE, system: (game.settings as { system?: string }).system }]
      : ((game.settings as { puzzles?: Puzzle[] }).puzzles ?? [])
    ).flatMap(({ symbol, system }) => {
      if (!pictureReached(finale, context, game, symbol) || !pageOf(finale, context, game, symbol)) return []
      const shown = picked?.gameId === game.id && picked.symbol === symbol
      return [{ gameId: game.id, title: game.title, symbol, ...(system && { system }), v: pageOf(finale, context, game, symbol)!.v, shown }]
    })
  )
}
