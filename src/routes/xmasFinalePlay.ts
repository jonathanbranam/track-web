// The finale as the family and the TV have it (openspec/specs/xmas-gifts). While
// the switch is off none of this answers. Clients poll; nothing runs on a timer.
import { createHash } from 'crypto'
import type { Context, Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import type { IXmasRepository } from '../repositories/interfaces'
import type { AppEnv } from '../types'
import { FINALE_KINDS, finaleScreen } from '../utils/xmasFinaleKinds'
import { catchUp, moveOn, playContext, solveFinaleGame } from './xmasFinale'

const actionSchema = z
  .object({
    gameId: z.number().int(),
    /** The run's start time and step, as the phone was shown them: an old tap does nothing. */
    run: z.string().max(40),
    step: z.number().int().min(0),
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

/** What the TV is told, or null while the finale is off. */
export function tvFinale(xmasRepo: IXmasRepository) {
  catchUp(xmasRepo)
  const shown = finaleScreen(xmasRepo.finale)
  if (shown.screen === 'off') return null
  if (shown.screen !== 'game') return { screen: shown.screen }
  const { game } = shown
  return {
    screen: shown.screen,
    kind: game.kind,
    title: game.title,
    solved: game.run!.status === 'solved',
    data: FINALE_KINDS[game.kind]?.tv(playContext(xmasRepo, game)) ?? null,
  }
}

// A player hears of the game on the screen only, and only of a playable kind.
function playerView(xmasRepo: IXmasRepository, userId: number) {
  catchUp(xmasRepo)
  const shown = finaleScreen(xmasRepo.finale)
  const kind = shown.screen === 'game' ? FINALE_KINDS[shown.game.kind] : undefined
  if (shown.screen !== 'game' || !kind) return { screen: 'watch' as const }
  const { game } = shown
  return {
    screen: 'game' as const,
    gameId: game.id,
    run: game.run!.startedAt!,
    step: game.run!.step,
    kind: game.kind,
    title: game.title,
    solved: game.run!.status === 'solved',
    data: kind.player(playContext(xmasRepo, game), userId),
  }
}

export function addXmasFinalePlayRoutes(router: Hono<AppEnv>, xmasRepo: IXmasRepository) {
  // With the switch off, and to anyone who does not play, there is no such page.
  router.get('/play', (c) => {
    const userId = c.get('userId')
    return playsFinale(xmasRepo, userId) ? versioned(c, playerView(xmasRepo, userId)) : c.notFound()
  })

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
        if (current && act?.accepts(playContext(xmasRepo, game), userId, value)) {
          xmasRepo.finale.addAction(gameId, step, userId, value)
          const after = playContext(xmasRepo, game)
          if (act.solved?.(after)) solveFinaleGame(xmasRepo, game)
          else if (FINALE_KINDS[game.kind]?.rounds?.complete(after)) moveOn(xmasRepo, game)
        }
      }
      return c.json(playerView(xmasRepo, userId))
    }
  )
}
