import { describe, it, expect, beforeAll } from 'vitest'
import { createHash } from 'crypto'
import { Hono } from 'hono'
import { setupTestDb, createTestSession } from '../test-utils/db'
import { SqliteXmasRepository } from '../repositories/sqlite/xmas.repository'
import { SqliteApiTokenRepository } from '../repositories/sqlite/apiToken.repository'
import { createXmasRouter } from './xmas'
import { createAuthMiddleware } from '../middleware/auth'
import { tooClose } from '../utils/xmasIds'
import type { AppEnv } from '../types'

const KINDS = [
  ['gift', '/admin/tags'],
  ['clue', '/admin/clue-tags'],
] as const

describe('tags with the admin’s own IDs', () => {
  const { db, userRepo, sessionRepo } = setupTestDb()
  const repo = new SqliteXmasRepository(db)
  let app: Hono<AppEnv>
  let admin: Record<string, string>
  let sam: Record<string, string>
  let boxId: string

  const send = async (who: Record<string, string>, method: string, path: string, body?: unknown) => {
    const res = await app.request(path, {
      method,
      headers: { 'Content-Type': 'application/json', ...who },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
    return { status: res.status, body: (await res.json()) as any }
  }
  const make = (path: string, ids: string[], who = admin) => send(who, 'POST', path, { ids })
  const all = () => [...repo.listTags(), ...repo.tags.listTags()].map((t) => t.publicId)

  beforeAll(() => {
    const owner = userRepo.upsert('owner@example.com', 'x')
    const samId = userRepo.createUser('sam@example.com', 'x', 'Sam').id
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
    const made = repo.createGift(null, 'Kim', 'robot', null)
    if (!made.ok) throw new Error('no gift')
    boxId = made.gift.boxId
  })

  it('makes the chosen IDs, trimmed and lower-cased', async () => {
    const gifts = await make('/admin/tags', [' Star1 ', 'RUDY-Star-2'])
    expect(gifts.status).toBe(201)
    expect(gifts.body.tags.map((t: any) => [t.publicId, t.url, t.written])).toEqual([
      ['star1', 'https://xmas.branam.us/g/star1', false],
      ['rudy-star-2', 'https://xmas.branam.us/g/rudy-star-2', false],
    ])
    const clues = await make('/admin/clue-tags', ['Bell-1'])
    expect(clues.status).toBe(201)
    expect(clues.body.tags).toEqual([
      { publicId: 'bell-1', written: false, url: 'https://xmas.branam.us/c/bell-1', puzzleId: null, puzzleName: null, label: null },
    ])
  })

  it('takes user 1’s API token and nobody else', async () => {
    for (const [kind, path] of KINDS) {
      expect((await make(path, [`token-${kind}`], { Authorization: 'Bearer tok-admin' })).status).toBe(201)
      expect((await make(path, [`sam-${kind}`], sam)).status).toBe(403)
    }
    expect(all().filter((id) => id.startsWith('sam-'))).toEqual([])
  })

  it('refuses an ID taken by any tag or box, in any case, and makes none', async () => {
    await make('/admin/tags', ['old-one'])
    repo.setRetired('old-one', true)
    const before = all()
    for (const [, path] of KINDS) {
      for (const [taken, holder] of [
        ['STAR1', 'a gift tag'],
        ['old-one', 'a gift tag'],
        ['bell-1', 'a clue tag'],
        [boxId.toUpperCase(), 'a box ID'],
      ]) {
        const res = await make(path, ['fresh', taken])
        expect(res.status).toBe(409)
        expect(res.body.error).toContain(`${taken.toLowerCase()} is ${holder}`)
      }
      const twice = await make(path, ['fresh', 'Fresh'])
      expect(twice.status).toBe(409)
      expect(twice.body.error).toContain('fresh is listed twice')
    }
    expect(all()).toEqual(before)
  })

  it('takes near misses of taken IDs', async () => {
    expect((await make('/admin/tags', ['star2', 'star-1'])).status).toBe(201)
  })

  it('refuses bad characters, lengths and lists, making none', async () => {
    const before = all()
    for (const [, path] of KINDS) {
      for (const bad of ['a b', 'a_b', 'a.b', 'a/b', 'café', 'a', 'x'.repeat(21)]) {
        const res = await make(path, ['fine-one', bad])
        expect(res.status).toBe(422)
        expect(res.body.error).toContain(`"${bad}"`)
      }
      expect((await make(path, [])).status).toBe(422)
      expect((await make(path, Array.from({ length: 201 }, (_, i) => `n${i}`))).status).toBe(422)
      expect((await send(admin, 'POST', path, { count: 2, ids: ['fine-one'] })).status).toBe(422)
    }
    expect(all()).toEqual(before)
  })

  it('takes the shortest and longest IDs', async () => {
    expect((await make('/admin/tags', ['zz', 'y'.repeat(20)])).status).toBe(201)
  })

  it('still makes a counted batch and one clue tag from an empty request', async () => {
    const batch = await send(admin, 'POST', '/admin/tags', { count: 3 })
    expect(batch.status).toBe(201)
    expect(batch.body.tags).toHaveLength(3)
    for (const body of [undefined, {}]) {
      const clue = await send(admin, 'POST', '/admin/clue-tags', body)
      expect(clue.status).toBe(201)
      expect(clue.body.publicId).toMatch(/^.{4}$/)
    }
    const generated = all().filter((id) => id.length === 4 && !id.includes('-'))
    for (const id of generated) for (const other of all()) if (other !== id) expect(tooClose(id, other)).toBe(false)
  })

  it('finds a dashed ID in either case wherever it is read', async () => {
    await make('/admin/tags', ['tree-top-1'])
    await make('/admin/clue-tags', ['tree-clue-1'])
    for (const [code, kind, publicId] of [
      ['TREE-TOP-1', 'gift', 'tree-top-1'],
      ['https://xmas.branam.us/g/Tree-Top-1', 'gift', 'tree-top-1'],
      ['tree-clue-1', 'clue', 'tree-clue-1'],
      ['/c/TREE-CLUE-1/', 'clue', 'tree-clue-1'],
    ]) {
      expect((await send(admin, 'GET', `/codes?code=${encodeURIComponent(code)}`)).body).toEqual({ kind, publicId })
    }
    expect((await send(admin, 'GET', '/admin/tags/TREE-TOP-1')).body.publicId).toBe('tree-top-1')
    expect((await send(admin, 'GET', '/admin/clue-tags/TREE-CLUE-1')).body.publicId).toBe('tree-clue-1')
    expect((await send(sam, 'POST', '/clue-tags/TREE-CLUE-1')).status).toBe(200)
    const game = await send(admin, 'POST', '/admin/finale/games', {
      kind: 'scan-order',
      title: 'In order',
      text: 'Go',
      settings: { items: [{ tag: 'TREE-TOP-1', label: 'one' }, { tag: 'tree-clue-1', label: 'two' }] },
    })
    expect(game.status).toBe(201)
    // One a game uses is not free for a present, so another.
    await make('/admin/tags', ['tree-base-1'])
    const gift = await send(admin, 'POST', '/admin/gifts', { publicId: 'TREE-BASE-1' })
    expect(gift.body.gift.publicId).toBe('tree-base-1')
    expect((await send(sam, 'POST', '/scans', { publicId: 'Tree-Base-1' })).status).toBe(201)
  })
})
