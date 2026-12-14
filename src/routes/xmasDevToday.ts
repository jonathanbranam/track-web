// Development only: a fake "today" for the whole xmas site, to preview what
// players see on other days (openspec/specs/xmas-gifts). Mounted on the xmas
// router, whose admin middleware covers these routes.
import type { Hono, MiddlewareHandler } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import type { IXmasRepository } from '../repositories/interfaces'
import type { AppEnv } from '../types'
import { env } from '../env'

const isDate = (date: string) => {
  const at = Date.parse(`${date}T00:00:00Z`)
  return !Number.isNaN(at) && new Date(at).toISOString().slice(0, 10) === date
}

const todaySchema = z.object({ date: z.string().regex(/^20\d{2}-\d{2}-\d{2}$/).refine(isDate).nullable() }).strict()

// First, so that outside development the route looks absent.
const devOnly: MiddlewareHandler<AppEnv> = async (c, next) => {
  if (!env.isDev) return c.json({ error: 'Not found' }, 404)
  await next()
}

export function addXmasDevTodayRoutes(router: Hono<AppEnv>, xmasRepo: IXmasRepository) {
  const path = '/admin/dev/today'

  router.get(path, devOnly, (c) => c.json({ date: xmasRepo.devToday.get() }))

  router.put(
    path,
    devOnly,
    zValidator('json', todaySchema, (result, c) => {
      if (!result.success) return c.json({ error: 'date must be YYYY-MM-DD, or null for the real date' }, 422)
    }),
    (c) => {
      xmasRepo.devToday.save(c.req.valid('json').date)
      return c.json({ date: xmasRepo.devToday.get() })
    }
  )

  router.delete(path, devOnly, (c) => {
    xmasRepo.devToday.save(null)
    return c.json({ date: null })
  })
}
