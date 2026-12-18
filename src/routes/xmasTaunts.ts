// Rudy's taunts (openspec/specs/xmas-gifts). Mounted on the xmas router, whose
// admin middleware covers these routes. Players get the lines inside each puzzle.
import type { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import type { IXmasRepository } from '../repositories/interfaces'
import type { AppEnv } from '../types'
import { xmasTauntsSchema } from '../utils/xmasTaunts'

export function addXmasTauntRoutes(router: Hono<AppEnv>, xmasRepo: IXmasRepository) {
  router.get('/admin/taunts', (c) => c.json(xmasRepo.getTaunts()))

  router.put(
    '/admin/taunts',
    zValidator('json', xmasTauntsSchema, (result, c) => {
      if (result.success) return
      const { path, message } = result.error.issues[0]
      return c.json({ error: path.length ? `${path.join('.')}: ${message}` : message }, 422)
    }),
    (c) => {
      xmasRepo.saveTaunts(c.req.valid('json'))
      return c.json(xmasRepo.getTaunts())
    }
  )
}
