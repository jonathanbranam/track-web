// Easier mode hints (openspec/specs/xmas-gifts): one ordered list of hint texts per
// daily password, Connections grid and Snowflake. Only Easier mode players get them,
// one more each time they ask; the server keeps how many each has opened.
import type { Context, Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import type { IXmasRepository, XmasHintGame } from '../repositories/interfaces'
import type { AppEnv } from '../types'
import { isReleasedSnowflake } from './xmasSnowflake'
import { standingOf } from './xmasConnections'
import { wordStandingOf } from './xmasWords'

const gameSchema = z.enum(['words', 'connections', 'snowflakes'])
const hintsSchema = z.object({ hints: z.array(z.string().trim().min(1).max(500)).max(100) })

export function addXmasHintRoutes(
  router: Hono<AppEnv>,
  xmasRepo: IXmasRepository,
  viewedPlayer: (c: Context<AppEnv>) => number | null | undefined,
  isStarted: () => boolean
) {
  const repo = xmasRepo.hints

  // Whether a puzzle exists, and (for a player) is open to them.
  const exists = (game: XmasHintGame, key: string, userId: number | null): boolean => {
    if (game === 'words') {
      const word = xmasRepo.words.getWord(key)
      return !!word && (userId === null || wordStandingOf(xmasRepo, word, userId, xmasRepo.words.listGuesses()).playable)
    }
    if (game === 'snowflakes') {
      const puzzle = xmasRepo.snowflakes.getPuzzle(key)
      return !!puzzle && (userId === null || isReleasedSnowflake(xmasRepo, puzzle))
    }
    const puzzle = xmasRepo.connections.listPuzzles().find((p) => String(p.id) === key)
    return !!puzzle && (userId === null || standingOf(xmasRepo, isStarted, puzzle, userId).playable)
  }

  // The caller as a player in Easier mode, else null.
  const easierPlayer = (c: Context<AppEnv>) => {
    const viewed = viewedPlayer(c)
    const userId = viewed === undefined ? c.get('userId') : viewed
    if (typeof userId !== 'number' || !(xmasRepo.listFamily() ?? []).some((p) => p.userId === userId)) return null
    return xmasRepo.isEasier(userId) ? { userId, viewing: viewed !== undefined } : null
  }

  const shown = (game: XmasHintGame, key: string, userId: number) => {
    const all = repo.list(game, key)
    const opened = Math.min(repo.opened(game, key, userId), all.length)
    return { easier: true, hints: all.slice(0, opened), more: opened < all.length }
  }

  const target = (c: Context<AppEnv>) => {
    const game = gameSchema.safeParse(c.req.param('game'))
    return game.success ? { game: game.data, key: c.req.param('key')! } : null
  }
  const noPuzzle = (c: Context<AppEnv>) => c.json({ error: 'No such puzzle' }, 404)

  router.get('/hints/:game/:key', (c) => {
    const who = easierPlayer(c)
    if (!who) return c.json({ easier: false })
    const t = target(c)
    if (!t || !exists(t.game, t.key, who.userId)) return noPuzzle(c)
    return c.json(shown(t.game, t.key, who.userId))
  })

  router.post('/hints/:game/:key/next', (c) => {
    const who = easierPlayer(c)
    if (!who) return c.json({ error: 'Hints are for Easier mode' }, 403)
    if (who.viewing) return c.json({ error: 'Viewing as a player: nothing is recorded' }, 403)
    const t = target(c)
    if (!t || !exists(t.game, t.key, who.userId)) return noPuzzle(c)
    repo.openNext(t.game, t.key, who.userId, repo.list(t.game, t.key).length)
    return c.json(shown(t.game, t.key, who.userId), 201)
  })

  // ── Admin ──

  router.get('/admin/hints/:game/:key', (c) => {
    const t = target(c)
    return t && exists(t.game, t.key, null) ? c.json({ hints: repo.list(t.game, t.key) }) : noPuzzle(c)
  })

  router.put(
    '/admin/hints/:game/:key',
    zValidator('json', hintsSchema, (r, c) => {
      if (!r.success) return c.json({ error: r.error.issues[0].message }, 422)
    }),
    (c) => {
      const t = target(c)
      if (!t || !exists(t.game, t.key, null)) return noPuzzle(c)
      repo.set(t.game, t.key, c.req.valid('json').hints)
      return c.json({ hints: repo.list(t.game, t.key) })
    }
  )
}
