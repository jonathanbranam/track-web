import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { Hono } from 'hono'
import { setupTestDb, createTestSession } from '../test-utils/db'
import { SqliteXmasRepository } from '../repositories/sqlite/xmas.repository'
import { SqliteApiTokenRepository } from '../repositories/sqlite/apiToken.repository'
import { createXmasRouter } from './xmas'
import { createSessionMiddleware } from '../middleware/auth'
import { XMAS_SYSTEM_DEFAULTS } from '../utils/xmasSystem'
import type { AppEnv } from '../types'

// A present's clue that waits for a story puzzle and has a text for its owner only.
describe("a present's clue and a story puzzle", () => {
  const { db, userRepo, sessionRepo, socialRepo } = setupTestDb()
  const repo = () => new SqliteXmasRepository(db)
  let app: Hono<AppEnv>
  let admin: string
  let sam: string
  let kim: string
  let samId: number
  let kimId: number
  let puzzle: number
  let clue: number
  let box: { publicId: string; boxId: string }
  let other: { publicId: string; boxId: string }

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
  const scan = (who: string, gift = box) => ok(who, 'POST', '/scans', { publicId: gift.publicId })
  const solve = (userId: number) => ok(admin, 'POST', `/admin/mysteries/${puzzle}/solved`, { userId })
  const body = (extra: object = {}) => ({
    kind: 'gift', label: 'Sam box', boxId: box.boxId, texts: [{ userId: samId, text: 'SECRET message' }], ...extra,
  })
  const add = async (extra: object = {}) =>
    (clue = (await ok(admin, 'POST', '/admin/game/clues', body({ opensAfter: { type: 'mystery', id: puzzle }, ...extra }))).clues.at(-1).id)
  // Everything a player can be sent about a clue.
  const seenBy = async (who: string, gift = box) => {
    const game = await ok(who, 'GET', '/game')
    const scanned = await scan(who, gift)
    const ref = (await ok(who, 'GET', '/scans')).gifts[0].ref
    const page = await ok(who, 'GET', `/scans/${ref}`)
    return { clues: game.clues, received: game.received, unlocked: scanned.unlocked ?? page.unlocked ?? false }
  }
  const nothing = { clues: [], received: [], unlocked: false }

  beforeEach(async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2026-12-20T12:00:00Z'))
    const owner = userRepo.upsert('owner@example.com', 'x')
    samId = userRepo.createUser(`sam${Math.random()}@example.com`, 'x', 'Sam').id
    kimId = userRepo.createUser(`kim${Math.random()}@example.com`, 'x', 'Kim').id
    db.prepare('DELETE FROM group_members').run()
    const group = socialRepo.createGroup('Branams', null, owner.id)
    db.prepare("UPDATE groups SET name = 'old' WHERE id != ?").run(group.id)
    for (const id of [samId, kimId]) {
      db.prepare('INSERT OR IGNORE INTO group_members (group_id, user_id) VALUES (?, ?)').run(group.id, id)
    }
    ;[admin, sam, kim] = [owner.id, samId, kimId].map(cookie)

    app = new Hono<AppEnv>()
    app.use('/*', createSessionMiddleware(sessionRepo))
    app.route('/', createXmasRouter(repo(), sessionRepo, new SqliteApiTokenRepository(db)))
    repo().saveSystemSettings({ ...XMAS_SYSTEM_DEFAULTS, phase: 'live' })
    db.prepare('DELETE FROM xmas_clues').run()

    ;[box, other] = repo().createTags(2).map((publicId, i) => {
      const made = repo().createGift(publicId, 'Sam', 'robot', ['gold stars', 'red stripes'][i], { status: 'under_tree' })
      if (!made.ok) throw new Error('no gift')
      return { publicId, boxId: made.gift.boxId }
    })
    puzzle = (await ok(admin, 'POST', '/admin/mysteries', { name: 'SECRET star', solution: { type: 'admin' } })).id
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('shows nothing before the solve, and the message to its owner after, scan first', async () => {
    await add()
    expect(await seenBy(sam)).toEqual(nothing)
    expect(await seenBy(kim)).toEqual(nothing)
    expect((await ok(admin, 'GET', `/game?viewAs=${samId}`)).clues).toEqual([])
    expect((await ok(admin, 'POST', `/scans?viewAs=${samId}`, { publicId: box.publicId })).unlocked).toBeUndefined()

    vi.setSystemTime(new Date('2026-12-20T15:00:00Z'))
    await solve(samId)
    await solve(kimId)
    // No second scan.
    const game = await ok(sam, 'GET', '/game')
    expect(game.clues).toEqual([expect.objectContaining({ id: clue, text: 'SECRET message', isNew: true })])
    expect(game.received).toEqual([
      expect.objectContaining({ text: 'SECRET message', isNew: true, receivedAt: '2026-12-20T15:00:00.000Z' }),
    ])
    expect((await ok(admin, 'GET', `/game?viewAs=${samId}`)).clues).toHaveLength(1)
    // Solved, but the box isn't theirs.
    expect(await seenBy(kim)).toEqual(nothing)
  })

  it('sends the message with the scan only once the clue is open to the scanner', async () => {
    await add()
    const before = await scan(sam)
    expect(before).not.toHaveProperty('clue')
    expect(JSON.stringify(before)).not.toContain('SECRET')

    await solve(samId)
    await solve(kimId)
    expect(await scan(kim)).not.toHaveProperty('clue')
    const viewed = await ok(admin, 'POST', `/scans?viewAs=${samId}`, { publicId: box.publicId })
    expect(viewed.clue).toMatchObject({ text: 'SECRET message', isNew: true })
    // View As marked nothing seen.
    expect((await ok(sam, 'GET', '/game')).received[0].isNew).toBe(true)
    expect((await scan(sam)).clue).toMatchObject({ text: 'SECRET message' })
    expect((await ok(sam, 'GET', '/game')).received[0].isNew).toBe(false)
  })

  it('marks only the scanned clue seen', async () => {
    // Scanned before it had a clue: open and new once one is added.
    await scan(sam, other)
    await add({ opensAfter: null })
    await add({ opensAfter: null, label: 'Other box', boxId: other.boxId, texts: [{ userId: samId, text: 'OTHER' }] })
    await scan(sam)
    const { received } = await ok(sam, 'GET', '/game')
    expect(Object.fromEntries(received.map((c: any) => [c.text, c.isNew]))).toEqual({ 'SECRET message': false, OTHER: true })
  })

  it('shows the message on a scan after the solve', async () => {
    await add()
    await solve(samId)
    expect((await ok(sam, 'GET', '/game')).clues).toEqual([])
    expect((await scan(sam)).unlocked).toBe(true)
    expect((await ok(sam, 'GET', '/game')).clues[0].text).toBe('SECRET message')
  })

  const mine = async (who: string) => (await ok(who, 'GET', '/game')).received
  const setOpened = async (opened: boolean, gift = box) =>
    ok(admin, opened ? 'POST' : 'DELETE', `/admin/gifts/${repo().getGiftByBoxId(gift.boxId)!.id}/opened`)
  const pageClues = async (who: string) => (await ok(who, 'GET', `/solved/${puzzle}`)).clues.map((c: any) => c.text)

  it('leaves the open clues while its present is marked opened, unseen or not', async () => {
    await add()
    await scan(sam)
    await solve(samId)
    // Not looked at: Sam has it as news.
    expect((await ok(sam, 'GET', '/game')).clues[0].isNew).toBe(true)
    expect(await mine(sam)).toHaveLength(1)
    expect(await pageClues(sam)).toEqual([])

    await setOpened(true)
    const game = await ok(sam, 'GET', '/game')
    expect(game.received).toEqual([])
    expect(game.clues[0].isNew).toBe(false)
    expect(await pageClues(sam)).toEqual(['SECRET message'])
    // Someone else's present opened says nothing of it.
    await solve(kimId)
    expect(await pageClues(kim)).toEqual([])
    // A visit meanwhile does not count as reading it.
    await ok(sam, 'POST', '/game/seen')

    await setOpened(false)
    expect(await mine(sam)).toEqual([expect.objectContaining({ text: 'SECRET message', used: false, isNew: true })])
    expect((await ok(sam, 'GET', '/game')).clues[0].isNew).toBe(true)
    expect(await pageClues(sam)).toEqual([])
  })

  it('moves an opened present clue with no puzzle page to the used ones', async () => {
    await add({ opensAfter: null })
    await scan(sam)
    await setOpened(true)
    expect(await mine(sam)).toEqual([expect.objectContaining({ text: 'SECRET message', used: true, isNew: false })])
  })

  it('without opensAfter, unlocks on a scan, with nothing for a player who has no text', async () => {
    await add({ opensAfter: null })
    expect((await scan(sam)).unlocked).toBe(true)
    expect(await seenBy(kim)).toEqual(nothing)
  })

  it('keeps the placeholder when there is no text at all', async () => {
    await add({ opensAfter: null, texts: [] })
    expect((await scan(kim)).unlocked).toBe(true)
    expect((await ok(kim, 'GET', '/game')).clues[0].text).toBe('[Clue to come]')
  })

  it('keeps opensAfter when a PUT leaves it out, and refuses requiresId', async () => {
    await add()
    const saved = await ok(admin, 'PUT', `/admin/game/clues/${clue}`, body({ requiresId: null }))
    expect(saved.clues.at(-1).opensAfter).toEqual({ type: 'mystery', id: puzzle })
    const refused = await send(admin, 'PUT', `/admin/game/clues/${clue}`, body({ requiresId: clue }))
    expect(refused.status).toBe(400)
    expect(refused.body.error).toContain('opensAfter')
  })
})
