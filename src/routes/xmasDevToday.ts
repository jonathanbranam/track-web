// Development only: a fake "today" (and time of day) for the whole xmas site, to
// preview what players see on other days (openspec/specs/xmas-gifts). Mounted on the xmas
// router, whose admin middleware covers these routes.
import type { Hono, MiddlewareHandler } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import type { IXmasRepository } from '../repositories/interfaces'
import type { AppEnv } from '../types'
import { env } from '../env'
import { xmasInstant } from '../utils/xmasDay'

const isDate = (date: string) => {
  const at = Date.parse(`${date}T00:00:00Z`)
  return !Number.isNaN(at) && new Date(at).toISOString().slice(0, 10) === date
}

const todaySchema = z
  .object({
    date: z.string().regex(/^20\d{2}-\d{2}-\d{2}$/).refine(isDate).nullable(),
    time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/).nullable().optional(),
  })
  .strict()
  .refine((body) => body.date !== null || !body.time)

// First, so that outside development the route looks absent.
const devOnly: MiddlewareHandler<AppEnv> = async (c, next) => {
  if (!env.isDev) return c.json({ error: 'Not found' }, 404)
  await next()
}

export function addXmasDevTodayRoutes(router: Hono<AppEnv>, xmasRepo: IXmasRepository) {
  const path = '/admin/dev/today'
  // What was set, not where the running clock has got to.
  const saved = () => {
    const fake = xmasRepo.devToday.get()
    return { date: fake?.date ?? null, time: fake?.time ?? null }
  }

  router.get(path, devOnly, (c) => c.json(saved()))

  router.put(
    path,
    devOnly,
    zValidator('json', todaySchema, (result, c) => {
      if (!result.success) {
        return c.json({ error: 'date must be YYYY-MM-DD, or null for the real date; time HH:mm, only with a date' }, 422)
      }
    }),
    (c) => {
      const { date, time = null } = c.req.valid('json')
      const offsetMs = date && time ? xmasInstant(date, time).getTime() - Date.now() : null
      xmasRepo.devToday.save(date === null ? null : { date, time, offsetMs })
      return c.json(saved())
    }
  )

  router.delete(path, devOnly, (c) => {
    xmasRepo.devToday.save(null)
    return c.json(saved())
  })
}
