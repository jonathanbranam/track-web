import { describe, it, expect, beforeAll } from 'vitest'
import { createHash } from 'crypto'
import { Hono } from 'hono'
import { setupTestDb, createTestSession } from '../test-utils/db'
import { SqliteXmasRepository } from '../repositories/sqlite/xmas.repository'
import { SqliteApiTokenRepository } from '../repositories/sqlite/apiToken.repository'
import { createXmasRouter } from './xmas'
import { createAuthMiddleware } from '../middleware/auth'
import { tooSimilar } from '../utils/xmasIds'
import type { AppEnv } from '../types'

describe('box IDs the admin chose', () => {
  const { db, userRepo, sessionRepo } = setupTestDb()
  const repo = new SqliteXmasRepository(db)
  let app: Hono<AppEnv>
  let admin: Record<string, string>
  let sam: Record<string, string>
  let samId: number
  const token = { Authorization: 'Bearer tok-admin' }

  const send = async (who: Record<string, string>, method: string, path: string, body?: unknown) => {
    const res = await app.request(path, {
      method,
      headers: { 'Content-Type': 'application/json', ...who },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
    return { status: res.status, body: (await res.json()) as any }
  }
  const create = (body: object, who = admin) => send(who, 'POST', '/admin/gifts', body)
  const patch = (id: number, body: object, who = admin) => send(who, 'PATCH', `/admin/gifts/${id}`, body)
  const make = async (boxId: string) => {
    const res = await create({ boxId, allowSimilar: true })
    expect(res.status).toBe(201)
    return res.body.gift as { id: number; boxId: string }
  }
  const boxes = () => repo.listGifts().map((g) => g.boxId).sort()

  beforeAll(() => {
    const owner = userRepo.upsert('owner@example.com', 'x')
    samId = userRepo.createUser('sam@example.com', 'x', 'Sam').id
    admin = { Cookie: `sid=${createTestSession(sessionRepo, owner.id)}` }
    sam = { Cookie: `sid=${createTestSession(sessionRepo, samId)}` }
    const tokenRepo = new SqliteApiTokenRepository(db)
    tokenRepo.create({
      userId: owner.id,
      tokenHash: createHash('sha256').update('tok-admin').digest('hex'),
      label: 'a',
      expiresAt: new Date(Date.now() + 60_000).toISOString(),
    })
    app = new Hono<AppEnv>()
    app.use('*', createAuthMiddleware(tokenRepo, sessionRepo))
    app.route('/', createXmasRouter(repo, sessionRepo, tokenRepo))
  })

  it('pairs look-alikes only as listed', () => {
    for (const [a, b] of [['STAR', 'STAB'], ['star', 'STA8'], ['ABCE', 'ABGF']]) expect(tooSimilar(a, b)).toBe(true)
    for (const [a, b] of [['STAX', 'STAA'], ['STAR', 'STXB'], ['EEEE', 'CEEE'], ['STAR', 'STA']]) expect(tooSimilar(a, b)).toBe(false)
  })

  it('sets a chosen ID, trimmed and in any case, and a random one for a blank', async () => {
    const made = await create({ boxId: '  CaNe ' })
    expect([made.status, made.body.gift.boxId]).toEqual([201, 'CANE'])
    expect(repo.getGiftByBoxId('cane')?.boxId).toBe('cane')
    for (const boxId of [undefined, null, '  ']) {
      const res = await create({ boxId })
      expect(res.status).toBe(201)
      expect(res.body.gift.boxId).toMatch(/^[ABCDEFGHJKMNPRSTVWXYZ348]{4}$/)
    }
    const changed = await patch(made.body.gift.id, { boxId: ' TrEe ' })
    expect([changed.status, changed.body.gift.boxId]).toEqual([200, 'TREE'])
  })

  it('refuses characters and lengths that are not a box ID’s, changing nothing', async () => {
    const gift = await make('HEMP')
    const before = boxes()
    for (const [boxId, says] of [
      ['STOP', '"O"'], ['ab-c', '"-"'], ['a1cd', '"1"'], ['abc', 'not 3'], ['abcde', 'not 5'],
    ]) {
      for (const res of [await create({ boxId }), await patch(gift.id, { boxId })]) {
        expect(res.status).toBe(422)
        expect(res.body.error).toContain(says)
        expect(res.body.error).toContain('ABCDEFGHJKMNPRSTVWXYZ348')
      }
    }
    for (const boxId of [null, ' ']) expect((await patch(gift.id, { boxId })).status).toBe(422)
    expect(boxes()).toEqual(before)
    expect((await patch(99999, { boxId: 'wxyz' })).status).toBe(404)
  })

  it('refuses a taken ID, even with allowSimilar, and takes a present’s own', async () => {
    const gift = await make('KEPT')
    const old = await make('GAZE')
    await send(admin, 'POST', `/admin/gifts/${old.id}/retire`)
    repo.createChosenTags('gift', ['wand'])
    repo.createChosenTags('clue', ['jazz'])
    const before = boxes()
    for (const [boxId, holder] of [
      ['HEMP', 'another present'], ['gaze', 'another present'], ['WAND', 'a gift tag'], ['Jazz', 'a clue tag'],
    ]) {
      for (const allowSimilar of [false, true]) {
        for (const res of [await create({ boxId, allowSimilar }), await patch(gift.id, { boxId, allowSimilar, note: 'no' })]) {
          expect(res.status).toBe(409)
          expect(res.body.error).toContain(holder)
          expect(res.body.similar).toBeUndefined()
        }
      }
    }
    expect(boxes()).toEqual(before)
    expect(repo.getGift(gift.id)?.note).toBeNull()
    const same = await patch(gift.id, { boxId: 'kept', note: 'same' })
    expect([same.status, same.body.gift.note]).toEqual([200, 'same'])
  })

  it('warns of look-alikes of box IDs and tags, one position or two, until allowed', async () => {
    await make('STAR')
    repo.createChosenTags('gift', ['mmmm'])
    repo.createChosenTags('clue', ['vvvv'])
    const before = boxes()
    for (const [boxId, id, what] of [
      ['STAB', 'STAR', 'a box ID'], ['8TAB', 'STAR', 'a box ID'],
      ['MNMM', 'MMMM', 'a gift tag'], ['NNMM', 'MMMM', 'a gift tag'],
      ['VWVV', 'VVVV', 'a clue tag'], ['YYVV', 'VVVV', 'a clue tag'],
    ]) {
      const res = await create({ boxId })
      expect(res.status).toBe(409)
      expect(res.body.similar).toContainEqual({ id, what })
      expect(res.body.error).toContain(`${boxId} is easy to misread as`)
    }
    const other = await make('WEND')
    const refused = await patch(other.id, { boxId: 'stab', note: 'no' })
    expect(refused.status).toBe(409)
    expect(repo.getGift(other.id)).toMatchObject({ boxId: 'wend', note: null })
    expect(boxes()).toEqual([...before, 'wend'].sort())
    expect((await patch(other.id, { boxId: 'stab', allowSimilar: true })).body.gift.boxId).toBe('STAB')
    expect((await create({ boxId: 'mnmm', allowSimilar: true })).status).toBe(201)
  })

  it('does not warn of one clearly different character, or of the present’s own old ID', async () => {
    const stax = await make('CHAX')
    expect((await create({ boxId: 'CHAA' })).status).toBe(201)
    const gift = await make('PEMP')
    const res = await patch(gift.id, { boxId: 'REMP' })
    expect([res.status, res.body.gift.boxId]).toEqual([200, 'REMP'])
    expect(stax.boxId).toBe('CHAX')
  })

  it('keeps everything tied to the present after a change', async () => {
    const [tag] = repo.createTags(1)
    const first = await make('DDDD')
    const gift = await make('FFFF')
    const partner = await make('GGGG')
    await patch(gift.id, { openAfter: first.id, openWith: [partner.id], note: 'see FFFF' })
    repo.linkTag(gift.id, tag, 'free')
    repo.recordScan(tag, samId)
    repo.markOpened([gift.id], samId)
    const clue = await send(admin, 'POST', '/admin/game/clues', {
      kind: 'gift', label: 'c', boxId: 'FFFF', texts: [], text: 'Clue mentions FFFF',
    })
    expect(clue.status).toBeLessThan(300)
    const before = repo.getGift(gift.id)!
    expect((await patch(gift.id, { boxId: 'JJJJ' })).status).toBe(200)
    expect((await send(admin, 'GET', '/admin/gifts/box/ffff')).status).toBe(404)
    expect((await send(admin, 'GET', '/admin/gifts/box/jjjj')).body.gift.id).toBe(gift.id)
    expect(repo.getGift(gift.id)).toEqual({ ...before, boxId: 'jjjj' })
    expect(before).toMatchObject({ publicId: tag, openAfter: first.id, openWith: [partner.id] })
    expect(before.scans).toHaveLength(1)
    expect(before.openedAt).not.toBeNull()
    const clues = (await send(admin, 'GET', '/admin/game')).body.clues
    expect(clues.find((c: any) => c.label === 'c')).toMatchObject({ boxId: 'JJJJ', text: 'Clue mentions FFFF' })
    expect(await make('FFFF')).toMatchObject({ boxId: 'FFFF' })
  })

  it('takes user 1’s API token and refuses anyone else', async () => {
    const made = await create({ boxId: 'KKKK' }, token)
    expect(made.status).toBe(201)
    expect((await patch(made.body.gift.id, { boxId: 'XKKK', allowSimilar: true }, token)).status).toBe(200)
    expect((await create({ boxId: 'TTTT' }, sam)).status).toBe(403)
    expect((await patch(made.body.gift.id, { boxId: 'TTTT' }, sam)).status).toBe(403)
    expect((await send(sam, 'GET', '/admin/box-id')).status).toBe(403)
    expect(repo.getGiftByBoxId('tttt')).toBeNull()
  })

  it('checks an ID without saving, for the site', async () => {
    const gift = await make('YAYA')
    const before = boxes()
    expect((await send(admin, 'GET', '/admin/box-id')).body).toEqual({
      allowed: 'ABCDEFGHJKMNPRSTVWXYZ348', length: 4, similar: [],
    })
    expect((await send(admin, 'GET', '/admin/box-id?boxId=YAY4')).body.similar).toContainEqual({ id: 'YAYA', what: 'a box ID' })
    expect((await send(admin, 'GET', `/admin/box-id?boxId=YAY4&giftId=${gift.id}`)).body.similar).toEqual([])
    expect((await send(admin, 'GET', '/admin/box-id?boxId=yaya')).status).toBe(409)
    expect((await send(admin, 'GET', `/admin/box-id?boxId=yaya&giftId=${gift.id}`)).status).toBe(200)
    expect((await send(admin, 'GET', '/admin/box-id?boxId=')).status).toBe(422)
    expect(boxes()).toEqual(before)
  })
})
