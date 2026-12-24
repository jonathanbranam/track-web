// The finale's admin API: its switch, the list of games and the Remote's actions
// (openspec/specs/xmas-gifts). All under /admin, so the xmas router's admin
// middleware covers it. Players and the TV are told nothing of any of this.
import type { Context, Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import { XMAS_GAME_KINDS, type IXmasRepository, type XmasFinaleGame, type XmasFinaleStatus, type XmasGameKind } from '../repositories/interfaces'
import type { AppEnv } from '../types'
import { FINALE_KINDS, READY_STEP, finaleScreen, gettingReady, type PlayContext } from '../utils/xmasFinaleKinds'
import { HINT, SKIPPED, firstScanState, hintStep } from '../utils/xmasFirstScan'
import { PUZZLE_SYMBOLS, SOLVED, hintValue, puzzleRemote, puzzleState } from '../utils/xmasPuzzleStep'
import { restorePercent } from '../utils/xmasRestore'
import { markFinalePuzzle } from '../utils/xmasFinalePresents'
import { finaleSystems, systemNames } from '../utils/xmasSystems'
import {
  PICTURE_MAX_BYTES,
  PICTURE_TYPES,
  keptPictures,
  makePicture,
  pictureProblem,
  hidePicture,
  picturesOf,
  playingRepair,
  repairsOf,
  solvedRepair,
  reachedPictures,
  showPicture,
  shownPicture,
  SELF_TEST_BUSY,
  pageOf,
  selfTesting,
  showsEnd,
  tvPick,
  withoutPictures,
  type Picture,
} from '../utils/xmasPictures'
import { TEST_PICTURE, startTest, testGame, testModeOf, testRun, type TestPlay } from '../utils/xmasTestMode'
import { MARKED, decoysOf, orderState } from '../utils/xmasScanOrder'
import { EXCUSED, EXCUSED_STEP, MARKED_DONE, limitOf, togetherDone, togetherState } from '../utils/xmasScanTogether'
import { MEMORY_PICTURE, isMemoryGame } from '../utils/xmasMemory'
import { describeIssues, parseGameSettings, subjectCounts } from '../utils/xmasGameKinds'

const validate = <T extends z.ZodTypeAny>(schema: T) =>
  zValidator('json', schema, (result, c) => {
    if (!result.success) return c.json({ error: describeIssues(result.error) }, 422)
  })

const fields = {
  title: z.string().trim().min(1).max(100),
  text: z.string().trim().max(2000),
  // Checked by kind, once the kind is known.
  settings: z.record(z.unknown()),
  restoreSystem: z.boolean(),
  // False for a game that is just for fun: it isn't part of the restore progress.
  counts: z.boolean(),
}
const createSchema = z
  .object({
    kind: z.enum(XMAS_GAME_KINDS),
    title: fields.title,
    text: fields.text.default(''),
    settings: fields.settings.default({}),
    restoreSystem: fields.restoreSystem.default(false),
    counts: fields.counts.default(true),
  })
  .strict()
const updateSchema = z.object({ kind: z.enum(XMAS_GAME_KINDS), ...fields }).partial().strict()
const orderSchema = z.object({ ids: z.array(z.number().int()) }).strict()
const addTimeSchema = z.object({ step: z.number().int().min(0), endsAt: z.string().max(40) }).strict()
const switchSchema = z.object({ on: z.boolean() }).strict()
// `right` for scan in order, `userId` for scan together, `puzzle` for a puzzle step.
const markSchema = z.union([
  z.object({ right: z.number().int().min(0) }).strict(),
  z.object({ userId: z.number().int() }).strict(),
  z.object({ puzzle: z.enum(PUZZLE_SYMBOLS) }).strict(),
])
const excuseSchema = z.object({ userId: z.number().int() }).strict()
// `step` is a first-scan's round, `puzzle` a puzzle step's symbol.
const hintSchema = z.union([
  z.object({ step: z.number().int().min(1), shown: z.number().int().min(0) }).strict(),
  z.object({ puzzle: z.enum(PUZZLE_SYMBOLS), hint: z.number().int().min(0) }).strict(),
  z.object({ puzzle: z.enum(PUZZLE_SYMBOLS), text: z.string().trim().min(1).max(300) }).strict(),
])
const memorySchema = z.object({ gameId: z.number().int(), symbol: z.literal(MEMORY_PICTURE) }).strict()
// A picture the Remote puts on the TV, or `off` for the puzzle screen.
const showSchema = z.union([
  memorySchema,
  z.object({ gameId: z.number().int(), symbol: z.enum(PUZZLE_SYMBOLS) }).strict(),
  z.object({ off: z.literal(true) }).strict(),
])
// The repair animation the Remote cuts short.
const skipSchema = z.object({ gameId: z.number().int(), symbol: z.enum(PUZZLE_SYMBOLS) }).strict()
// Start the test mode's run from the top, or stop it.
const testSwitchSchema = z.object({ on: z.boolean() }).strict()
const timeLimitSchema = z.object({ seconds: z.number().int().min(5).max(3600) }).strict()
const advanceSchema = z.object({ step: z.number().int().min(0) }).strict()

const statusOf = ({ run }: XmasFinaleGame): XmasFinaleStatus => run?.status ?? 'not-played'

/**
 * The restore progress shown: what the list says now, or the most it has said in
 * this play-through, so that a change to the list never lowers it. Asked after
 * every change to a run, which is what keeps that mark.
 */
export function restoreProgress(xmasRepo: IXmasRepository): number {
  const { finale } = xmasRepo
  const games = finale.listGames()
  const systems = (game: XmasFinaleGame) => finaleSystems([game], (g) => playContext(xmasRepo, g))
  // Never 100 with a system still at fault, whatever the switch says. A finished
  // finale, its last game solved and no game being played, lists them all as OK.
  const shown = finaleScreen(finale)
  const finished = games.some((g) => g.restoreSystem && g.run?.status === 'solved') && !(shown.screen === 'game' && shown.game.run!.status === 'running')
  const restored = xmasRepo.getSystemSettings().restored && (finished || games.every((g) => systems(g).every((s) => s.ok)))
  const percent = restorePercent(games, restored, systems)
  if (percent === 100) return 100
  const high = finale.restoreHigh()
  if (percent <= high || !finale.isOn()) return Math.max(percent, high)
  finale.setRestoreHigh(percent)
  return percent
}

/**
 * The family solved it, or the human pressed Finish: the only thing that turns on
 * the restore switch. Skipping and ending early never do.
 */
export function solveFinaleGame(xmasRepo: IXmasRepository, game: XmasFinaleGame) {
  // The picture makes way for what solving did.
  xmasRepo.finale.choosePicture(null)
  const settings = xmasRepo.getSystemSettings()
  if (game.restoreSystem) {
    // One the human switched on by hand stays theirs.
    if (!settings.restored) xmasRepo.finale.setRestoredByFinale(true)
    xmasRepo.saveSystemSettings({ ...settings, restored: true })
  }
  xmasRepo.finale.endRun(game.id, 'solved')
  restoreProgress(xmasRepo)
}

/** Runs the test mode. A first run that solves the step's last puzzle solves the game, with the test still on the TV. */
export function runTest(xmasRepo: IXmasRepository, game: XmasFinaleGame, userId: number, play?: TestPlay) {
  const { finale } = xmasRepo
  startTest(finale, (g) => playContext(xmasRepo, g), game, userId, play)
  if (!testModeOf(game)!.solves || game.run!.status !== 'running') return
  if (!puzzleState(playContext(xmasRepo, game)).puzzles.every((p) => p.solved)) return
  // Solving ends whatever test is up: put this one back.
  const run = finale.testRun()
  solveFinaleGame(xmasRepo, game)
  finale.setTestRun(run)
}

/** A picture as a response. Opened by its address, an SVG can still run nothing. */
export function sendPicture(c: Context<AppEnv>, picture: Picture) {
  return c.body(Buffer.from(picture.data, 'base64'), 200, {
    'Content-Type': picture.type,
    'Cache-Control': 'no-store',
    'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; img-src data:; sandbox",
    'X-Content-Type-Options': 'nosniff',
  })
}

/** A step counts answers that arrive this long after its time is up. */
export const LATE_MS = 1500
const ADD_TIME_MS = 30_000

export function playContext(xmasRepo: IXmasRepository, game: XmasFinaleGame): PlayContext {
  const all = xmasRepo.finale.listActions(game.id).filter((a) => a.step !== READY_STEP)
  return { game, family: xmasRepo.listFamily() ?? [], elfName: xmasRepo.getSystemSettings().goodAiName, all, actions: all.filter((a) => a.step === game.run?.step), isEasier: (userId) => xmasRepo.isEasier(userId) }
}

export const deadline = (ctx: PlayContext, step: number) => {
  if (step === READY_STEP) return null
  const kind = FINALE_KINDS[ctx.game.kind]
  const seconds = kind?.rounds?.seconds(ctx, step) ?? kind?.scans?.seconds?.(ctx, step)
  return seconds === undefined ? null : new Date(Date.now() + seconds * 1000).toISOString()
}

/** Each family player, and whether they are ready for this run. */
export function readiness(xmasRepo: IXmasRepository, game: XmasFinaleGame) {
  const ready = new Set(xmasRepo.finale.listActions(game.id).filter((a) => a.step === READY_STEP).map((a) => a.userId))
  return (xmasRepo.listFamily() ?? []).map(({ userId, name }) => ({ userId, name, ready: ready.has(userId) }))
}

/** Ends the getting-ready screen: the game's first step, and its clock. */
export function begin(xmasRepo: IXmasRepository, game: XmasFinaleGame) {
  xmasRepo.finale.setStep(game.id, 0, deadline(playContext(xmasRepo, { ...game, run: null }), 0))
}

/** Moves a running game a step on. */
export function moveOn(xmasRepo: IXmasRepository, game: XmasFinaleGame) {
  const ctx = playContext(xmasRepo, game)
  const rounds = FINALE_KINDS[game.kind]?.rounds
  const step = rounds ? rounds.next(ctx) : game.run!.step + 1
  const final = !!rounds?.isFinal(ctx, step)
  xmasRepo.finale.setStep(game.id, step, final ? null : deadline(ctx, step))
  if (final) solveFinaleGame(xmasRepo, game)
}

/** Where every game is started, so where every kind gets its getting-ready screen. */
export function play(xmasRepo: IXmasRepository, game: XmasFinaleGame) {
  const { finale } = xmasRepo
  finale.startRun(game.id, null)
  if (FINALE_KINDS[game.kind]?.startsAtOnce) begin(xmasRepo, game)
  else finale.setStep(game.id, READY_STEP, null)
  finale.setCurrent(game.id)
}

/** The first game in the list not yet played or skipped. */
export const upNext = (finale: IXmasRepository['finale']) => finale.listGames().find((g) => !g.run)

/** How long the machine is looked at, once the last repair has played, before the next step starts. */
export const AUTO_NEXT_MS = 10_000
// The kinds that are solved, rather than finished: a message waits for the Remote,
// and a quiz's scores stay up.
const MOVES_ON: XmasGameKind[] = ['puzzle', 'scan-order', 'scan-together', 'first-scan']

/**
 * The step that starts by itself after the solved one on the screen, and when;
 * or null. The finale's last game has its ending instead.
 */
export function autoNext(xmasRepo: IXmasRepository) {
  const { finale } = xmasRepo
  const shown = finaleScreen(finale)
  if (shown.screen !== 'game') return null
  const { game } = shown
  if (game.run!.status !== 'solved' || game.restoreSystem || !MOVES_ON.includes(game.kind)) return null
  const next = upNext(finale)
  // Never back up the list: with an earlier step left unplayed, the Remote's Next
  // decides. And a self-test being played is not cut off.
  const ids = finale.listGames().map((g) => g.id)
  if (!next || ids.indexOf(next.id) < ids.indexOf(game.id) || selfTesting(finale)) return null
  const repaired = showsEnd(finale, (g) => playContext(xmasRepo, g))
  return { next, at: Math.max(Date.parse(game.run!.finishedAt!), repaired) + AUTO_NEXT_MS }
}

// There is no timer: whoever asks next moves a step on when its time is up.
export function catchUp(xmasRepo: IXmasRepository) {
  markFinalePuzzle(xmasRepo, (g) => playContext(xmasRepo, g))
  const shown = finaleScreen(xmasRepo.finale)
  if (shown.screen !== 'game') return
  const due = autoNext(xmasRepo)
  if (due && Date.now() >= due.at) return play(xmasRepo, due.next)
  const { run } = shown.game
  if (run!.status === 'running' && run!.stepEndsAt && Date.now() > Date.parse(run!.stepEndsAt) + LATE_MS) {
    moveOn(xmasRepo, shown.game)
  }
}

export function addXmasFinaleRoutes(router: Hono<AppEnv>, xmasRepo: IXmasRepository) {
  const { finale } = xmasRepo
  const family = () => xmasRepo.listFamily() ?? []
  const knownTag = (publicId: string) => {
    const gift = xmasRepo.getTag(publicId)
    return gift ? !gift.retired : !!xmasRepo.tags.getTag(publicId)
  }

  const NO_PUZZLE = 'settings.marksPuzzle: there is no such story puzzle'
  const noPuzzle = ({ marksPuzzle }: Record<string, unknown>) =>
    marksPuzzle !== undefined && !xmasRepo.mysteries.list().some((m) => m.id === marksPuzzle)

  // What the Remote says of the next step once the one on the screen is solved.
  const after = () => {
    const shown = finaleScreen(finale)
    if (shown.screen !== 'game' || shown.game.run!.status !== 'solved') return null
    const auto = autoNext(xmasRepo)
    const next = upNext(finale)
    return {
      done: shown.game.kind === 'puzzle' ? 'All repaired.' : 'Solved.',
      next: next?.title ?? null,
      seconds: auto ? Math.max(0, Math.ceil((auto.at - Date.now()) / 1000)) : null,
    }
  }

  // The Remote's view, and the answer to each of its actions.
  // The game on the screen once it has begun, for the controls of its kind.
  const begun = () => {
    const shown = finaleScreen(finale)
    return shown.screen === 'game' && !gettingReady(shown.game) ? shown.game : null
  }

  // While the game on the screen is getting ready: who is still missing.
  const ready = () => {
    const shown = finaleScreen(finale)
    if (shown.screen !== 'game' || shown.game.run!.status !== 'running' || !gettingReady(shown.game)) return null
    return { waiting: readiness(xmasRepo, shown.game).filter((p) => !p.ready).map((p) => p.name) }
  }

  // How the game on the screen is going, for a kind played in steps.
  const round = () => {
    const game = begun()
    if (game?.run!.status !== 'running') return null
    const rounds = FINALE_KINDS[game.kind]?.rounds
    if (!rounds) return null
    return { ...rounds.status(playContext(xmasRepo, game)), endsAt: game.run!.stepEndsAt }
  }

  // For a scan-in-order game on the screen: how far it is, and the admin's label
  // of the item that comes next.
  const scan = () => {
    const game = begun()
    if (game?.kind !== 'scan-order') return null
    const ctx = playContext(xmasRepo, game)
    const { items, right, tries } = orderState(ctx)
    return { right, total: items.length, tries, next: items[right]?.label ?? null, decoys: decoysOf(ctx).map((d) => d.label) }
  }

  // For a scan-together game on the screen: each player, and the clock.
  const together = () => {
    const game = begun()
    if (game?.kind !== 'scan-together') return null
    return togetherState(playContext(xmasRepo, game))
  }

  // For a first-scan game on the screen: the round, and the hint that comes next.
  const first = () => {
    const game = begun()
    if (game?.kind !== 'first-scan') return null
    const { number, total, phase, winner, round, hints } = firstScanState(playContext(xmasRepo, game))
    return { number, total, phase, winner, clue: round?.clue ?? null, hints, nextHint: round?.hints?.[hints.length] ?? null }
  }

  // For a puzzle step on the screen: each puzzle and every answer tried.
  const puzzle = () => {
    const game = begun()
    if (game?.kind !== 'puzzle') return null
    return puzzleRemote(playContext(xmasRepo, game))
  }

  const contextOf = (game: XmasFinaleGame) => playContext(xmasRepo, game)

  const testRemote = () => {
    const game = testGame(finale)
    return game ? { title: game.title, up: !!testRun(finale) } : null
  }

  const remote = () => ({
    pictures: reachedPictures(finale, contextOf),
    /** The test mode the family has, if any, and whether it is on the TV. */
    test: testRemote(),
    /** The picture on the TV. */
    picture: shownPicture(finale, contextOf),
    /** A pick waits for a repair animation or story screen. */
    tvWaiting: tvPick(finale, contextOf).waiting,
    /** The repair animation the TV is playing. */
    repair: playingRepair(finale, contextOf),
    restorePercent: restoreProgress(xmasRepo),
    ready: ready(),
    puzzle: puzzle(),
    first: first(),
    scan: scan(),
    together: together(),
    on: finale.isOn(),
    round: round(),
    currentGameId: finale.currentGameId(),
    nextGameId: upNext(finale)?.id ?? null,
    after: after(),
    /** Starting everything over turns the restore off again. */
    restoredByFinale: finale.restoredByFinale(),
    // What the TV shows.
    screen: finaleScreen(finale).screen,
    games: finale.listGames().map((game) => ({
      id: game.id,
      kind: game.kind,
      title: game.title,
      text: game.text,
      systems: systemNames(game),
      playable: game.kind in FINALE_KINDS,
      restoreSystem: game.restoreSystem,
      counts: game.counts,
      status: statusOf(game),
      step: game.run?.step ?? null,
    })),
  })

  // A picture's bytes are never listed, only what it is.
  const listed = (pictures: Record<string, Picture>) =>
    Object.fromEntries(
      Object.entries(pictures).map(([symbol, p]) => [symbol, { type: p.type, width: p.width, bytes: Buffer.byteLength(p.data, 'base64'), v: p.v }])
    )
  const adminGame = (game: XmasFinaleGame) => ({
    ...game,
    settings: withoutPictures(game.settings),
    pictures: listed(picturesOf(game)),
    ...(Object.keys(repairsOf(game)).length && { repairs: listed(repairsOf(game)) }),
    status: statusOf(game),
    ...(game.kind === 'how-well' && { subjects: subjectCounts(game.settings, family()) }),
  })

  const found = (c: Context<AppEnv>) => finale.getGame(Number(c.req.param('id')))
  const noGame = (c: Context<AppEnv>) => c.json({ error: 'No such game' }, 404)

  router.get('/admin/finale', (c) => {
    catchUp(xmasRepo)
    return c.json(remote())
  })

  // Turning it on starts nothing; turning it off shows the board and keeps progress.
  router.put('/admin/finale', validate(switchSchema), (c) => {
    const { on } = c.req.valid('json')
    // Turned off before the closing screen was up, what it opens is not held back.
    if (!on) markFinalePuzzle(xmasRepo, contextOf, true)
    finale.setOn(on)
    return c.json(remote())
  })

  router.post('/admin/finale/board', (c) => {
    finale.showBoard()
    return c.json(remote())
  })

  router.post('/admin/finale/reset', (c) => {
    if (finale.restoredByFinale()) xmasRepo.saveSystemSettings({ ...xmasRepo.getSystemSettings(), restored: false })
    finale.clearRuns()
    return c.json(remote())
  })

  router.get('/admin/finale/games', (c) => c.json({ games: finale.listGames().map(adminGame) }))

  router.post('/admin/finale/games', validate(createSchema), (c) => {
    const { kind, settings, ...rest } = c.req.valid('json')
    const parsed = parseGameSettings(kind, withoutPictures(settings), family(), knownTag)
    if (!parsed.ok) return c.json({ error: parsed.error }, 422)
    if (noPuzzle(parsed.settings)) return c.json({ error: NO_PUZZLE }, 422)
    return c.json({ game: adminGame(finale.createGame(kind, { ...rest, settings: parsed.settings })) }, 201)
  })

  // Before `:id`, which would take "order" for one.
  router.put('/admin/finale/games/order', validate(orderSchema), (c) => {
    const { ids } = c.req.valid('json')
    const have = finale.listGames().map((g) => g.id)
    if (ids.length !== have.length || !have.every((id) => ids.includes(id))) {
      return c.json({ error: `ids must list every game once: ${have.join(', ')}` }, 422)
    }
    finale.reorder(ids)
    return c.json({ games: finale.listGames().map(adminGame) })
  })

  router.get('/admin/finale/games/:id', (c) => {
    const game = found(c)
    return game ? c.json({ game: adminGame(game) }) : noGame(c)
  })

  router.put('/admin/finale/games/:id', validate(updateSchema), (c) => {
    const game = found(c)
    if (!game) return noGame(c)
    const { kind, settings, ...changes } = c.req.valid('json')
    if (kind !== undefined && kind !== game.kind) {
      return c.json({ error: "A game's kind can't be changed; make a new game" }, 422)
    }
    let next = game.settings
    if (settings !== undefined) {
      // Pictures sent back, as a GET lists them or otherwise, are left as they are.
      const parsed = parseGameSettings(game.kind, withoutPictures(settings), family(), knownTag)
      if (!parsed.ok) return c.json({ error: parsed.error }, 422)
      if (noPuzzle(parsed.settings)) return c.json({ error: NO_PUZZLE }, 422)
      // The same settings sent back are no change.
      if (statusOf(game) === 'running' && JSON.stringify(parsed.settings) !== JSON.stringify(withoutPictures(game.settings))) {
        return c.json({ error: "This game is running: finish it or start everything over before changing its settings" }, 409)
      }
      next = keptPictures(game, parsed.settings)
    }
    finale.updateGame(game.id, { ...game, ...changes, settings: next })
    return c.json({ game: adminGame(finale.getGame(game.id)!) })
  })

  router.delete('/admin/finale/games/:id', (c) => {
    const game = found(c)
    if (!game) return noGame(c)
    if (statusOf(game) === 'running') {
      return c.json({ error: 'This game is running: finish it or start everything over before deleting it' }, 409)
    }
    finale.deleteGame(game.id)
    return c.json({ games: finale.listGames().map(adminGame) })
  })

  // ── Pictures. Replacing one is fine while the game runs. ──

  // A puzzle's, or the test mode's result; and a puzzle's repair animation.
  const PICTURES = ['/admin/finale/games/:id/puzzles/:symbol/picture', '/admin/finale/games/:id/test-mode/picture', '/admin/finale/games/:id/puzzles/:symbol/repair']
  /** The game, symbol and picture the address names, or what is wrong with it. */
  const pictureAt = (c: Context<AppEnv>) => {
    const game = found(c)
    if (!game) return { error: noGame(c) }
    const symbol = c.req.param('symbol') ?? TEST_PICTURE
    // MEMORY's page is drawn by the server: only ever read.
    if (symbol === MEMORY_PICTURE && isMemoryGame(game) && c.req.method === 'GET' && !c.req.path.endsWith('/repair')) {
      return { game, symbol, field: 'pictures' as const, picture: pageOf(finale, contextOf, game, symbol) }
    }
    const puzzles = game.kind === 'puzzle' ? (game.settings.puzzles as { symbol: string }[]) : []
    if (symbol === TEST_PICTURE ? !testModeOf(game) : !puzzles.some((p) => p.symbol === symbol)) {
      return { error: c.json({ error: symbol === TEST_PICTURE ? 'That game has no test mode' : 'That game has no such puzzle' }, 404) }
    }
    const field = c.req.path.endsWith('/repair') ? ('repairs' as const) : ('pictures' as const)
    const stored = field === 'repairs' ? repairsOf(game) : picturesOf(game)
    return { game, symbol, field, picture: stored[symbol] as Picture | undefined }
  }
  const storedIn = (game: XmasFinaleGame, field: 'pictures' | 'repairs') => (field === 'repairs' ? repairsOf(game) : picturesOf(game))
  const savePictures = (game: XmasFinaleGame, field: 'pictures' | 'repairs', pictures: Record<string, Picture>) => {
    finale.updateGame(game.id, { ...game, settings: { ...game.settings, [field]: pictures } })
    return { game: adminGame(finale.getGame(game.id)!) }
  }

  // The file itself is the request body: PNG or SVG.
  router.on('PUT', PICTURES, async (c) => {
    const at = pictureAt(c)
    if (at.error) return at.error
    const type = PICTURE_TYPES.find((t) => t === c.req.header('Content-Type')?.split(';')[0].trim().toLowerCase())
    if (!type) return c.json({ error: 'Send a PNG or an SVG, with Content-Type image/png or image/svg+xml' }, 415)
    const width = Number(c.req.query('width') ?? at.picture?.width ?? 100)
    if (!Number.isInteger(width) || width < 10 || width > 100) {
      return c.json({ error: 'width is a whole percent of the screen width, from 10 to 100' }, 422)
    }
    const tooBig = () => c.json({ error: `The picture is too large: at most ${PICTURE_MAX_BYTES} bytes (1 MB)` }, 413)
    // Before reading it, where the sender says how long it is.
    if (Number(c.req.header('Content-Length') ?? 0) > PICTURE_MAX_BYTES) return tooBig()
    const bytes = Buffer.from(await c.req.arrayBuffer())
    if (bytes.length > PICTURE_MAX_BYTES) return tooBig()
    const problem = pictureProblem(type, bytes)
    if (problem) return c.json({ error: problem }, 422)
    // Read again: the body may have taken a while to arrive.
    const game = finale.getGame(at.game.id)
    if (!game) return noGame(c)
    return c.json(savePictures(game, at.field, { ...storedIn(game, at.field), [at.symbol]: makePicture(type, bytes, width) }))
  })

  router.on('GET', PICTURES, (c) => {
    const at = pictureAt(c)
    if (at.error) return at.error
    // `page`: as the TV has it now, which for a solved puzzle is its repaired one.
    const shown = at.picture && at.field === 'pictures' && c.req.query('page') !== undefined ? pageOf(finale, contextOf, at.game, at.symbol) : at.picture
    return shown ? sendPicture(c, shown) : c.json({ error: 'No picture' }, 404)
  })

  router.on('DELETE', PICTURES, (c) => {
    const at = pictureAt(c)
    if (at.error) return at.error
    const { [at.symbol]: _, ...rest } = storedIn(at.game, at.field)
    return c.json(savePictures(at.game, at.field, rest))
  })

  // `off` picks the machine. Sent twice, the same.
  router.post('/admin/finale/picture', validate(showSchema), (c) =>
    whenOn(c, () => {
      const body = c.req.valid('json')
      catchUp(xmasRepo)
      if (selfTesting(finale)) return SELF_TEST_BUSY
      if ('off' in body) return hidePicture(finale)
      if (!showPicture(finale, contextOf, body)) return 'No picture to show has been reached there'
    })
  )

  // ── The Remote's actions. Each is harmless when sent twice. ──

  // Cuts a repair animation short: the TV goes on to its story screen.
  router.post('/admin/finale/repair/skip', validate(skipSchema), (c) =>
    whenOn(c, () => {
      const { gameId, symbol } = c.req.valid('json')
      const game = finale.getGame(gameId)
      if (!game || !solvedRepair(finale, contextOf, game, symbol)) return 'No repair animation has played there'
      const cuts = finale.repairCuts()
      const key = `${gameId}:${symbol}`
      // Sent twice, the first stands, unless it was of an earlier run.
      if (!cuts[key] || cuts[key] < game.run!.startedAt!) finale.setRepairCuts({ ...cuts, [key]: new Date().toISOString() })
    })
  )

  router.post('/admin/finale/test', validate(testSwitchSchema), (c) =>
    whenOn(c, () => {
      catchUp(xmasRepo)
      const game = testGame(finale)
      if (!game) return 'No test mode has been reached'
      const up = testRun(finale)
      if (!c.req.valid('json').on) {
        if (up) hidePicture(finale)
      } else if (!up || up.wrong) runTest(xmasRepo, game, c.get('userId'))
    })
  )

  const whenOn = (c: Context<AppEnv>, act: () => string | void) => {
    if (!finale.isOn()) return c.json({ error: 'The finale is not on' }, 409)
    const error = act()
    return error ? c.json({ error }, 409) : c.json(remote())
  }
  const action = (c: Context<AppEnv>, act: (game: XmasFinaleGame, status: XmasFinaleStatus) => string | void) => {
    catchUp(xmasRepo)
    const game = found(c)
    return game ? whenOn(c, () => act(game, statusOf(game))) : noGame(c)
  }
  const isCurrent = (game: XmasFinaleGame) => finale.currentGameId() === game.id
  const over = (status: XmasFinaleStatus) => status === 'solved' || status === 'ended-early'
  const OVER = 'This game is over: use start over'
  const NOT_STARTED = 'This game has not been started'
  const WAITING = 'Still getting ready: press Start now first'

  // For what marks, hints at or ends a game's steps: none of it before the game has begun.
  const playing = (c: Context<AppEnv>, act: (game: XmasFinaleGame, status: XmasFinaleStatus) => string | void) =>
    action(c, (game, status) => (status === 'running' && gettingReady(game) ? WAITING : act(game, status)))

  // Nothing happens while the game on the screen is running.
  router.post('/admin/finale/next', (c) =>
    whenOn(c, () => {
      const current = finale.listGames().find(isCurrent)
      if (current && statusOf(current) === 'running') return
      const game = upNext(finale)
      if (game) play(xmasRepo, game)
    })
  )

  // Play this one now, whatever the order. Also goes back to a game left part way,
  // at the step it had reached.
  router.post('/admin/finale/games/:id/start', (c) =>
    action(c, (game, status) => {
      if (over(status)) return OVER
      if (status === 'running') {
        // Back from off the screen, the step gets its full time again.
        if (!isCurrent(game)) finale.setStep(game.id, game.run!.step, deadline(playContext(xmasRepo, game), game.run!.step))
        finale.setCurrent(game.id)
      }
      else play(xmasRepo, game)
    })
  )

  router.post('/admin/finale/games/:id/restart', (c) => action(c, (game) => play(xmasRepo, game)))

  // Begins a game without waiting for whoever is missing.
  router.post('/admin/finale/games/:id/start-now', (c) =>
    action(c, (game, status) => {
      // A repeat of the tap that began it.
      if (status === 'solved') return
      if (status !== 'running' || !isCurrent(game)) return 'This game is not the one running'
      if (gettingReady(game)) begin(xmasRepo, game)
    })
  )

  // `step` is the one the Remote was showing, so a repeat or an old tap does nothing.
  router.post('/admin/finale/games/:id/advance', validate(advanceSchema), (c) =>
    action(c, (game, status) => {
      const { step } = c.req.valid('json')
      // A repeat of the tap that reached the last step.
      if (status === 'solved' && step < game.run!.step) return
      if (status !== 'running' || !isCurrent(game)) return 'This game is not the one running'
      if (game.run!.step !== step) return
      // First to scan: this starts the next round, once the one up is closed.
      if (game.kind === 'first-scan') {
        const { number, total, phase } = firstScanState(playContext(xmasRepo, game))
        if (phase === 'open' || number === total) return
      }
      moveOn(xmasRepo, game)
    })
  )

  // `endsAt` is the end the Remote was showing, so a repeat adds nothing.
  router.post('/admin/finale/games/:id/add-time', validate(addTimeSchema), (c) =>
    action(c, (game, status) => {
      if (status !== 'running' || !isCurrent(game)) return 'This game is not the one running'
      const { step, endsAt } = c.req.valid('json')
      const run = game.run!
      if (run.step !== step || run.stepEndsAt !== endsAt) return
      finale.setStep(game.id, step, new Date(Math.max(Date.now(), Date.parse(endsAt)) + ADD_TIME_MS).toISOString())
    })
  )

  // Scan together: a player who is done without scanning, or who is not needed.
  // Either finishes the game when nobody else is missing.
  const settle = (game: XmasFinaleGame, status: XmasFinaleStatus, userId: number, value: typeof MARKED_DONE | typeof EXCUSED) => {
    if (status === 'solved') return
    if (status !== 'running' || !isCurrent(game)) return 'This game is not the one running'
    const player = togetherState(playContext(xmasRepo, game)).players.find((p) => p.userId === userId)
    if (!player) return 'That player is not in this game'
    if (player.excused || (value === MARKED_DONE && player.in)) return
    finale.addAction(game.id, value === EXCUSED ? EXCUSED_STEP : game.run!.step, userId, value)
    if (togetherDone(playContext(xmasRepo, game))) solveFinaleGame(xmasRepo, game)
  }

  router.post('/admin/finale/games/:id/excuse', validate(excuseSchema), (c) =>
    playing(c, (game, status) => {
      if (game.kind !== 'scan-together') return 'This game has nobody to excuse'
      return settle(game, status, c.req.valid('json').userId, EXCUSED)
    })
  )

  // Changes a scan-together game's limit, also while it runs: a clock already
  // going keeps its start, so sending the same again changes nothing.
  router.post('/admin/finale/games/:id/time-limit', validate(timeLimitSchema), (c) =>
    action(c, (game, status) => {
      if (game.kind !== 'scan-together') return 'This game has no time limit to change'
      const { seconds } = c.req.valid('json')
      const end = game.run?.stepEndsAt
      if (status === 'running' && end) {
        const moved = Date.parse(end) + (seconds - limitOf(game)) * 1000
        finale.setStep(game.id, game.run!.step, new Date(moved).toISOString())
      }
      finale.updateGame(game.id, { ...game, settings: { ...game.settings, timeLimitSeconds: seconds } })
    })
  )

  // Scan in order: counts the next item as done. `right` is what the Remote was
  // showing, so a repeat or an old tap does nothing.
  router.post('/admin/finale/games/:id/mark', validate(markSchema), (c) =>
    playing(c, (game, status) => {
      const body = c.req.valid('json')
      if ('userId' in body) {
        return game.kind === 'scan-together' ? settle(game, status, body.userId, MARKED_DONE) : 'This game has no players to mark'
      }
      if ('puzzle' in body) {
        if (game.kind !== 'puzzle') return 'This game has no puzzles to mark'
        if (status === 'solved') return
        if (status !== 'running' || !isCurrent(game)) return 'This game is not the one running'
        const ctx = playContext(xmasRepo, game)
        const found = puzzleState(ctx).puzzles.find((p) => p.symbol === body.puzzle)
        if (!found) return 'That puzzle is not in this game'
        if (found.solved) return
        finale.addAction(game.id, ctx.all.length, c.get('userId'), SOLVED + body.puzzle)
        if (puzzleState(playContext(xmasRepo, game)).puzzles.every((p) => p.solved)) solveFinaleGame(xmasRepo, game)
        return
      }
      if (game.kind !== 'scan-order') return 'This game has no items to mark'
      if (status === 'solved') return
      if (status !== 'running' || !isCurrent(game)) return 'This game is not the one running'
      const ctx = playContext(xmasRepo, game)
      const { items, right } = orderState(ctx)
      if (right !== body.right || !items[right]) return
      finale.addAction(game.id, ctx.all.length, c.get('userId'), MARKED + items[right].tag)
      if (right + 1 === items.length) solveFinaleGame(xmasRepo, game)
    })
  )

  // First to scan's round up: the next hint. `shown` is how many the Remote was
  // showing, so a repeat or an old tap does nothing. One puzzle of a puzzle step:
  // any written hint by its place, or words of the Remote's own, each only once.
  router.post('/admin/finale/games/:id/hint', validate(hintSchema), (c) =>
    playing(c, (game, status) => {
      const body = c.req.valid('json')
      if (game.kind !== ('puzzle' in body ? 'puzzle' : 'first-scan')) return 'This game has no such hints'
      if (status !== 'running' || !isCurrent(game)) return 'This game is not the one running'
      if ('puzzle' in body) {
        const ctx = playContext(xmasRepo, game)
        const found = puzzleState(ctx).puzzles.find((p) => p.symbol === body.puzzle)
        if (!found || found.solved || found.waiting.length) return
        const text = 'text' in body ? body.text : found.puzzle.hints?.[body.hint]
        const again = 'text' in body ? found.hints.includes(body.text) : found.sent.some((h) => h.place === body.hint)
        if (text === undefined || again) return
        finale.addAction(game.id, ctx.all.length, c.get('userId'), hintValue(body.puzzle, 'text' in body ? body.text : body.hint))
        return
      }
      const { step, shown } = body
      const state = firstScanState(playContext(xmasRepo, game))
      if (state.number !== step || state.phase !== 'open' || state.hints.length !== shown || !state.round.hints?.[shown]) return
      finale.addAction(game.id, hintStep(step, shown), c.get('userId'), HINT)
    })
  )

  // First to scan: closes the round up with no winner. After the last one the game is over.
  router.post('/admin/finale/games/:id/skip-round', validate(advanceSchema), (c) =>
    playing(c, (game, status) => {
      if (game.kind !== 'first-scan') return 'This game has no rounds to skip'
      if (status === 'solved') return
      if (status !== 'running' || !isCurrent(game)) return 'This game is not the one running'
      const { step } = c.req.valid('json')
      const state = firstScanState(playContext(xmasRepo, game))
      if (state.number !== step || state.phase !== 'open') return
      finale.addAction(game.id, step, c.get('userId'), SKIPPED)
      if (step === state.total) solveFinaleGame(xmasRepo, game)
    })
  )

  router.post('/admin/finale/games/:id/finish', (c) =>
    playing(c, (game, status) => {
      // Once only, so a repeat can't turn the restore switch back on.
      if (status === 'solved') return
      if (status !== 'running') return status === 'ended-early' ? OVER : NOT_STARTED
      solveFinaleGame(xmasRepo, game)
    })
  )

  router.post('/admin/finale/games/:id/end', (c) =>
    action(c, (game, status) => {
      if (status === 'ended-early') return
      if (status !== 'running') return status === 'solved' ? OVER : NOT_STARTED
      finale.endRun(game.id, 'ended-early')
    })
  )

  // It names the game being ended, so a repeat does not end the one it started.
  router.post('/admin/finale/games/:id/end-and-next', (c) =>
    action(c, (game, status) => {
      if (status === 'ended-early') return
      if (status !== 'running' || !isCurrent(game)) return 'This game is not the one running'
      finale.endRun(game.id, 'ended-early')
      const next = upNext(finale)
      if (next) play(xmasRepo, next)
    })
  )

  router.post('/admin/finale/games/:id/skip', (c) =>
    action(c, (game, status) => {
      if (status === 'running') return 'This game is running: end it early instead'
      if (over(status)) return OVER
      finale.skip(game.id)
    })
  )

  router.post('/admin/finale/games/:id/unskip', (c) =>
    action(c, (game, status) => {
      if (status === 'running') return 'This game is running'
      if (over(status)) return OVER
      finale.unskip(game.id)
    })
  )

  // Makes this game the next one: every unplayed game before it is skipped. Starts
  // nothing, and leaves a running game alone.
  router.post('/admin/finale/games/:id/skip-ahead', (c) =>
    action(c, (game, status) => {
      if (status === 'running') return 'This game is running'
      if (over(status)) return OVER
      const games = finale.listGames()
      for (const earlier of games.slice(0, games.findIndex((g) => g.id === game.id))) {
        if (!earlier.run) finale.skip(earlier.id)
      }
      finale.unskip(game.id)
    })
  )
}
