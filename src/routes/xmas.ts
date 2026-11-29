import { Hono, type Context } from 'hono'
import { getCookie } from 'hono/cookie'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import type { ISessionRepository, IXmasRepository, XmasGift } from '../repositories/interfaces'
import { createRequireAdminMiddleware } from '../middleware/auth'
import type { AppEnv } from '../types'
import { hashSessionToken, SESSION_COOKIE } from '../utils/session'

// Always the production host: these URLs are written onto physical tags.
const TAG_URL_BASE = 'https://xmas.branam.us/g/'
const tagUrl = (publicId: string) => `${TAG_URL_BASE}${publicId}`
const NOT_IN_USE = "This tag isn't in use"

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
  sessionRepo: ISessionRepository
) {
  const router = new Hono<AppEnv>()

  // `?viewAs=<userId>` lets the admin see a player's pages. Only user 1 with a
  // session cookie gets it; from anyone else it is ignored. Returns undefined when
  // not viewing as, null when the admin asked for someone who is not a player.
  const viewedPlayer = (c: Context<AppEnv>): number | null | undefined => {
    const viewAs = c.req.query('viewAs')
    if (viewAs === undefined || c.get('userId') !== 1 || c.req.header('Authorization')) return undefined
    const token = getCookie(c, SESSION_COOKIE)
    if (!token || sessionRepo.findByHash(hashSessionToken(token))?.userId !== 1) return undefined
    return xmasRepo.listFamily()?.find((p) => String(p.userId) === viewAs)?.userId ?? null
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
      if (xmasRepo.getTag(publicId)?.retired) return c.json({ error: NOT_IN_USE }, 410)
      if (!xmasRepo.getGiftByPublicId(publicId)) return c.json({ error: 'No such gift' }, 404)
      return c.json({ recorded: false })
    }
    if (xmasRepo.getTag(publicId)?.retired) return c.json({ error: NOT_IN_USE }, 410)
    const gift = xmasRepo.recordScan(publicId, c.get('userId'))
    if (!gift) return c.json({ error: 'No such gift' }, 404)
    return c.json({ gift }, 201)
  })

  // ── Admin routes (user 1, session cookie) ──

  router.use('/admin/*', createRequireAdminMiddleware(sessionRepo))

  router.get('/admin/players', (c) => {
    const family = xmasRepo.listFamily()
    return c.json({ groupFound: family !== null, players: family ?? [] })
  })

  router.get('/admin/tags', (c) =>
    c.json({ tags: xmasRepo.listTags().map((t) => ({ ...t, url: tagUrl(t.publicId) })) })
  )

  router.post('/admin/tags', validate(createTagsSchema), (c) => {
    const created = xmasRepo.createTags(c.req.valid('json').count)
    return c.json({ tags: created.map((publicId) => ({ publicId, assigned: false, retired: false, url: tagUrl(publicId) })) }, 201)
  })

  // What did the admin just scan? A blank tag has a null gift. Not a player scan.
  router.get('/admin/tags/:publicId', (c) => {
    const tag = xmasRepo.getTag(c.req.param('publicId'))
    if (!tag) return c.json({ error: 'No such tag' }, 404)
    const gift = xmasRepo.getGiftByPublicId(tag.publicId)
    return c.json({ publicId: tag.publicId, retired: tag.retired, gift: gift && adminGift(gift) })
  })

  router.post('/admin/tags/delete-blank', (c) => c.json({ deleted: xmasRepo.deleteBlankTags() }))

  // Deletes any tag, with its gift and the gift's scans.
  router.delete('/admin/tags/:publicId', (c) =>
    xmasRepo.deleteTag(c.req.param('publicId'))
      ? c.json({ deleted: true })
      : c.json({ error: 'No such tag' }, 404)
  )

  const setRetired = (c: Context<AppEnv>, retired: boolean) => {
    const result = xmasRepo.setRetired(c.req.param('publicId')!, retired)
    if (result.ok) return c.json({ retired })
    return result.error === 'unknown-tag'
      ? c.json({ error: 'No such tag' }, 404)
      : c.json({ error: 'Tag has a gift' }, 409)
  }
  router.post('/admin/tags/:publicId/retire', (c) => setRetired(c, true))
  router.post('/admin/tags/:publicId/unretire', (c) => setRetired(c, false))

  router.get('/admin/gifts', (c) => c.json({ gifts: xmasRepo.listGifts().map(adminGift) }))

  router.get('/admin/papers', (c) => c.json({ papers: xmasRepo.listPapers() }))

  router.post('/admin/gifts', validate(createGiftSchema), (c) => {
    const { publicId, recipient, note, paper } = c.req.valid('json')
    const result = xmasRepo.createGift(publicId, recipient ?? null, note || null, paper || null)
    if (!result.ok) {
      return result.error === 'unknown-tag'
        ? c.json({ error: 'No such tag' }, 404)
        : c.json({ error: result.error === 'tag-retired' ? NOT_IN_USE : 'Tag already assigned' }, 409)
    }
    return c.json({ gift: adminGift(result.gift) }, 201)
  })

  router.get('/admin/gifts/box/:boxId', (c) => {
    const gift = xmasRepo.getGiftByBoxId(c.req.param('boxId'))
    if (!gift) return c.json({ error: 'No such gift' }, 404)
    return c.json({ gift: adminGift(gift) })
  })

  const setGiftRetired = (c: Context<AppEnv>, retired: boolean) => {
    const id = Number(c.req.param('id'))
    if (!Number.isInteger(id)) return c.json({ error: 'Invalid gift ID' }, 422)
    const gift = xmasRepo.setGiftRetired(id, retired)
    if (!gift) return c.json({ error: 'No such gift' }, 404)
    return c.json({ gift: adminGift(gift) })
  }
  router.post('/admin/gifts/:id/retire', (c) => setGiftRetired(c, true))
  router.post('/admin/gifts/:id/unretire', (c) => setGiftRetired(c, false))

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
