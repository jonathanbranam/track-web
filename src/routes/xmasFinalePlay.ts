// The finale as the family and the TV have it (openspec/specs/xmas-gifts). While
// the switch is off none of this answers. Clients poll; nothing runs on a timer.
import { createHash } from 'crypto'
import type { Context, Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import type { IXmasRepository, XmasFinaleGame } from '../repositories/interfaces'
import type { AppEnv } from '../types'
import { FINALE_KINDS, READY_STEP, finaleScreen, gettingReady } from '../utils/xmasFinaleKinds'
import { shownPicture } from '../utils/xmasPictures'
import { closingMessage, finaleSystems } from '../utils/xmasSystems'
import { restoreBand, restoreLines, solvedSteps } from '../utils/xmasRestore'
import { begin, catchUp, deadline, moveOn, playContext, readiness, restoreProgress, solveFinaleGame } from './xmasFinale'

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
  const systems = finaleSystems(games, (game) => playContext(xmasRepo, game), onScreen)
  const closing = percent === 100 ? closingMessage(games) : null
  return { ...(systems.length && { systems }), ...(closing && { closing }) }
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

// All that the TV is told of a game getting ready: how many questions it has, for
// the kinds that ask them, and who is ready.
function tvReady(xmasRepo: IXmasRepository, game: XmasFinaleGame) {
  return {
    questions: FINALE_KINDS[game.kind]?.rounds?.status(playContext(xmasRepo, game)).total ?? null,
    players: readiness(xmasRepo, game).map(({ name, ready }) => ({ name, ready })),
  }
}

/** What the TV is told, or null while the finale is off. */
export function tvFinale(xmasRepo: IXmasRepository) {
  catchUp(xmasRepo)
  const shown = finaleScreen(xmasRepo.finale)
  if (shown.screen === 'off') return null
  // A picture is all the screen has: nothing to cover it or take its room.
  const picture = shownPicture(xmasRepo.finale, (game) => playContext(xmasRepo, game))
  if (picture) return { screen: 'picture' as const, picture }
  if (shown.screen === 'board') return { screen: shown.screen }
  if (shown.screen !== 'game') return { screen: shown.screen, restore: tvRestore(xmasRepo) }
  const { game } = shown
  const solved = game.run!.status === 'solved'
  const over = game.run!.status === 'ended-early'
  const ready = !over && gettingReady(game) ? tvReady(xmasRepo, game) : null
  // A puzzle step's own cards show what its systems gave.
  const restore = tvRestore(xmasRepo, !over && !ready && game.kind === 'puzzle' ? game.id : undefined)
  return {
    screen: shown.screen,
    kind: game.kind,
    title: game.title,
    solved,
    over,
    data: over ? overData(xmasRepo, game) : ready ? null : (FINALE_KINDS[game.kind]?.tv(playContext(xmasRepo, game)) ?? null),
    ...(ready && { ready }),
    restore,
    /** This solved step is the one that restored the system. */
    ending: solved && game.restoreSystem && restore.percent === 100,
  }
}

// A player hears of the game on the screen only, and only of a playable kind.
function playerView(xmasRepo: IXmasRepository, userId: number) {
  catchUp(xmasRepo)
  const shown = finaleScreen(xmasRepo.finale)
  const kind = shown.screen === 'game' ? FINALE_KINDS[shown.game.kind] : undefined
  const percent = restoreProgress(xmasRepo)
  const restore = { percent, band: restoreBand(Math.min(percent, 99)), ...systemsNow(xmasRepo, percent) }
  if (shown.screen !== 'game' || !kind) return { screen: 'watch' as const, restore }
  const { game } = shown
  const over = game.run!.status === 'ended-early'
  const ready = !over && gettingReady(game) ? { me: readiness(xmasRepo, game).some((p) => p.userId === userId && p.ready) } : null
  return {
    restore,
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
      if (!counted) return c.json({ counted: false as const })
      // A present is registered as on any scan of it.
      xmasRepo.recordScan(publicId, userId)
      return c.json({ counted: true as const, ...counted })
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
