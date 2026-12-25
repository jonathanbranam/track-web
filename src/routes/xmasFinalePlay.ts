// The finale as the family and the TV have it (openspec/specs/xmas-gifts). While
// the switch is off none of this answers. Clients poll; nothing runs on a timer.
import { createHash } from 'crypto'
import type { Context, Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import type { IXmasRepository, XmasFinaleGame } from '../repositories/interfaces'
import type { AppEnv } from '../types'
import { FINALE_KINDS, READY_STEP, finaleScreen, funOnScreen, gettingReady, justForFun, type FinaleKind } from '../utils/xmasFinaleKinds'
import { SELF_TEST_BUSY, hidePicture, picturesOf, reachedPictures, selfTesting, showPicture, shownPicture, tvFreeAt, tvPick, tvRepairs } from '../utils/xmasPictures'
import { MEMORY_PICTURE, isMemoryGame } from '../utils/xmasMemory'
import { MOCKED, SELF_TEST_MS, TEST_BUTTONS, TEST_PICTURE, TEST_SECONDS, pickMock, playMs, rightSequence, solvedSince, testGame, testModeOf, testRun, testSolved } from '../utils/xmasTestMode'
import { PUZZLE_SYMBOLS } from '../utils/xmasPuzzleStep'
import { HOLD_MS, askTv, holdBar, holdFor } from '../utils/xmasTvHold'
import { puzzleState } from '../utils/xmasPuzzleStep'
import { closingMessage, finaleSystems, type SystemRow } from '../utils/xmasSystems'
import { finalePresents } from '../utils/xmasFinalePresents'
import { storyLog } from '../utils/xmasStoryLog'
import { restoreBand, restoreLines, solvedSteps } from '../utils/xmasRestore'
import { begin, catchUp, deadline, moveOn, playContext, readiness, restoreProgress, runTest, solveFinaleGame } from './xmasFinale'

/** What an answer or a test is told while a repair is on the TV. */
export const REPAIRING = 'You need to wait until this module is finished repairing.'
/** What a phone's pick is told once the finale is over. */
export const FINALE_OVER = 'The finale is over: the TV stays as it is.'

const scanSchema = z.object({ publicId: z.string().trim().toLowerCase().min(1).max(20) }).strict()

const actionSchema = z
  .object({
    gameId: z.number().int(),
    /** The run's start time and step, as the phone was shown them: an old tap does nothing. */
    run: z.string().max(40),
    step: z.number().int().min(READY_STEP),
    value: z.string().max(200),
  })
  .strict()

// One of: the service panel's buttons as pressed, the test run again while its
// result is up, or "Back to the systems".
const testSchema = z.union([
  z.object({ pressed: z.array(z.enum(TEST_BUTTONS)).min(1).max(12) }).strict(),
  z.object({ again: z.literal(true) }).strict(),
  z.object({ off: z.literal(true) }).strict(),
])

const pictureSchema = z.union([
  z.object({ gameId: z.number().int(), symbol: z.enum(PUZZLE_SYMBOLS) }).strict(),
  z.object({ off: z.literal(true) }).strict(),
  z.object({ gameId: z.number().int(), symbol: z.literal(MEMORY_PICTURE) }).strict(),
])

/** JSON with an ETag, so an unchanged answer to a poll is a bare 304. */
export function versioned(c: Context<AppEnv>, body: object) {
  const tag = `"${createHash('sha1').update(JSON.stringify(body)).digest('base64url')}"`
  c.header('Cache-Control', 'no-cache')
  c.header('ETag', tag)
  return c.req.header('If-None-Match') === tag ? c.body(null, 304) : c.json(body)
}

/** Whether the finale is on and this user is one of the family who play it. */
export function playsFinale(xmasRepo: IXmasRepository, userId: number): boolean {
  return xmasRepo.finale.isOn() && !!xmasRepo.listFamily()?.some((p) => p.userId === userId)
}

// All that a game ended early tells the TV and the phones: nothing of its
// settings, so nothing unrevealed, only the scores so far where it has them.
const overData = (xmasRepo: IXmasRepository, game: XmasFinaleGame) => ({
  scores: FINALE_KINDS[game.kind]?.scoresSoFar?.(playContext(xmasRepo, game)) ?? null,
})

// The systems list and the closing message, for a finale that has them. Read
// after the progress, which decides whether the closing message is due.
function systemsNow(xmasRepo: IXmasRepository, percent: number, onScreen?: number) {
  const games = xmasRepo.finale.listGames()
  const found = finaleSystems(games, (game) => playContext(xmasRepo, game), onScreen)
  // Restored, nothing is listed at fault.
  const shown: SystemRow[] = percent === 100 ? found.map(({ locked: _, last: __, note: ___, ...row }: SystemRow) => ({ ...row, ok: true, gives: row.gives ?? '' })) : found
  const stale = staleStory(xmasRepo)
  const systems = shown.map((row) => {
    if (row.id !== stale) return row
    const { rudy: _, ...rest } = row
    return rest
  })
  const closing = percent === 100 ? closingMessage(games) : null
  return { ...(systems.length && { systems }), ...(closing && { closing }) }
}

// The self-test's system, once something newer has been solved: its story screen
// is not to play any more (it has, or it is out of date). The log keeps it.
function staleStory(xmasRepo: IXmasRepository) {
  const { finale } = xmasRepo
  const run = finale.testRun()
  const game = run && finale.getGame(run.gameId)
  const solves = game && testModeOf(game)?.solves
  return solves && solvedSince(finale, game, run.at) ? `${game.id}:${solves}` : undefined
}

/**
 * The finale restored and its last game solved, with no other game being played:
 * the TV keeps the closing screen, which no phone may take off it.
 */
function closed(xmasRepo: IXmasRepository) {
  const shown = finaleScreen(xmasRepo.finale)
  if (shown.screen === 'game' && !(shown.game.run!.status === 'solved' && shown.game.restoreSystem)) return false
  return xmasRepo.finale.listGames().some((g) => g.restoreSystem && g.run?.status === 'solved') && restoreProgress(xmasRepo) === 100
}

// The restore progress as the TV has it: the lines of the band it is in, and
// what was solved last. Never the list or how many steps it has.
function tvRestore(xmasRepo: IXmasRepository, onScreen?: number) {
  const percent = restoreProgress(xmasRepo)
  const band = restoreBand(Math.min(percent, 99))
  const solved = solvedSteps(xmasRepo.finale.listGames())
  const { goodAiName, systemName } = xmasRepo.getSystemSettings()
  const fill = (line: string) => line.split('{ai}').join(goodAiName).split('{system}').join(systemName)
  const { elf, rudy } = restoreLines(xmasRepo.getTaunts().restore, band, solved.length)
  return {
    percent,
    band,
    ...systemsNow(xmasRepo, percent, onScreen),
    elfName: goodAiName,
    elf: fill(elf),
    rudy: fill(rudy),
    /** Who reacts to the latest solve: they take turns. */
    reacts: solved.length % 2 ? ('elf' as const) : ('rudy' as const),
    last: solved.at(-1)?.title ?? null,
  }
}

// The systems as the machine draws them while it plays an entry.
function machineNow(xmasRepo: IXmasRepository) {
  const { systems = [] } = systemsNow(xmasRepo, restoreProgress(xmasRepo))
  return systems.map(({ name, ok, locked }) => ({ name, ok, ...(locked && { locked }) }))
}

// All that the TV is told of a game getting ready: how many questions it has, for
// the kinds that ask them, and who is ready.
function tvReady(xmasRepo: IXmasRepository, game: XmasFinaleGame) {
  return {
    questions: FINALE_KINDS[game.kind]?.rounds?.status(playContext(xmasRepo, game)).total ?? null,
    players: readiness(xmasRepo, game).map(({ name, ready }) => ({ name, ready })),
  }
}

// By the repairs' own lengths, never by a word from the TV.
const repairing = (xmasRepo: IXmasRepository) => tvFreeAt(xmasRepo.finale, (g) => playContext(xmasRepo, g)) > Date.now()

// Changes with the step on the screen and with everything solved, which is what
// ends a hold on the TV.
function scene(xmasRepo: IXmasRepository) {
  const games = xmasRepo.finale.listGames()
  const shown = finaleScreen(xmasRepo.finale)
  const game = shown.screen === 'game' ? shown.game : null
  const systems = finaleSystems(games, (g) => playContext(xmasRepo, g)).filter((r) => r.ok).length
  const puzzles = game?.kind === 'puzzle' && !gettingReady(game) ? puzzleState(playContext(xmasRepo, game)).puzzles.filter((p) => p.solved).length : 0
  return [shown.screen, game?.id, game?.run?.startedAt, systems, puzzles].join('|')
}

// Who a hold leaves waiting, and for how long; and what they are showing.
function phoneHold(xmasRepo: IXmasRepository, userId: number) {
  const held = holdFor(xmasRepo.finale.tvHold(), userId, Date.now(), scene(xmasRepo))
  if (!held) return {}
  const { mine, open, seconds } = held
  const by = xmasRepo.listFamily()?.find((p) => p.userId === held.userId)?.name ?? 'Someone'
  const showing = reachedPictures(xmasRepo.finale, (g) => playContext(xmasRepo, g)).find((p) => p.shown)?.system
  return { hold: { mine, open, seconds, by, ...(showing && { showing }) } }
}

/** What the TV is told, or null while the finale is off. */
export function tvFinale(xmasRepo: IXmasRepository) {
  catchUp(xmasRepo)
  const screen = tvNow(xmasRepo)
  if (!screen) return null
  // Only the game: what the finale left unshown stays so (TvFinale.tsx).
  if (funOnScreen(xmasRepo.finale)) return screen
  // On every screen, so the TV sees a solve whatever it is showing.
  const repairs = tvRepairs(xmasRepo.finale, (game) => playContext(xmasRepo, game))
  // The bar goes over a system's page and the machine, nothing else.
  const hold = screen.screen === 'picture' || screen.screen === 'game' ? holdBar(xmasRepo.finale.tvHold(), Date.now(), scene(xmasRepo)) : null
  // Also over a picture: a TV opened then does not play the ending afterwards.
  const restored = restoreProgress(xmasRepo) === 100
  return { ...screen, ...(restored && { restored }), ...(repairs.length && { repairs }), ...(hold && { hold: { ...hold, of: HOLD_MS } }) }
}

// A game as the TV has it, with nothing of the finale around it.
function tvGame(xmasRepo: IXmasRepository, game: XmasFinaleGame) {
  const over = game.run!.status === 'ended-early'
  const ready = !over && gettingReady(game) ? tvReady(xmasRepo, game) : null
  return {
    screen: 'game' as const,
    kind: game.kind,
    title: game.title,
    solved: game.run!.status === 'solved',
    over,
    data: over ? overData(xmasRepo, game) : ready ? null : (FINALE_KINDS[game.kind]?.tv(playContext(xmasRepo, game)) ?? null),
    ...(ready && { ready }),
  }
}

function tvNow(xmasRepo: IXmasRepository) {
  const shown = finaleScreen(xmasRepo.finale)
  if (shown.screen === 'off') return null
  // Before a picture or a test, which are the finale's.
  if (shown.screen === 'game' && justForFun(shown.game)) return tvGame(xmasRepo, shown.game)
  const test = testRun(xmasRepo.finale)
  if (test && test.phase !== 'waiting') {
    const stored = picturesOf(test.game)[TEST_PICTURE]
    // Right or wrong look the same until the presses are played out.
    if (test.phase === 'playing') return { screen: 'test' as const, phase: test.phase, run: test.at, pressed: test.pressed!, systems: machineNow(xmasRepo) }
    if (test.phase === 'noresponse') return { screen: 'test' as const, phase: test.phase, systems: machineNow(xmasRepo), ...(test.line && { line: test.line }) }
    // Nothing of the result until the self-test is over.
    if (test.phase === 'running') return { screen: 'test' as const, phase: test.phase, ...(test.pressed && { lit: true }) }
    if (stored) return { screen: 'picture' as const, picture: { gameId: test.game.id, symbol: TEST_PICTURE, width: stored.width, v: stored.v } }
    return { screen: 'test' as const, phase: test.phase, text: test.mode.text ?? '' }
  }
  // A picture is all the screen has: nothing to cover it or take its room.
  const picture = shownPicture(xmasRepo.finale, (game) => playContext(xmasRepo, game))
  if (picture) return { screen: 'picture' as const, picture }
  if (shown.screen === 'board') return { screen: shown.screen }
  if (shown.screen !== 'game') return { screen: shown.screen, restore: tvRestore(xmasRepo) }
  const { game } = shown
  const view = tvGame(xmasRepo, game)
  // A puzzle step's own cards show what its systems gave.
  const restore = tvRestore(xmasRepo, !view.over && !view.ready && game.kind === 'puzzle' ? game.id : undefined)
  return {
    ...view,
    restore,
    /** This solved step is the one that restored the system. */
    ending: view.solved && game.restoreSystem && restore.percent === 100,
  }
}

// What a phone has of the test mode: that there is a service panel, and how far
// a test is. `up`: a right one has the TV. `playing`: its result is not out yet.
// `wait`: NO RESPONSE is still up. Never the sequence or the result.
function testPanel(xmasRepo: IXmasRepository) {
  const game = testGame(xmasRepo.finale)
  if (!game) return {}
  const mode = testModeOf(game)!
  const system = mode.system ?? (game.settings as { puzzles?: { symbol: string; system?: string }[] }).puzzles?.find((p) => p.symbol === mode.solves)?.system
  const run = testRun(xmasRepo.finale)
  const playing = !!run && ['waiting', 'playing', 'running'].includes(run.phase)
  // Once solved, it is not run again.
  if (!playing && testSolved(playContext(xmasRepo, game))) return {}
  return { test: { ...(system && { system }), up: !!run && !run.wrong, ...(playing && { playing }), ...(run?.phase === 'noresponse' && { wait: true }) } }
}

// The pictures a phone may put on the TV: those reached, and no word of any other.
function phonePictures(xmasRepo: IXmasRepository) {
  const context = (game: XmasFinaleGame) => playContext(xmasRepo, game)
  // The solved self-test's page is its pattern, so a test still up is that page.
  const run = testRun(xmasRepo.finale)
  const pattern = run && !run.wrong ? testSolved(playContext(xmasRepo, run.game)) : null
  const pictures = reachedPictures(xmasRepo.finale, context).map(({ gameId, symbol, system, shown }) => ({
    gameId,
    symbol,
    ...(system && { system }),
    shown: shown || (gameId === run?.game.id && symbol === pattern),
  }))
  if (!pictures.length) return {}
  return { pictures, ...(tvPick(xmasRepo.finale, context).waiting && { tvWaiting: true }) }
}

// A game as a phone has it, with nothing of the finale around it.
function phoneGame(xmasRepo: IXmasRepository, game: XmasFinaleGame, kind: FinaleKind, userId: number) {
  const over = game.run!.status === 'ended-early'
  const ready = !over && gettingReady(game) ? { me: readiness(xmasRepo, game).some((p) => p.userId === userId && p.ready) } : null
  return {
    screen: 'game' as const,
    gameId: game.id,
    run: game.run!.startedAt!,
    step: game.run!.step,
    kind: game.kind,
    title: game.title,
    solved: game.run!.status === 'solved',
    over,
    data: over ? overData(xmasRepo, game) : ready ? null : kind.player(playContext(xmasRepo, game), userId),
    ...(ready && { ready }),
  }
}

// A player hears of the game on the screen only, and only of a playable kind.
function playerView(xmasRepo: IXmasRepository, userId: number) {
  catchUp(xmasRepo)
  const shown = finaleScreen(xmasRepo.finale)
  const kind = shown.screen === 'game' ? FINALE_KINDS[shown.game.kind] : undefined
  if (shown.screen === 'game' && kind && justForFun(shown.game)) return phoneGame(xmasRepo, shown.game, kind, userId)
  const percent = restoreProgress(xmasRepo)
  const restore = { percent, band: restoreBand(Math.min(percent, 99)), ...systemsNow(xmasRepo, percent) }
  const log = storyLog(xmasRepo.finale.listGames(), (game) => playContext(xmasRepo, game))
  const presents = finalePresents(xmasRepo, userId)
  const done = closed(xmasRepo)
  // Once it is all over, nothing to do with the TV.
  const controls = done ? { closed: true } : { ...testPanel(xmasRepo), ...phonePictures(xmasRepo), ...phoneHold(xmasRepo, userId), ...(repairing(xmasRepo) && { repairing: true }) }
  const panel = { ...controls, ...(log.length && { log }), ...(presents.length && { presents }) }
  if (shown.screen !== 'game' || !kind) return { screen: 'watch' as const, restore, ...panel }
  return { restore, ...panel, ...phoneGame(xmasRepo, shown.game, kind, userId) }
}

/**
 * The one place where an opened tag counts for the running game. Null when it
 * does not: no game on the screen is running, or the tag is not one of its items.
 */
export function countScan(xmasRepo: IXmasRepository, publicId: string, userId: number) {
  catchUp(xmasRepo)
  const shown = finaleScreen(xmasRepo.finale)
  if (shown.screen !== 'game' || shown.game.run!.status === 'ended-early' || xmasRepo.getTag(publicId)?.retired) return null
  const { game } = shown
  if (gettingReady(game)) return null
  const scans = FINALE_KINDS[game.kind]?.scans
  if (game.run!.status !== 'running' && !scans?.afterSolved) return null
  const ctx = playContext(xmasRepo, game)
  const counted = scans?.scan(ctx, publicId, userId)
  if (!scans || !counted) return null
  if (counted.record !== undefined) {
    xmasRepo.finale.addAction(game.id, counted.step ?? ctx.all.length, userId, counted.record)
    const after = playContext(xmasRepo, game)
    if (scans.solved(after)) solveFinaleGame(xmasRepo, game)
    // The first scan of a try starts its clock.
    else if (!game.run!.stepEndsAt && scans.seconds) xmasRepo.finale.setStep(game.id, game.run!.step, deadline(after, game.run!.step))
  }
  return { result: counted.result, game: playerView(xmasRepo, userId) }
}

/**
 * What a memory module scanned before its step is told, or undefined: then it is
 * answered as any tag that does not count.
 */
function earlyModule(xmasRepo: IXmasRepository, publicId: string): string | undefined {
  if (xmasRepo.getTag(publicId)?.retired) return
  for (const game of xmasRepo.finale.listGames()) {
    const { items = [], decoys = [], early } = game.settings as { items?: { tag: string }[]; decoys?: { tag: string }[]; early?: string }
    const before = !game.run || (game.run.status === 'running' && gettingReady(game))
    if (early && before && isMemoryGame(game) && [...items, ...decoys].some((i) => i.tag === publicId)) return early
  }
}

export function addXmasFinalePlayRoutes(router: Hono<AppEnv>, xmasRepo: IXmasRepository) {
  // With the switch off, and to anyone who does not play, there is no such page.
  router.get('/play', (c) => {
    const userId = c.get('userId')
    return playsFinale(xmasRepo, userId) ? versioned(c, playerView(xmasRepo, userId)) : c.notFound()
  })

  // A player opened a tag's page while the finale is on.
  router.post(
    '/play/scan',
    async (c, next) => (playsFinale(xmasRepo, c.get('userId')) ? next() : c.notFound()),
    zValidator('json', scanSchema),
    (c) => {
      const userId = c.get('userId')
      const { publicId } = c.req.valid('json')
      const counted = countScan(xmasRepo, publicId, userId)
      if (!counted) {
        const say = earlyModule(xmasRepo, publicId)
        return c.json({ counted: false as const, ...(say && { say }) })
      }
      // A present is registered as on any scan of it.
      xmasRepo.recordScan(publicId, userId)
      return c.json({ counted: true as const, ...counted })
    }
  )

  router.post(
    '/play/picture',
    async (c, next) => (playsFinale(xmasRepo, c.get('userId')) ? next() : c.notFound()),
    zValidator('json', pictureSchema),
    (c) => {
      const body = c.req.valid('json')
      catchUp(xmasRepo)
      // From a page shown before the game: nothing of the finale is changed under it.
      if (funOnScreen(xmasRepo.finale)) return c.notFound()
      if (closed(xmasRepo)) return c.json({ error: FINALE_OVER }, 409)
      if (selfTesting(xmasRepo.finale)) return c.json({ error: SELF_TEST_BUSY }, 409)
      // Asked and set in one go, with nothing awaited between: two presses at
      // once cannot both win.
      const userId = c.get('userId')
      const asked = askTv(xmasRepo.finale.tvHold(), { userId, show: !('off' in body), now: Date.now(), scene: scene(xmasRepo) })
      if (!asked.allowed) {
        const by = xmasRepo.listFamily()?.find((p) => p.userId === asked.hold!.userId)?.name ?? 'Someone'
        return c.json({ error: `${by} has the TV. Try again in a moment.` }, 409)
      }
      if ('off' in body) hidePicture(xmasRepo.finale)
      // The same answer for no picture and for one not reached.
      else if (!showPicture(xmasRepo.finale, (g) => playContext(xmasRepo, g), body)) return c.notFound()
      // A repair or story screen goes first: a pick that waits for it holds nothing.
      if (!repairing(xmasRepo)) xmasRepo.finale.setTvHold(asked.hold)
      return c.json(playerView(xmasRepo, c.get('userId')))
    }
  )

  router.post(
    '/play/test',
    async (c, next) => (playsFinale(xmasRepo, c.get('userId')) ? next() : c.notFound()),
    zValidator('json', testSchema),
    (c) => {
      const userId = c.get('userId')
      const body = c.req.valid('json')
      catchUp(xmasRepo)
      const { finale } = xmasRepo
      const game = testGame(finale)
      if (!game || funOnScreen(finale) || closed(xmasRepo)) return c.notFound()
      if (!('off' in body) && repairing(xmasRepo)) return c.json({ error: REPAIRING }, 409)
      const up = testRun(finale)
      const start = (pressed?: (typeof TEST_BUTTONS)[number][]) => {
        // Never over a repair animation or a story screen: worked out before this run repairs anything.
        const at = new Date(tvFreeAt(finale, (g) => playContext(xmasRepo, g))).toISOString()
        runTest(xmasRepo, game, userId, { at, ...(pressed && { pressed }) })
      }
      // Until the phone may say how it went.
      const outIn = (pressed: string[], at: string, wrong: boolean) => Date.parse(at) - Date.now() + playMs(pressed as typeof TEST_BUTTONS[number][]) + (wrong ? 0 : SELF_TEST_MS)
      let wrong = false
      let busy = false
      let out = 0
      if (!('off' in body) && (!up || up.phase === 'result') && testSolved(playContext(xmasRepo, game))) return c.notFound()
      if ('off' in body) {
        // To the systems, not to a picture that was waiting underneath.
        if (up && !up.wrong) hidePicture(finale)
        else if (up) finale.setTestRun(null)
      } else if ('again' in body) {
        // Only of a result that is up, and only the test: a second tap finds the self-test running.
        if (up?.phase === 'result') start()
      } else if (up && up.phase !== 'result') {
        // One being played is not cut off, and this one is not looked at.
        busy = true
      } else {
        wrong = !rightSequence(testModeOf(game)!, body.pressed)
        // A result that is up stays: a card is being held to it. No wait and no lock otherwise.
        if (!up) {
          const at = new Date(tvFreeAt(finale, (g) => playContext(xmasRepo, g))).toISOString()
          if (wrong) {
            const { mocks } = testModeOf(game)!
            const { all } = playContext(xmasRepo, game)
            const line = mocks?.length ? pickMock(mocks, all.filter((a) => a.value.startsWith(MOCKED)).pop()?.value.split('|').slice(1).join('|')) : undefined
            // Kept for the log, from when the TV says it. Not a try.
            if (line) finale.addAction(game.id, all.length, userId, `${MOCKED}${new Date(Date.parse(at) + playMs(body.pressed)).toISOString()}|${line}`)
            finale.setTestRun({ gameId: game.id, at, pressed: body.pressed, wrong: true, ...(line && { line }) })
          } else start(body.pressed)
          out = outIn(body.pressed, at, wrong)
        }
      }
      return c.json({ wrong, ...(busy && { busy }), ...(out && { out }), game: playerView(xmasRepo, userId) })
    }
  )

  router.post(
    '/play',
    async (c, next) => (playsFinale(xmasRepo, c.get('userId')) ? next() : c.notFound()),
    zValidator('json', actionSchema),
    (c) => {
      const userId = c.get('userId')
      const { gameId, run, step, value } = c.req.valid('json')
      catchUp(xmasRepo)
      const shown = finaleScreen(xmasRepo.finale)
      if (shown.screen === 'game' && shown.game.id === gameId) {
        const { game } = shown
        const act = FINALE_KINDS[game.kind]?.act
        const current = game.run!.status === 'running' && game.run!.startedAt === run && game.run!.step === step
        // Before the answer is looked at: not a try, and nothing is kept of it.
        if (current && game.kind === 'puzzle' && !justForFun(game) && !gettingReady(game) && repairing(xmasRepo)) return c.json({ error: REPAIRING }, 409)
        if (current && gettingReady(game)) {
          if (value === 'ready') {
            xmasRepo.finale.addAction(gameId, READY_STEP, userId, value)
            if (readiness(xmasRepo, game).every((p) => p.ready)) begin(xmasRepo, game)
          }
        } else if (current && act?.accepts(playContext(xmasRepo, game), userId, value)) {
          const kept = act.record?.(playContext(xmasRepo, game), userId, value) ?? { step, value }
          xmasRepo.finale.addAction(gameId, kept.step, userId, kept.value)
          const after = playContext(xmasRepo, game)
          if (act.solved?.(after)) solveFinaleGame(xmasRepo, game)
          else if (FINALE_KINDS[game.kind]?.rounds?.complete(after)) moveOn(xmasRepo, game)
        }
      }
      return c.json(playerView(xmasRepo, userId))
    }
  )
}
