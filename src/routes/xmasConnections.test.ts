import { describe, it, expect, beforeAll } from 'vitest'
import { Hono } from 'hono'
import { setupTestDb, createTestSession } from '../test-utils/db'
import { SqliteXmasRepository } from '../repositories/sqlite/xmas.repository'
import { SqliteApiTokenRepository } from '../repositories/sqlite/apiToken.repository'
import { createXmasRouter } from './xmas'
import { createSessionMiddleware } from '../middleware/auth'
import { XMAS_SYSTEM_DEFAULTS } from '../utils/xmasSystem'
import type { AppEnv } from '../types'

const GROUPS = ['a', 'b', 'c', 'd'].map((g) => ({ name: `Secret ${g}`, words: [1, 2, 3, 4].map((n) => `${g}word${n}`) }))
const [A, B, C, D] = GROUPS.map((g) => g.words)

describe('connections routes', () => {
  const { db, userRepo, sessionRepo, socialRepo } = setupTestDb()
  let app: Hono<AppEnv>
  let admin: string
  let sam: string
  let kim: string
  let outsider: string
  let samId: number

  const send = async (cookie: string, method: string, path: string, body?: unknown) => {
    const res = await app.request(path, {
      method,
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
    return { status: res.status, body: (await res.json()) as any }
  }
  const guess = (cookie: string, id: number, words: string[]) =>
    send(cookie, 'POST', `/connections/${id}/guesses`, { words })
  const cookie = (userId: number) => `sid=${createTestSession(sessionRepo, userId)}`
  const input = { releaseDate: '2020-12-10', unlock: 'Look up', groups: GROUPS }

  beforeAll(async () => {
    const owner = userRepo.upsert('owner@example.com', 'x')
    samId = userRepo.createUser('sam@example.com', 'x', 'Sam').id
    const kimId = userRepo.createUser('kim@example.com', 'x', 'Kim').id
    const other = userRepo.createUser('other@example.com', 'x', 'Other').id
    const group = socialRepo.createGroup('Branams', null, owner.id)
    for (const id of [samId, kimId]) {
      db.prepare('INSERT OR IGNORE INTO group_members (group_id, user_id) VALUES (?, ?)').run(group.id, id)
    }
    ;[admin, sam, kim, outsider] = [owner.id, samId, kimId, other].map(cookie)

    app = new Hono<AppEnv>()
    app.use('/*', createSessionMiddleware(sessionRepo))
    app.route('/', createXmasRouter(new SqliteXmasRepository(db), sessionRepo, new SqliteApiTokenRepository(db)))

    await send(admin, 'POST', '/admin/connections', input)
    await send(admin, 'POST', '/admin/connections', { ...input, releaseDate: '2099-01-01' })
    new SqliteXmasRepository(db).saveSystemSettings({ ...XMAS_SYSTEM_DEFAULTS, phase: 'live' })
  })

  it('refuses outsiders, non-admins and repeated words', async () => {
    expect((await send(sam, 'GET', '/admin/connections')).status).toBe(403)
    expect((await send(outsider, 'GET', '/connections')).status).toBe(403)
    const twice = [{ name: 'x', words: A }, ...GROUPS.slice(0, 3)]
    expect((await send(admin, 'POST', '/admin/connections', { ...input, groups: twice })).status).toBe(422)
  })

  it('sends 16 words and nothing about the groups', async () => {
    const list = await send(sam, 'GET', '/connections')
    expect(list.body.puzzles).toEqual([expect.objectContaining({ id: 1, newPuzzle: true })])
    const { body } = await send(sam, 'GET', '/connections/1')
    expect(body.puzzle.tiles).toHaveLength(16)
    expect(body.puzzle.found).toEqual([])
    expect(JSON.stringify(body)).not.toContain('Secret')
    expect(JSON.stringify(body)).not.toContain('Look up')
    expect((await send(sam, 'GET', '/connections/2')).status).toBe(404)
  })

  it('judges guesses, fails after four mistakes and allows a retry', async () => {
    const right = await guess(sam, 1, A)
    expect(right.body.result).toBe('right')
    expect(right.body.puzzle.found).toEqual([{ level: 0, name: 'Secret a', words: A }])
    expect(right.body.puzzle.tiles).toHaveLength(12)
    expect((await guess(sam, 1, A)).status).toBe(422)
    const near = [B[0], B[1], B[2], C[0]]
    expect((await guess(sam, 1, near)).body.result).toBe('one-away')
    expect((await guess(sam, 1, [...near].reverse())).status).toBe(409)
    expect((await guess(sam, 1, [B[0], B[1], C[0], C[1]])).body.result).toBe('wrong')
    await guess(sam, 1, [B[0], B[2], C[0], C[1]])
    const lost = await guess(sam, 1, [B[0], B[3], C[0], C[1]])
    expect(lost.body.puzzle).toMatchObject({ failed: true, mistakes: 4, clue: null })
    expect(JSON.stringify(lost.body)).not.toContain('Secret b')
    expect((await guess(sam, 1, B)).status).toBe(409)
    const again = await send(sam, 'POST', '/connections/1/retry')
    expect(again.body.puzzle).toMatchObject({ failed: false, mistakes: 0, found: [] })
    expect(again.body.puzzle.tiles).toHaveLength(16)
  })

  it('unlocks on solving, for the solver only before the share date', async () => {
    await send(admin, 'PUT', '/admin/game/settings', { startPercent: 80, shareFrom: '2099-01-01', shareDelayMinutes: 0 })
    for (const words of [A, B, C]) await guess(sam, 1, words)
    const done = await guess(sam, 1, D)
    expect(done.body.puzzle).toMatchObject({ solved: true, clue: 'Look up', solvedBy: ['Sam'] })
    expect((await send(kim, 'GET', '/connections/1')).body.puzzle).toMatchObject({ clue: null, solvedBy: ['Sam'] })
    await send(admin, 'PUT', '/admin/game/settings', { startPercent: 80, shareFrom: '2020-01-01', shareDelayMinutes: 0 })
    expect((await send(kim, 'GET', '/connections/1')).body.puzzle.clue).toBe('Look up')
  })

  it('lets the admin open a puzzle early, and records nothing while viewing as', async () => {
    await send(admin, 'POST', '/admin/connections/2/unlock', { userId: samId, what: 'puzzle' })
    expect((await send(sam, 'GET', '/connections/2')).status).toBe(200)
    expect((await send(admin, 'POST', `/connections/2/guesses?viewAs=${samId}`, { words: A })).status).toBe(403)
  })

  it('tracks per person and keeps guessed groups', async () => {
    const { body } = await send(admin, 'GET', '/admin/connections')
    const first = body.puzzles.find((p: any) => p.id === 1)
    expect(first.players.find((p: any) => p.userId === samId)).toMatchObject({ tries: 2, guesses: 9, mistakes: 4, solved: true })
    const swapped = [GROUPS[1], GROUPS[0], GROUPS[2], GROUPS[3]]
    expect((await send(admin, 'PUT', '/admin/connections/1', { ...input, groups: swapped })).status).toBe(409)
    expect((await send(admin, 'PUT', '/admin/connections/1', { ...input, unlock: 'Look down' })).status).toBe(200)
    const activity = await send(admin, 'GET', '/admin/activity')
    expect(activity.body.players.find((p: any) => p.userId === samId).days[0]).toMatchObject({ games: 1, guesses: 9, solves: 1 })
  })
})
