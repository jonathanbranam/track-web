import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import type { ISessionRepository, IXmasRepository, XmasGift } from '../repositories/interfaces'
import { createRequireAdminMiddleware } from '../middleware/auth'
import type { AppEnv } from '../types'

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

export function createXmasRouter(xmasRepo: IXmasRepository, sessionRepo: ISessionRepository) {
  const router = new Hono<AppEnv>()

  // ── Player routes: responses never carry recipient, note, paper or box ID ──

  router.get('/scans', (c) => c.json({ gifts: xmasRepo.listScanned(c.get('userId')) }))

  router.post('/scans', validate(scanSchema), (c) => {
    const gift = xmasRepo.recordScan(c.req.valid('json').publicId, c.get('userId'))
    if (!gift) return c.json({ error: 'No such gift' }, 404)
    return c.json({ gift }, 201)
  })

  // ── Admin routes (user 1, session cookie) ──

  router.use('/admin/*', createRequireAdminMiddleware(sessionRepo))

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
