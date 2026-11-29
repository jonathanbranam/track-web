import { Hono, type Context } from 'hono'
import { getCookie } from 'hono/cookie'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import type { ISessionRepository, IUserRepository, IXmasRepository, XmasGift } from '../repositories/interfaces'
import { createRequireAdminMiddleware } from '../middleware/auth'
import type { AppEnv } from '../types'
import { hashSessionToken, SESSION_COOKIE } from '../utils/session'
import { xmasPlayers } from '../utils/xmasPlayers'

// Always the production host: these URLs are written onto physical tags.
const TAG_URL_BASE = 'https://xmas.branam.us/g/'
const tagUrl = (publicId: string) => `${TAG_URL_BASE}${publicId}`

const recipientSchema = z.string().trim().min(1).max(50).nullable().optional()
const noteSchema = z.string().trim().max(200).nullable().optional()
const paperSchema = z.string().trim().max(100).nullable().optional()

const createTagsSchema = z.object({ count: z.number().int().min(1).max(200).default(80) })
const createGiftSchema = z.object({
  publicId: z.string().trim().min(1).max(20),
  recipient: recipientSchema,
  note: noteSchema,
  paper: paperSchema,
})
const updateGiftSchema = z.object({ recipient: recipientSchema, note: noteSchema, paper: paperSchema })
const scanSchema = z.object({ publicId: z.string().trim().min(1).max(20) })

// Box IDs are shown in capitals, to be copied by hand.
const adminGift = (gift: XmasGift) => ({ ...gift, boxId: gift.boxId.toUpperCase(), url: tagUrl(gift.publicId) })

const validate = <T extends z.ZodTypeAny>(schema: T) =>
  zValidator('json', schema, (result, c) => {
    if (!result.success) return c.json({ error: result.error.flatten() }, 422)
  })

export function createXmasRouter(
  xmasRepo: IXmasRepository,
  sessionRepo: ISessionRepository,
  userRepo: IUserRepository
) {
  const router = new Hono<AppEnv>()

  const players = () => xmasPlayers(userRepo.listAll())

  // `?viewAs=<userId>` lets the admin see a player's pages. Only user 1 with a
  // session cookie gets it; from anyone else it is ignored. Returns undefined when
  // not viewing as, null when the admin asked for someone who is not a player.
  const viewedPlayer = (c: Context<AppEnv>): number | null | undefined => {
    const viewAs = c.req.query('viewAs')
    if (viewAs === undefined || c.get('userId') !== 1 || c.req.header('Authorization')) return undefined
    const token = getCookie(c, SESSION_COOKIE)
    if (!token || sessionRepo.findByHash(hashSessionToken(token))?.userId !== 1) return undefined
    return players().find((p) => String(p.userId) === viewAs)?.userId ?? null
  }

  // ── Player routes: responses never carry recipient, note, paper or box ID ──

  router.get('/scans', (c) => {
    const viewed = viewedPlayer(c)
    if (viewed === null) return c.json({ error: 'No such player' }, 404)
    return c.json({ gifts: xmasRepo.listScanned(viewed ?? c.get('userId')) })
  })

  router.post('/scans', validate(scanSchema), (c) => {
    const { publicId } = c.req.valid('json')
    const viewed = viewedPlayer(c)
    // Viewing as a player answers like a scan but records nothing.
    if (viewed !== undefined) {
      if (viewed === null) return c.json({ error: 'No such player' }, 400)
      if (!xmasRepo.getGiftByPublicId(publicId)) return c.json({ error: 'No such gift' }, 404)
      return c.json({ recorded: false })
    }
    const gift = xmasRepo.recordScan(publicId, c.get('userId'))
    if (!gift) return c.json({ error: 'No such gift' }, 404)
    return c.json({ gift }, 201)
  })

  // ── Admin routes (user 1, session cookie) ──

  router.use('/admin/*', createRequireAdminMiddleware(sessionRepo))

  router.get('/admin/players', (c) => c.json({ players: players() }))

  router.get('/admin/tags', (c) =>
    c.json({ tags: xmasRepo.listTags().map((t) => ({ ...t, url: tagUrl(t.publicId) })) })
  )

  router.post('/admin/tags', validate(createTagsSchema), (c) => {
    const created = xmasRepo.createTags(c.req.valid('json').count)
    return c.json({ tags: created.map((publicId) => ({ publicId, assigned: false, url: tagUrl(publicId) })) }, 201)
  })

  // What did the admin just scan? A blank tag has a null gift. Not a player scan.
  router.get('/admin/tags/:publicId', (c) => {
    const publicId = c.req.param('publicId').toLowerCase()
    if (!xmasRepo.hasTag(publicId)) return c.json({ error: 'No such tag' }, 404)
    const gift = xmasRepo.getGiftByPublicId(publicId)
    return c.json({ publicId, gift: gift && adminGift(gift) })
  })

  router.get('/admin/gifts', (c) => c.json({ gifts: xmasRepo.listGifts().map(adminGift) }))

  router.get('/admin/papers', (c) => c.json({ papers: xmasRepo.listPapers() }))

  router.post('/admin/gifts', validate(createGiftSchema), (c) => {
    const { publicId, recipient, note, paper } = c.req.valid('json')
    const result = xmasRepo.createGift(publicId, recipient ?? null, note || null, paper || null)
    if (!result.ok) {
      return result.error === 'unknown-tag'
        ? c.json({ error: 'No such tag' }, 404)
        : c.json({ error: 'Tag already assigned' }, 409)
    }
    return c.json({ gift: adminGift(result.gift) }, 201)
  })

  router.get('/admin/gifts/box/:boxId', (c) => {
    const gift = xmasRepo.getGiftByBoxId(c.req.param('boxId'))
    if (!gift) return c.json({ error: 'No such gift' }, 404)
    return c.json({ gift: adminGift(gift) })
  })

  router.patch('/admin/gifts/:id', validate(updateGiftSchema), (c) => {
    const id = Number(c.req.param('id'))
    if (!Number.isInteger(id)) return c.json({ error: 'Invalid gift ID' }, 422)
    const { recipient, note, paper } = c.req.valid('json')
    const gift = xmasRepo.updateGift(id, {
      recipient,
      note: note === '' ? null : note,
      paper: paper === '' ? null : paper,
    })
    if (!gift) return c.json({ error: 'No such gift' }, 404)
    return c.json({ gift: adminGift(gift) })
  })

  return router
}
