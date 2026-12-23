import { describe, it, expect, beforeEach } from 'vitest'
import { Hono } from 'hono'
import { setupTestDb, createTestSession } from '../test-utils/db'
import { SqliteXmasRepository } from '../repositories/sqlite/xmas.repository'
import { SqliteApiTokenRepository } from '../repositories/sqlite/apiToken.repository'
import { createXmasRouter } from './xmas'
import { createSessionMiddleware } from '../middleware/auth'
import { XMAS_SYSTEM_DEFAULTS } from '../utils/xmasSystem'
import type { XmasGift } from '../repositories/interfaces'
import type { AppEnv } from '../types'

// Solving a story puzzle unlocks the player's present, with no registering.
describe("a solved story puzzle's present", () => {
  const { db, userRepo, sessionRepo, socialRepo } = setupTestDb()
  const repo = new SqliteXmasRepository(db)
  let app: Hono<AppEnv>
  let admin: string
  let sam: string
  let mom: string
  let samId: number
  let momId: number
  let puzzle: number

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
  const solve = (userId: number) => ok(admin, 'POST', `/admin/mysteries/${puzzle}/solved`, { userId })
  const box = (gift: XmasGift, cookie = sam) => send(cookie, 'GET', `/presents/box/${gift.boxId}`)
  const mine = async (cookie: string) => (await ok(cookie, 'GET', '/presents')).mine.map((p: any) => p.boxId)
  const page = async (cookie: string) => (await ok(cookie, 'GET', `/solved/${puzzle}`)).presents.map((p: any) => p.boxId)
  const id = (g: XmasGift) => g.boxId.toUpperCase()

  /** A present never registered, its clue waiting for the puzzle. */
  const present = async (recipient: string, opensAfter: object = {}, status: 'under_tree' | 'not_purchased' = 'under_tree') => {
    const made = repo.createGift(repo.createTags(1)[0], recipient, 'SECRET', 'gold stars', { size: 'M', status })
    if (!made.ok) throw new Error(made.error)
    await ok(admin, 'POST', '/admin/game/clues', {
      kind: 'gift', label: `${recipient} ${made.gift.id}`, boxId: made.gift.boxId, opensAfter: { type: 'mystery', id: puzzle, ...opensAfter },
    })
    return made.gift
  }

  beforeEach(async () => {
    const owner = userRepo.upsert('owner@example.com', 'x')
    samId = userRepo.createUser(`sam${Math.random()}@example.com`, 'x', 'Sam').id
    momId = userRepo.createUser(`tiff${Math.random()}@example.com`, 'x', 'Tiffany').id
    db.prepare('DELETE FROM group_members').run()
    const group = socialRepo.createGroup('Branams', null, owner.id)
    db.prepare("UPDATE groups SET name = 'old' WHERE id != ?").run(group.id)
    for (const userId of [samId, momId]) {
      db.prepare('INSERT OR IGNORE INTO group_members (group_id, user_id) VALUES (?, ?)').run(group.id, userId)
    }
    ;[admin, sam, mom] = [owner.id, samId, momId].map((userId) => `sid=${createTestSession(sessionRepo, userId)}`)
    app = new Hono<AppEnv>()
    app.use('/*', createSessionMiddleware(sessionRepo))
    app.route('/', createXmasRouter(repo, sessionRepo, new SqliteApiTokenRepository(db)))
    repo.saveSystemSettings({ ...XMAS_SYSTEM_DEFAULTS, phase: 'live' })
    db.prepare('DELETE FROM xmas_clues').run()
    puzzle = (await ok(admin, 'POST', '/admin/mysteries', { name: 'Star', solution: { type: 'admin' } })).id
  })

  it('is hidden before the solve, then shown to its recipient only, with no registering', async () => {
    const gift = await present('Sam')
    const missing = { status: 404, body: { error: 'No such present' } }
    expect(await box(gift)).toEqual(missing)
    expect(await mine(sam)).toEqual([])
    expect((await send(sam, 'GET', `/solved/${puzzle}`)).status).toBe(404)

    await solve(momId)
    expect(await box(gift)).toEqual(missing)
    expect(await box(gift, mom)).toEqual(missing)
    expect(await page(mom)).toEqual([])

    await solve(samId)
    expect((await box(gift)).body.present).toMatchObject({ boxId: id(gift), paper: 'gold stars', size: 'M', opened: false })
    expect(await mine(sam)).toEqual([id(gift)])
    expect(await page(sam)).toEqual([id(gift)])
    expect(await box(gift, mom)).toEqual(missing)
    expect((await ok(admin, 'GET', `/presents?viewAs=${samId}`)).mine).toHaveLength(1)
  })

  it("still answers a scan of its tag with the clue's message", async () => {
    const gift = await present('Sam')
    await solve(samId)
    const scanned = await ok(sam, 'POST', '/scans', { publicId: gift.publicId })
    expect(scanned).toMatchObject({ unlocked: true, clue: { openBox: null } })
  })

  it('holds for a solve made before the present had its clue', async () => {
    await solve(samId)
    const gift = await present('Sam')
    expect(await mine(sam)).toEqual([id(gift)])
  })

  it("knows Tiffany's present by its recipient, Mom", async () => {
    const gift = await present('Mom')
    await solve(momId)
    expect(await mine(mom)).toEqual([id(gift)])
    expect(await page(mom)).toEqual([id(gift)])
  })

  it('is to open whatever its status', async () => {
    const gift = await present('Sam', {}, 'not_purchased')
    await solve(samId)
    expect(await mine(sam)).toEqual([id(gift)])
  })

  it('gives an Everyone present to each solver, and one for everyone only once all have solved', async () => {
    const each = await present('Everyone')
    const all = await present('Everyone', { everyone: true })
    await solve(samId)
    expect(await mine(sam)).toEqual([id(each)])
    expect((await box(all)).status).toBe(404)
    await solve(momId)
    expect((await mine(sam)).sort()).toEqual([id(each), id(all)].sort())
    expect((await page(mom)).sort()).toEqual([id(each), id(all)].sort())
  })

  it('leaves the list once opened, and its page says so', async () => {
    const gift = await present('Sam')
    await solve(samId)
    await ok(sam, 'POST', `/presents/box/${gift.boxId}/open`, {})
    expect(await mine(sam)).toEqual([])
    expect((await ok(sam, 'GET', `/solved/${puzzle}`)).presents).toMatchObject([{ boxId: id(gift), opened: true }])
  })
})
