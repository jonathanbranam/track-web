import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest'
import { Hono } from 'hono'
import { setupTestDb, createTestSession } from '../test-utils/db'
import { SqliteXmasRepository } from '../repositories/sqlite/xmas.repository'
import { SqliteApiTokenRepository } from '../repositories/sqlite/apiToken.repository'
import { createXmasRouter } from './xmas'
import { createAuthMiddleware } from '../middleware/auth'
import { XMAS_SYSTEM_DEFAULTS } from '../utils/xmasSystem'
import { TOO_EARLY } from '../utils/xmasTags'
import { hashSessionToken, mintSessionToken } from '../utils/session'
import type { AppEnv } from '../types'

import { startingOrder } from '../utils/xmasTagOrder'

// 2026-12-19 6:00 AM Eastern is 11:00 UTC.
const LAUNCH = '2026-12-19T06:00'
const BEFORE = '2026-12-19T10:00:00Z'
const AFTER = '2026-12-19T15:00:00Z'
const NAMES = ['Ann', 'Bo', 'Cy', 'Di', 'Ed']

describe('a starting order', () => {
  it('is never the right one, and stays the same for one seed', () => {
    for (const right of [['a', 'b'], ['a', 'b', 'c'], ['a', 'b', 'c', 'd', 'e']]) {
      for (let seed = 0; seed < 500; seed++) {
        const first = startingOrder(right, String(seed))
        expect(first).not.toEqual(right)
        expect([...first].sort()).toEqual(right)
        expect(startingOrder(right, String(seed))).toEqual(first)
      }
    }
  })
})

describe('tag puzzles to put in order', () => {
  const { db, userRepo, sessionRepo, socialRepo } = setupTestDb()
  const repo = () => new SqliteXmasRepository(db)
  let app: Hono<AppEnv>
  let admin: Record<string, string>
  let sam: Record<string, string>
  let kim: Record<string, string>
  let samId: number
  let puzzleId: number
  let mysteryId: number
  /** In the right order. */
  let ids: string[]

  const send = async (who: Record<string, string>, method: string, path: string, body?: unknown) => {
    const res = await app.request(path, {
      method,
      headers: { 'Content-Type': 'application/json', ...who },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
    return { status: res.status, body: (await res.json()) as any }
  }
  const ok = async (who: Record<string, string>, method: string, path: string, body?: unknown) => {
    const res = await send(who, method, path, body)
    expect(res.status, `${method} ${path}: ${JSON.stringify(res.body)}`).toBeLessThan(300)
    return res.body
  }
  const open = async (who: Record<string, string>, id: string) => (await ok(who, 'POST', `/clue-tags/${id}`)) as any
  const order = () => `/game/order/${puzzleId}`
  const at = (time: string) => vi.setSystemTime(new Date(time))
  const later = (seconds: number) => vi.setSystemTime(Date.now() + seconds * 1000)
  const body = () => ({
    name: 'SECRET mantel',
    launchAt: LAUNCH,
    ordered: true,
    tags: ids.map((publicId, i) => ({ publicId, label: `SECRETLABEL ${i}`, name: NAMES[i], correct: i === 0, message: i === 0 ? 'ELF SAYS YES' : '' })),
  })
  const wrongOrder = (n = 1) => [...ids.slice(n), ...ids.slice(0, n)]

  beforeAll(async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    at(BEFORE)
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
    app.use('/*', createAuthMiddleware(tokenRepo, sessionRepo))
    app.route('/', createXmasRouter(repo(), sessionRepo, tokenRepo))
    repo().saveSystemSettings({ ...XMAS_SYSTEM_DEFAULTS, phase: 'live' })
    ids = []
    for (let i = 0; i < 5; i++) ids.push((await ok(admin, 'POST', '/admin/clue-tags')).publicId)
    puzzleId = (await ok(admin, 'POST', '/admin/tag-puzzles', body())).id
    mysteryId = (await ok(admin, 'POST', '/admin/mysteries', { name: 'The mantel', solution: { type: 'tag', id: puzzleId }, opening: { always: true } })).id
  })
  afterAll(() => {
    vi.unstubAllEnvs()
    vi.useRealTimers()
  })

  it('needs two or more named tags and one marked right', async () => {
    const good = body()
    const bad = [
      { ...good, tags: good.tags.slice(0, 1) },
      { ...good, tags: good.tags.map((t) => ({ ...t, name: '' })) },
      { ...good, tags: good.tags.map((t) => ({ ...t, name: 'Same' })) },
      { ...good, tags: good.tags.map((t) => ({ ...t, correct: false })) },
    ]
    for (const b of bad) expect((await send(admin, 'PUT', `/admin/tag-puzzles/${puzzleId}`, b)).status).toBe(422)
    // Left out on a change, it stays ordered.
    const { ordered: _, ...rest } = good
    const saved = await ok(admin, 'PUT', `/admin/tag-puzzles/${puzzleId}`, rest)
    expect(saved.puzzles[0]).toMatchObject({ ordered: true })
    expect(saved.puzzles[0].tags.map((t: any) => t.name)).toEqual(NAMES)
  })

  it('does not count one opened before the launch time', async () => {
    expect(await open(sam, ids[0])).toEqual({ result: 'early', message: TOO_EARLY })
    expect((await send(sam, 'GET', order())).status).toBe(404)
    expect((await ok(sam, 'GET', '/game')).orders).toEqual([])
    at(AFTER)
    expect((await send(sam, 'GET', order())).status).toBe(404)
  })

  it('counts each once, in any order, for the player alone, with no submit before all', async () => {
    for (const i of [3, 1, 3, 4]) await open(sam, ids[i])
    const res = await open(sam, ids[1])
    expect(res).toEqual({ result: 'found', message: 'You found Bo.', order: { id: puzzleId, found: 3, total: 5 } })
    const state = await ok(sam, 'GET', order())
    expect(state).toMatchObject({ found: 3, total: 5, solved: false, message: null })
    expect(state.items.map((i: any) => i.name).sort()).toEqual(['Bo', 'Di', 'Ed'])
    expect((await ok(sam, 'GET', '/game')).orders).toEqual([{ id: puzzleId, found: 3, total: 5 }])
    expect((await send(sam, 'POST', order(), { order: ids })).status).toBe(409)
    // Another player has found nothing.
    expect((await send(kim, 'GET', order())).status).toBe(404)
    await open(kim, ids[0])
    expect((await ok(kim, 'GET', order())).found).toBe(1)
    expect((await ok(sam, 'GET', order())).found).toBe(3)
    for (const i of [0, 2]) await open(sam, ids[i])
  })

  it('never starts in the right order, nor sends it before it is solved', async () => {
    const state = await ok(sam, 'GET', order())
    expect(state.found).toBe(5)
    expect(state.items.map((i: any) => i.id)).not.toEqual(ids)
    const game = await ok(sam, 'GET', '/game')
    expect(game.received).toEqual([])
    const sent = JSON.stringify([state, game])
    for (const secret of ['SECRET', 'ELF SAYS YES']) expect(sent).not.toContain(secret)
  })

  it('takes nothing from the admin or View As, or a list that is not the one given', async () => {
    expect((await send(admin, 'POST', order(), { order: ids })).status).toBe(403)
    expect((await send(admin, 'POST', `${order()}?viewAs=${samId}`, { order: ids })).status).toBe(403)
    expect((await send(sam, 'POST', order(), { order: [ids[0], ids[0], ids[1], ids[2], ids[3]] })).status).toBe(422)
  })

  it('answers a wrong order with a taunt and a wait, and nothing about which are right', async () => {
    const first = await ok(sam, 'POST', order(), { order: wrongOrder(1) })
    expect(first).toMatchObject({ correct: false, order: { retryIn: 15, solved: false, message: null } })
    expect(first.taunt).toBeTruthy()
    // Two places of this one are right: the answer is the same as for none.
    expect(Object.keys(first).sort()).toEqual(['correct', 'order', 'taunt'])

    const refused = await send(sam, 'POST', order(), { order: ids })
    expect(refused.status).toBe(429)
    expect(refused.body.order).toMatchObject({ solved: false, retryIn: 15 })
    later(15)
    // The same wrong order again counts, and it stays at 30s.
    for (const n of [1, 1, 2]) {
      const next = await ok(sam, 'POST', order(), { order: wrongOrder(n) })
      expect(next.order.retryIn).toBe(30)
      expect(next.order.items).toEqual(first.order.items)
      expect((await send(sam, 'POST', order(), { order: ids })).status).toBe(429)
      later(30)
    }
    later(90)
    expect((await ok(sam, 'POST', order(), { order: wrongOrder(3) })).order.retryIn).toBe(15)
    // Kim is not held up.
    expect((await ok(kim, 'GET', order())).retryIn).toBeNull()
  })

  it('keeps the wait to its own puzzle', async () => {
    const two = [(await ok(admin, 'POST', '/admin/clue-tags')).publicId, (await ok(admin, 'POST', '/admin/clue-tags')).publicId]
    const tags = two.map((publicId, i) => ({ publicId, label: `${i}`, name: NAMES[i], correct: i === 0, message: '' }))
    const other = (await ok(admin, 'POST', '/admin/tag-puzzles', { name: 'Other', launchAt: LAUNCH, ordered: true, tags })).id
    for (const id of two) await open(sam, id)
    expect((await ok(sam, 'GET', `/game/order/${other}`)).retryIn).toBeNull()
    expect((await ok(sam, 'GET', order())).retryIn).toBe(15)
    await ok(admin, 'DELETE', `/admin/tag-puzzles/${other}`)
  })

  it('makes a player in Easier mode wait 5s every time', async () => {
    repo().setEasier(samId, true)
    later(15)
    for (const n of [1, 1, 2]) {
      expect((await ok(sam, 'POST', order(), { order: wrongOrder(n) })).order.retryIn).toBe(5)
      expect((await send(sam, 'POST', order(), { order: ids })).status).toBe(429)
      later(5)
    }
    repo().setEasier(samId, false)
    later(30)
  })

  it('solves once, gives the clue and the story puzzle', async () => {
    const solved = await ok(sam, 'POST', order(), { order: ids })
    expect(solved).toMatchObject({ correct: true, order: { solved: true, puzzleId: mysteryId, message: 'ELF SAYS YES', speaker: 'ELF' } })
    expect(solved.order.items.map((i: any) => i.name)).toEqual(NAMES)
    expect(await ok(sam, 'POST', order(), { order: wrongOrder() })).toMatchObject({ correct: true })
    expect(await open(sam, ids[2])).toMatchObject({ result: 'right', message: 'ELF SAYS YES' })
    const game = await ok(sam, 'GET', '/game')
    expect(game.orders).toEqual([])
    expect(game.solved.map((s: any) => s.id)).toContain(mysteryId)
    const page = await ok(sam, 'GET', `/solved/${mysteryId}`)
    expect(page.reward).toMatchObject([{ source: 'tag', text: 'ELF SAYS YES', link: `/order/${puzzleId}` }])
    expect(repo().tags.listOpens().filter((o) => o.userId === samId && o.outcome === 'right')).toHaveLength(1)
    expect((await ok(kim, 'GET', '/game')).solved).toEqual([])
  })

  it("is cleared for one player by the development reset", async () => {
    vi.stubEnv('NODE_ENV', 'development')
    await ok(admin, 'POST', '/admin/dev/reset', { who: samId, what: ['clues'] })
    expect((await send(sam, 'GET', order())).status).toBe(404)
    expect(repo().tags.listOrderTries(puzzleId, samId)).toEqual([])
    expect((await ok(sam, 'GET', '/game')).solved).toEqual([])
    expect((await ok(kim, 'GET', order())).found).toBe(1)
  })
})
