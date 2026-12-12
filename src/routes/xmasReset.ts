// Development only: clear players' history so puzzles can be replayed
// (openspec/specs/xmas-gifts). Mounted on the xmas router, whose admin
// middleware covers the route here.
import type { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import { XMAS_RESET_KINDS, type IXmasRepository, type XmasReset } from '../repositories/interfaces'
import { resetKindTakes } from '../repositories/sqlite/xmasReset'
import type { AppEnv } from '../types'
import { env } from '../env'

// Strict throughout: a misspelled "item" must not widen the reset to everything.
const resetSchema = z
  .object({
    who: z.union([z.number().int(), z.literal('family')]),
    what: z.union([z.literal('all'), z.array(z.enum(XMAS_RESET_KINDS)).min(1)]),
    item: z
      .union([
        z.object({ gift: z.string().trim().min(1).max(10) }).strict(),
        z.object({ word: z.string().trim().min(1).max(10) }).strict(),
        z.object({ grid: z.number().int() }).strict(),
        z.object({ clue: z.number().int() }).strict(),
      ])
      .optional(),
  })
  .strict()

export function addXmasResetRoutes(router: Hono<AppEnv>, xmasRepo: IXmasRepository) {
  // The item's row; null when there is no such thing.
  const findItem = (item: NonNullable<z.infer<typeof resetSchema>['item']>): XmasReset['item'] => {
    if ('gift' in item) {
      const gift = xmasRepo.getGiftByBoxId(item.gift)
      return gift && { type: 'gift', id: gift.id }
    }
    if ('word' in item) {
      const word = xmasRepo.words.getWord(item.word)
      return word && { type: 'word', id: word.id }
    }
    if ('grid' in item) return xmasRepo.connections.getPuzzle(item.grid) && { type: 'grid', id: item.grid }
    return xmasRepo.game.getClue(item.clue) && { type: 'clue', id: item.clue }
  }

  router.post(
    '/admin/dev/reset',
    // Before validation, so that outside development the route looks absent.
    async (c, next) => {
      if (!env.isDev) return c.json({ error: 'Not found' }, 404)
      await next()
    },
    zValidator('json', resetSchema, (result, c) => {
      if (!result.success) return c.json({ error: result.error.flatten() }, 422)
    }),
    (c) => {
      const { who, what, item } = c.req.valid('json')
      // The admin scans and plays too, so user 1 can be reset like a family member.
      if (who !== 'family' && who !== 1 && !xmasRepo.listFamily()?.some((p) => p.userId === who)) {
        return c.json({ error: 'No such player' }, 404)
      }
      const found = item ? findItem(item) : null
      if (item && !found) return c.json({ error: 'No such item' }, 404)
      let kinds = what === 'all' ? [...XMAS_RESET_KINDS] : [...new Set(what)]
      if (found) {
        const wrong = kinds.filter((k) => !resetKindTakes(k, found.type))
        if (what !== 'all' && wrong.length) {
          return c.json({ error: `A ${found.type} has no ${wrong.join(' or ')} to reset` }, 422)
        }
        kinds = kinds.filter((k) => !wrong.includes(k))
      }
      return c.json({ removed: xmasRepo.resetHistory({ userId: who === 'family' ? null : who, kinds, item: found }) })
    }
  )
}
