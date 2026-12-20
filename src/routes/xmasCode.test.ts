import { describe, it, expect, beforeAll } from 'vitest'
import { Hono } from 'hono'
import { setupTestDb, createTestSession } from '../test-utils/db'
import { SqliteXmasRepository } from '../repositories/sqlite/xmas.repository'
import { SqliteApiTokenRepository } from '../repositories/sqlite/apiToken.repository'
import { createXmasRouter } from './xmas'
import { createAuthMiddleware } from '../middleware/auth'
import type { AppEnv } from '../types'

describe('typed codes', () => {
  const { db, userRepo, sessionRepo, socialRepo } = setupTestDb()
  const repo = new SqliteXmasRepository(db)
  let app: Hono<AppEnv>
  let admin: Record<string, string>
  let sam: Record<string, string>
  let kim: Record<string, string>
  let samId: number
  let gift: string
  let blank: string
  let clue: string
  let boxId: string

  const send = async (who: Record<string, string>, method: string, path: string, body?: unknown) => {
    const res = await app.request(path, {
      method,
      headers: { 'Content-Type': 'application/json', ...who },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
    return { status: res.status, body: (await res.json()) as any }
  }
  const find = (code: string, who = sam) => send(who, 'GET', `/codes?code=${encodeURIComponent(code)}`)
  const scans = () => db.prepare('SELECT COUNT(*) FROM xmas_scans').pluck().get()
  const opens = () => db.prepare('SELECT COUNT(*) FROM xmas_tag_opens').pluck().get()

  beforeAll(() => {
    const owner = userRepo.upsert('owner@example.com', 'x')
    samId = userRepo.createUser('sam@example.com', 'x', 'Sam').id
    const kimId = userRepo.createUser('kim@example.com', 'x', 'Kim').id
    const group = socialRepo.createGroup('Branams', null, owner.id)
    for (const id of [samId, kimId]) {
      db.prepare('INSERT OR IGNORE INTO group_members (group_id, user_id) VALUES (?, ?)').run(group.id, id)
    }
    ;[admin, sam, kim] = [owner.id, samId, kimId].map((id) => ({ Cookie: `sid=${createTestSession(sessionRepo, id)}` }))
    const tokenRepo = new SqliteApiTokenRepository(db)
    app = new Hono<AppEnv>()
    app.use('*', createAuthMiddleware(tokenRepo, sessionRepo))
    app.route('/', createXmasRouter(repo, sessionRepo, tokenRepo))
    ;[gift, blank] = repo.createTags(2)
    const made = repo.createGift(gift, 'Kim', 'robot', null)
    if (!made.ok) throw new Error('no gift')
    boxId = made.gift.boxId
    clue = repo.createClueTag()
  })

  it('is off until the admin ticks a player, and only that player hears of it', async () => {
    expect((await send(sam, 'GET', '/phase')).body.typeCode).toBeUndefined()
    const list = await send(admin, 'PUT', `/admin/type-code/${samId}`, { typeCode: true })
    expect(list.body.players.map((p: any) => [p.name, p.typeCode])).toEqual(expect.arrayContaining([['Sam', true], ['Kim', false]]))
    expect((await send(sam, 'GET', '/phase')).body.typeCode).toBe(true)
    expect((await send(kim, 'GET', '/phase')).body.typeCode).toBeUndefined()
    expect((await send(admin, 'GET', `/phase?viewAs=${samId}`)).body.typeCode).toBe(true)
    expect((await send(admin, 'GET', '/phase')).body.typeCode).toBeUndefined()
    // Separate from Easier mode.
    expect(repo.isEasier(samId)).toBe(false)
    await send(admin, 'PUT', `/admin/type-code/${samId}`, { typeCode: false })
    expect((await send(sam, 'GET', '/phase')).body.typeCode).toBeUndefined()
  })

  it('refuses the list to a player and an unknown account', async () => {
    expect((await send(sam, 'PUT', `/admin/type-code/${samId}`, { typeCode: true })).status).toBe(403)
    expect((await send(admin, 'PUT', '/admin/type-code/999', { typeCode: true })).status).toBe(404)
  })

  it('finds each kind, ignoring case and spaces, and from a full address', async () => {
    for (const [id, kind] of [[gift, 'gift'], [blank, 'gift'], [clue, 'clue']]) {
      const spaced = ` ${id.toUpperCase().split('').join(' ')} `
      const path = kind === 'gift' ? 'g' : 'c'
      for (const code of [id, spaced, `https://xmas.branam.us/${path}/${id}`, `HTTPS://XMAS.BRANAM.US/${path.toUpperCase()}/${id.toUpperCase()}/`, `/${path}/${id}`]) {
        expect(await find(code), code).toEqual({ status: 200, body: { kind, publicId: id } })
      }
    }
  })

  it('knows nothing of an unknown code, or a box code without the setting, and records nothing', async () => {
    for (const code of ['', 'zzzzzz', boxId, 'https://xmas.branam.us/x/abcd', 'a b!']) {
      expect(await find(code), code).toEqual({ status: 404, body: { error: 'Nothing has that code' } })
    }
    await find(gift)
    await find(clue)
    expect([scans(), opens()]).toEqual([0, 0])
  })

  it('leads to the same result as opening the tag', async () => {
    const { publicId } = (await find(gift.toUpperCase())).body
    const scanned = await send(sam, 'POST', '/scans', { publicId })
    expect(scanned.status).toBe(201)
    expect(scans()).toBe(1)
  })

  it('takes a box code from a player with the setting, as if the tag had been opened', async () => {
    await send(admin, 'PUT', `/admin/type-code/${samId}`, { typeCode: true })
    const spaced = ` ${boxId.toUpperCase().split('').join(' ')} `
    for (const code of [boxId, boxId.toUpperCase(), spaced]) {
      expect(await find(code), code).toEqual({ status: 200, body: { kind: 'gift', publicId: gift } })
    }
    const scanned = await send(sam, 'POST', '/scans', { publicId: (await find(boxId)).body.publicId })
    expect(scanned.status).toBe(201)
    // Tag IDs and addresses keep working.
    expect((await find(gift)).body).toEqual({ kind: 'gift', publicId: gift })
    expect((await find(`https://xmas.branam.us/g/${gift}`)).body).toEqual({ kind: 'gift', publicId: gift })
  })

  it('takes a box code only by the setting of the player asking or viewed', async () => {
    const unknown = { status: 404, body: { error: 'Nothing has that code' } }
    expect(await find(boxId, kim)).toEqual(unknown)
    expect(await find(boxId, admin)).toEqual(unknown)
    expect((await send(admin, 'GET', `/codes?code=${boxId}&viewAs=${samId}`)).status).toBe(200)
    expect(await send(admin, 'GET', `/codes?code=${boxId}&viewAs=999`)).toEqual(unknown)
    // From anyone but the admin, viewAs is ignored.
    expect(await send(kim, 'GET', `/codes?code=${boxId}&viewAs=${samId}`)).toEqual(unknown)
  })

  it('has no page for a present with no tag, and leads a retired one to its tag', async () => {
    const bare = repo.createGift(null, 'Kim', 'socks', null)
    if (!bare.ok) throw new Error('no gift')
    expect(await find(bare.gift.boxId)).toEqual({ status: 404, body: { error: 'Nothing has that code' } })

    const [tag] = repo.createTags(1)
    const old = repo.createGift(tag, 'Kim', 'hat', null)
    if (!old.ok) throw new Error('no gift')
    repo.setGiftRetired(old.gift.id, true)
    expect((await find(old.gift.boxId)).body).toEqual({ kind: 'gift', publicId: tag })
    expect((await send(sam, 'POST', '/scans', { publicId: tag })).status).toBe(410)
  })
})
