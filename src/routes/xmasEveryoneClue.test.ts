import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { Hono } from 'hono'
import { setupTestDb, createTestSession } from '../test-utils/db'
import { SqliteXmasRepository } from '../repositories/sqlite/xmas.repository'
import { SqliteApiTokenRepository } from '../repositories/sqlite/apiToken.repository'
import { createXmasRouter } from './xmas'
import { createSessionMiddleware } from '../middleware/auth'
import { XMAS_SYSTEM_DEFAULTS } from '../utils/xmasSystem'
import type { AppEnv } from '../types'

// A present's clue that opens only once every family player has solved a story
// puzzle, here by opening one clue tag.
describe("a present's clue that waits for everyone", () => {
  const { db, userRepo, sessionRepo, socialRepo } = setupTestDb()
  const repo = () => new SqliteXmasRepository(db)
  let app: Hono<AppEnv>
  let admin: string
  let adminId: number
  let ids: number[]
  let sam: string
  let kim: string
  let lee: string
  let puzzle: number
  let wreath: string
  let box: { publicId: string; boxId: string }

  const send = async (cookie: string, method: string, path: string, body?: unknown) => {
    const res = await app.request(path, {
      method,
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
    return { status: res.status, body: (await res.json()) as any }
  }
  const ok = async (cookie: string, method: string, path: string, body?: unknown) => {
    const res = await send(cookie, method, path, body)
    expect(res.status, `${method} ${path}: ${JSON.stringify(res.body)}`).toBeLessThan(300)
    return res.body
  }
  const cookie = (userId: number) => `sid=${createTestSession(sessionRepo, userId)}`
  const open = (who: string) => ok(who, 'POST', `/clue-tags/${wreath}`)
  const poll = (who: string) => ok(who, 'POST', `/clue-tags/${wreath}/everyone`)
  const scanBox = (who: string) => ok(who, 'POST', '/scans', { publicId: box.publicId })
  const game = (who: string) => ok(who, 'GET', '/game')
  const hunt = async (who: string) => (await game(who)).received.filter((c: any) => c.source === 'hunt')
  const mark = (userId: number) => ok(admin, 'POST', `/admin/mysteries/${puzzle}/solved`, { userId })
  const clueBody = (extra: object = {}) => ({
    kind: 'gift', label: 'Family box', boxId: box.boxId, text: 'SECRET present', opensAfter: { type: 'mystery', id: puzzle, everyone: true }, ...extra,
  })
  const addClue = async (extra: object = {}) => (await ok(admin, 'POST', '/admin/game/clues', clueBody(extra))).clues.at(-1)

  beforeEach(async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2026-12-21T12:00:00Z'))
    const owner = userRepo.upsert('owner@example.com', 'x')
    adminId = owner.id
    ids = ['Sam', 'Kim', 'Lee'].map((n) => userRepo.createUser(`${n}${Math.random()}@example.com`, 'x', n).id)
    db.prepare('DELETE FROM group_members').run()
    const group = socialRepo.createGroup('Branams', null, owner.id)
    db.prepare("UPDATE groups SET name = 'old' WHERE id != ?").run(group.id)
    // The admin is in the group, and still is not one of "everyone".
    for (const id of [adminId, ...ids]) {
      db.prepare('INSERT OR IGNORE INTO group_members (group_id, user_id) VALUES (?, ?)').run(group.id, id)
    }
    ;[admin, sam, kim, lee] = [adminId, ...ids].map(cookie)

    app = new Hono<AppEnv>()
    app.use('/*', createSessionMiddleware(sessionRepo))
    app.route('/', createXmasRouter(repo(), sessionRepo, new SqliteApiTokenRepository(db)))
    repo().saveSystemSettings({ ...XMAS_SYSTEM_DEFAULTS, phase: 'live' })
    db.prepare('DELETE FROM xmas_clues').run()

    const publicId = repo().createTags(1)[0]
    const made = repo().createGift(publicId, 'Sam', 'robot', 'gold stars', { status: 'under_tree' })
    if (!made.ok) throw new Error('no gift')
    box = { publicId, boxId: made.gift.boxId.toUpperCase() }
    wreath = (await ok(admin, 'POST', '/admin/clue-tags')).publicId
    const tagPuzzle = await ok(admin, 'POST', '/admin/tag-puzzles', {
      name: 'Wreath', launchAt: '2026-12-21T06:00', tags: [{ publicId: wreath, correct: true, message: 'Well found' }],
    })
    puzzle = (await ok(admin, 'POST', '/admin/mysteries', { name: 'The wreath', solution: { type: 'tag', id: tagPuzzle.id } })).id
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('says who has scanned and who has not, and shows no sign of the box', async () => {
    await addClue()
    // Too early: nothing, and it does not count.
    vi.setSystemTime(new Date('2026-12-21T10:00:00Z'))
    expect(await open(sam)).not.toHaveProperty('everyone')
    vi.setSystemTime(new Date('2026-12-21T12:00:00Z'))
    expect((await open(kim)).everyone).toEqual({ scanned: ['Kim'], waiting: ['Lee', 'Sam'], clues: [] })
    expect((await open(kim)).everyone.scanned).toEqual(['Kim'])

    const scanned = await scanBox(kim)
    expect(scanned).not.toHaveProperty('unlocked')
    expect(scanned).not.toHaveProperty('clue')
    expect(await hunt(kim)).toEqual([])
    expect((await game(kim)).clues).toEqual([])
    // The wreath's own line was read on the page, so it is not news.
    expect((await game(kim)).received.map((c: any) => [c.source, c.isNew])).toEqual([['tag', false]])
  })

  it('opens for everyone on the last scan, with the box, for those who never scanned it', async () => {
    await addClue()
    await open(sam)
    await scanBox(sam)
    vi.setSystemTime(new Date('2026-12-21T13:00:00Z'))
    await open(kim)
    // One missing.
    expect((await poll(sam)).waiting).toEqual(['Lee'])
    expect(await hunt(sam)).toEqual([])

    vi.setSystemTime(new Date('2026-12-21T15:00:00Z'))
    const last = (await open(lee)).everyone
    expect(last).toMatchObject({ scanned: ['Sam', 'Kim', 'Lee'], waiting: [] })
    expect(last.clues).toEqual([{ boxId: box.boxId, clue: expect.objectContaining({ text: 'SECRET present', label: `From box ${box.boxId}` }) }])
    // Seen on the page: not news.
    expect((await hunt(lee))[0].isNew).toBe(false)

    // Sam has not viewed it yet, and Kim never scanned the box.
    for (const who of [sam, kim]) {
      expect(await hunt(who)).toEqual([expect.objectContaining({ text: 'SECRET present', isNew: true, receivedAt: '2026-12-21T15:00:00.000Z' })])
    }
    expect((await poll(sam)).clues[0].clue.text).toBe('SECRET present')
    expect((await hunt(sam))[0].isNew).toBe(false)
    expect((await scanBox(kim)).clue).toMatchObject({ text: 'SECRET present' })
    expect((await hunt(kim))[0].isNew).toBe(false)
  })

  it('leaves every player\'s open clues once the present is opened', async () => {
    await addClue()
    for (const id of ids) await mark(id)
    const id = repo().getGiftByBoxId(box.boxId)!.id
    await ok(admin, 'POST', `/admin/gifts/${id}/opened`)
    // Sam scanned nothing and had not looked.
    for (const who of [sam, kim, lee]) {
      expect(await hunt(who)).toEqual([])
      expect((await game(who)).clues[0].isNew).toBe(false)
      expect((await ok(who, 'GET', `/solved/${puzzle}`)).clues).toEqual([expect.objectContaining({ text: 'SECRET present' })])
    }
    await ok(admin, 'DELETE', `/admin/gifts/${id}/opened`)
    expect(await hunt(sam)).toEqual([expect.objectContaining({ text: 'SECRET present', isNew: true })])
  })

  it('counts a solve the admin marks, as the last one too', async () => {
    await addClue()
    await mark(ids[0])
    vi.setSystemTime(new Date('2026-12-21T13:00:00Z'))
    expect((await open(kim)).everyone).toMatchObject({ scanned: ['Sam', 'Kim'], waiting: ['Lee'] })
    expect((await ok(admin, 'GET', '/admin/game')).clues[0].missing).toEqual([{ userId: ids[2], name: 'Lee' }])
    await mark(ids[2])
    expect((await poll(kim)).clues[0].boxId).toBe(box.boxId)
    expect((await hunt(sam))[0].text).toBe('SECRET present')
    expect((await ok(admin, 'GET', '/admin/game')).clues[0].missing).toEqual([])
  })

  it('records nothing for View As', async () => {
    await addClue()
    for (const id of ids) await mark(id)
    const seen = await ok(admin, 'POST', `/clue-tags/${wreath}/everyone?viewAs=${ids[0]}`)
    expect(seen.clues).toHaveLength(1)
    expect((await hunt(sam))[0].isNew).toBe(true)
  })

  it('keeps the setting when an edit leaves opensAfter out, and is for presents only', async () => {
    const clue = await addClue()
    const after = { type: 'mystery', id: puzzle, everyone: true }
    expect(clue.opensAfter).toEqual(after)
    const saved = await ok(admin, 'PUT', `/admin/game/clues/${clue.id}`, clueBody({ opensAfter: undefined, text: 'New words' }))
    expect(saved.clues[0].opensAfter).toEqual(after)
    const off = await ok(admin, 'PUT', `/admin/game/clues/${clue.id}`, clueBody({ opensAfter: { type: 'mystery', id: puzzle, everyone: false } }))
    expect(off.clues[0].opensAfter).toEqual({ type: 'mystery', id: puzzle })
    const step = await send(admin, 'POST', '/admin/game/clues', clueBody({ kind: 'step', answer: 'star' }))
    expect(step.status).toBe(422)
  })

  it('leaves a clue without everyone as it was: each owner by their own solve and scan', async () => {
    await addClue({ text: '', texts: [{ userId: ids[0], text: 'MATRIX' }], opensAfter: { type: 'mystery', id: puzzle } })
    await mark(ids[0])
    expect((await open(kim))).not.toHaveProperty('everyone')
    // Solved, not yet scanned: nothing.
    expect(await hunt(sam)).toEqual([])
    expect((await scanBox(sam)).clue).toMatchObject({ text: 'MATRIX', label: 'From gift 1' })
    // Lee has not solved it, and it is not Lee's anyway.
    await scanBox(lee)
    expect(await hunt(lee)).toEqual([])
    expect(await hunt(kim)).toEqual([])
    expect((await ok(admin, 'GET', '/admin/game')).clues[0]).not.toHaveProperty('missing')
  })
})
