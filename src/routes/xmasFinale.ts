// The finale's admin API: its switch, the list of games and the Remote's actions
// (openspec/specs/xmas-gifts). All under /admin, so the xmas router's admin
// middleware covers it. Players and the TV are told nothing of any of this.
import type { Context, Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import { XMAS_GAME_KINDS, type IXmasRepository, type XmasFinaleGame, type XmasFinaleStatus } from '../repositories/interfaces'
import type { AppEnv } from '../types'
import { FINALE_KINDS, finaleScreen } from '../utils/xmasFinaleKinds'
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
}
const createSchema = z
  .object({
    kind: z.enum(XMAS_GAME_KINDS),
    title: fields.title,
    text: fields.text.default(''),
    settings: fields.settings.default({}),
    restoreSystem: fields.restoreSystem.default(false),
  })
  .strict()
const updateSchema = z.object({ kind: z.enum(XMAS_GAME_KINDS), ...fields }).partial().strict()
const orderSchema = z.object({ ids: z.array(z.number().int()) }).strict()
const switchSchema = z.object({ on: z.boolean() }).strict()
const advanceSchema = z.object({ step: z.number().int().min(0) }).strict()

const statusOf = ({ run }: XmasFinaleGame): XmasFinaleStatus => run?.status ?? 'not-played'

/**
 * The family solved it, or the human pressed Finish: the only thing that turns on
 * the restore switch. Skipping and ending early never do.
 */
export function solveFinaleGame(xmasRepo: IXmasRepository, game: XmasFinaleGame) {
  if (game.restoreSystem) xmasRepo.saveSystemSettings({ ...xmasRepo.getSystemSettings(), restored: true })
  xmasRepo.finale.endRun(game.id, 'solved')
}

export function addXmasFinaleRoutes(router: Hono<AppEnv>, xmasRepo: IXmasRepository) {
  const { finale } = xmasRepo
  const family = () => xmasRepo.listFamily() ?? []

  // The first game in the list not yet played or skipped.
  const upNext = () => finale.listGames().find((g) => !g.run)
  const play = (game: XmasFinaleGame) => {
    finale.startRun(game.id)
    finale.setCurrent(game.id)
  }

  // The Remote's view, and the answer to each of its actions.
  const remote = () => ({
    on: finale.isOn(),
    currentGameId: finale.currentGameId(),
    nextGameId: upNext()?.id ?? null,
    // What the TV shows.
    screen: finaleScreen(finale).screen,
    games: finale.listGames().map((game) => ({
      id: game.id,
      kind: game.kind,
      title: game.title,
      text: game.text,
      playable: game.kind in FINALE_KINDS,
      restoreSystem: game.restoreSystem,
      status: statusOf(game),
      step: game.run?.step ?? null,
    })),
  })

  const adminGame = (game: XmasFinaleGame) => ({
    ...game,
    status: statusOf(game),
    ...(game.kind === 'how-well' && { subjects: subjectCounts(game.settings, family()) }),
  })

  const found = (c: Context<AppEnv>) => finale.getGame(Number(c.req.param('id')))
  const noGame = (c: Context<AppEnv>) => c.json({ error: 'No such game' }, 404)

  router.get('/admin/finale', (c) => c.json(remote()))

  // Turning it on starts nothing; turning it off shows the board and keeps progress.
  router.put('/admin/finale', validate(switchSchema), (c) => {
    finale.setOn(c.req.valid('json').on)
    return c.json(remote())
  })

  router.post('/admin/finale/board', (c) => {
    finale.showBoard()
    return c.json(remote())
  })

  router.post('/admin/finale/reset', (c) => {
    finale.clearRuns()
    return c.json(remote())
  })

  router.get('/admin/finale/games', (c) => c.json({ games: finale.listGames().map(adminGame) }))

  router.post('/admin/finale/games', validate(createSchema), (c) => {
    const { kind, settings, ...rest } = c.req.valid('json')
    const parsed = parseGameSettings(kind, settings, family())
    if (!parsed.ok) return c.json({ error: parsed.error }, 422)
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
      const parsed = parseGameSettings(game.kind, settings, family())
      if (!parsed.ok) return c.json({ error: parsed.error }, 422)
      // The same settings sent back are no change.
      if (statusOf(game) === 'running' && JSON.stringify(parsed.settings) !== JSON.stringify(game.settings)) {
        return c.json({ error: "This game is running: finish it or start everything over before changing its settings" }, 409)
      }
      next = parsed.settings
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

  // ── The Remote's actions. Each is harmless when sent twice. ──

  const whenOn = (c: Context<AppEnv>, act: () => string | void) => {
    if (!finale.isOn()) return c.json({ error: 'The finale is not on' }, 409)
    const error = act()
    return error ? c.json({ error }, 409) : c.json(remote())
  }
  const action = (c: Context<AppEnv>, act: (game: XmasFinaleGame, status: XmasFinaleStatus) => string | void) => {
    const game = found(c)
    return game ? whenOn(c, () => act(game, statusOf(game))) : noGame(c)
  }
  const isCurrent = (game: XmasFinaleGame) => finale.currentGameId() === game.id
  const over = (status: XmasFinaleStatus) => status === 'solved' || status === 'ended-early'
  const OVER = 'This game is over: use start over'
  const NOT_STARTED = 'This game has not been started'

  // Nothing happens while the game on the screen is running.
  router.post('/admin/finale/next', (c) =>
    whenOn(c, () => {
      const current = finale.listGames().find(isCurrent)
      if (current && statusOf(current) === 'running') return
      const game = upNext()
      if (game) play(game)
    })
  )

  // Play this one now, whatever the order. Also goes back to a game left part way,
  // at the step it had reached.
  router.post('/admin/finale/games/:id/start', (c) =>
    action(c, (game, status) => {
      if (over(status)) return OVER
      if (status === 'running') finale.setCurrent(game.id)
      else play(game)
    })
  )

  router.post('/admin/finale/games/:id/restart', (c) => action(c, play))

  // `step` is the one the Remote was showing, so a repeat or an old tap does nothing.
  router.post('/admin/finale/games/:id/advance', validate(advanceSchema), (c) =>
    action(c, (game, status) => {
      if (status !== 'running' || !isCurrent(game)) return 'This game is not the one running'
      if (game.run!.step === c.req.valid('json').step) finale.advanceRun(game.id)
    })
  )

  router.post('/admin/finale/games/:id/finish', (c) =>
    action(c, (game, status) => {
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
      const next = upNext()
      if (next) play(next)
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
