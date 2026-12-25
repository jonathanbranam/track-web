// The phones' side of opening a set together (openspec/specs/xmas-gifts,
// "Opening together"). The Terminal's side is the `together` of its board.
import type { Context, Hono } from 'hono'
import type { IXmasRepository } from '../repositories/interfaces'
import type { AppEnv } from '../types'
import { openTogether } from '../utils/xmasOpenTogether'

type Viewer = { refused: Response } | { refused?: undefined; userId: number; viewingAs: boolean }

export function addXmasOpenTogetherRoutes(router: Hono<AppEnv>, xmasRepo: IXmasRepository, viewer: (c: Context<AppEnv>) => Viewer) {
  const together = openTogether(xmasRepo)

  // A change of phase or the finale turned on ends it there and then, asked about or not.
  router.use('*', async (c, next) => {
    await next()
    if (c.req.method !== 'GET') together.current()
  })

  const view = (userId: number) => {
    const event = together.current()
    if (!event) return { event: null }
    const { people, ...rest } = event
    const key = together.keyFor(userId)
    return {
      event: {
        ...rest,
        people: people.map((p) => ({ ...p, mine: p.ready !== null && p.name?.toLowerCase() === key })),
        me: together.me(userId),
      },
    }
  }

  router.get('/presents/together', (c) => {
    const who = viewer(c)
    return who.refused ?? c.json(view(who.userId))
  })

  /** Who is pressing; View As sees it all and changes nothing. */
  const presser = (c: Context<AppEnv>): Viewer => {
    const who = viewer(c)
    return !who.refused && who.viewingAs ? { refused: c.json({ error: 'Viewing as a player: nothing was changed' }, 403) } : who
  }

  router.post('/presents/box/:boxId/together', (c) => {
    const who = presser(c)
    if (who.refused) return who.refused
    const gift = together.allowed() ? xmasRepo.getGiftByBoxId(c.req.param('boxId')) : null
    if (!gift || gift.retired) return c.json({ error: 'No such present' }, 404)
    const error = together.begin(gift, who.userId)
    return error ? c.json({ error }, 409) : c.json(view(who.userId))
  })

  // By the event's ID, so that a page left open can't press for a later one.
  router.post('/presents/together/:id/:press{ready|start|cancel}', (c) => {
    const who = presser(c)
    if (who.refused) return who.refused
    const event = together.current()
    if (!event || String(event.id) !== c.req.param('id')) return c.json({ error: 'That opening together has ended' }, 409)
    if (event.stage === 'open') return c.json({ error: 'It is already open' }, 409)
    const me = together.me(who.userId)
    const press = c.req.param('press')
    const may = press === 'ready' ? me.ready !== null : press === 'start' ? me.canStart || event.stage === 'countdown' : me.canCancel
    if (!may) return c.json({ error: 'You have no present in this set' }, 403)
    if (press === 'ready') together.ready(who.userId)
    else if (press === 'start') together.start()
    else together.cancel()
    return c.json(view(who.userId))
  })
}
