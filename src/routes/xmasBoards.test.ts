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
const MIXED = [A[0], A[1], B[0], B[1]]

describe('xmas puzzle leaderboards', () => {
  const { db, userRepo, sessionRepo, socialRepo } = setupTestDb()
  let app: Hono<AppEnv>
  let repo: SqliteXmasRepository
  let admin: string
  let sam: string
  let kim: string
  let outsider: string
  let samId: number
  let kimId: number

  const send = async (cookie: string, method: string, path: string, body?: unknown) => {
    const res = await app.request(path, {
      method,
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
    return { status: res.status, body: (await res.json()) as any }
  }
  const cookie = (userId: number) => `sid=${createTestSession(sessionRepo, userId)}`
  const word = async (who: string, date: string, guess: string) =>
    expect((await send(who, 'POST', `/words/${date}/guesses`, { guess })).status).toBe(201)
  const grid = async (who: string, id: number, words: string[]) =>
    expect((await send(who, 'POST', `/connections/${id}/guesses`, { words })).status).toBe(201)
  // Solve order must not depend on the clock's resolution.
  const stamp = (table: string, userId: number, at: string) =>
    db.prepare(`UPDATE ${table} SET created_at = ? WHERE user_id = ?`).run(at, userId)

  beforeAll(async () => {
    const owner = userRepo.upsert('owner@example.com', 'x')
    samId = userRepo.createUser('sam@example.com', 'x', 'Sam').id
    kimId = userRepo.createUser('kim@example.com', 'x', 'Kim').id
    const other = userRepo.createUser('other@example.com', 'x', 'Other').id
    const group = socialRepo.createGroup('Branams', null, owner.id)
    for (const id of [samId, kimId]) {
      db.prepare('INSERT OR IGNORE INTO group_members (group_id, user_id) VALUES (?, ?)').run(group.id, id)
    }
    ;[admin, sam, kim, outsider] = [owner.id, samId, kimId, other].map(cookie)

    repo = new SqliteXmasRepository(db)
    app = new Hono<AppEnv>()
    app.use('/*', createSessionMiddleware(sessionRepo))
    app.route('/', createXmasRouter(repo, sessionRepo, new SqliteApiTokenRepository(db)))
    repo.saveSystemSettings({ ...XMAS_SYSTEM_DEFAULTS, phase: 'live' })

    await send(admin, 'PUT', '/admin/words/2020-12-10', { word: 'snowy' })
    await send(admin, 'PUT', '/admin/words/2020-12-11', { word: 'holly' })
    await send(admin, 'PUT', '/admin/words/2099-12-12', { word: 'merry' })
    await send(admin, 'POST', '/admin/connections', { releaseDate: '2020-12-10', groups: GROUPS })
    await send(admin, 'POST', '/admin/connections', { releaseDate: '2099-01-01', groups: GROUPS })
    await send(admin, 'POST', '/admin/words/2099-12-12/unlock', { userId: 'family', what: 'puzzle' })

    // Sam solves snowy first with one mistake; Kim later with none. A future word too.
    await word(sam, '2020-12-10', 'books')
    await word(sam, '2020-12-10', 'snowy')
    await word(kim, '2020-12-10', 'snowy')
    await word(sam, '2099-12-12', 'merry')
    stamp('xmas_word_guesses', samId, '2020-12-10T10:00:00.000Z')
    stamp('xmas_word_guesses', kimId, '2020-12-10T11:00:00.000Z')

    // Kim solves the grid first with a mistake; Sam later, cleanly. Holly: nobody.
    await grid(kim, 1, MIXED)
    for (const words of [A, B, C, D]) await grid(kim, 1, words)
    for (const words of [A, B, C, D]) await grid(sam, 1, words)
    stamp('xmas_conn_guesses', kimId, '2020-12-10T10:00:00.000Z')
    stamp('xmas_conn_guesses', samId, '2020-12-10T11:00:00.000Z')

    // Two gifts under the tree and one that is not; Sam registers one of them and the other gift.
    const tags = repo.createTags(3)
    for (const [i, tag] of tags.entries()) {
      const gift = await send(admin, 'POST', '/admin/gifts', {
        publicId: tag,
        note: `gift ${i}`,
        status: i < 2 ? 'under_tree' : 'wrapped',
      })
      expect(gift.status).toBe(201)
    }
    for (const tag of [tags[0], tags[2]]) await send(sam, 'POST', '/scans', { publicId: tag })
  })

  it('gives no first or fewest to a solve that came after a failed try', async () => {
    await send(admin, 'PUT', '/admin/words/2020-12-09', { word: 'sleds' })
    const board = async () => (await send(sam, 'GET', '/boards')).body.words.players
    const before = await board()
    const of = (players: any[], name: string) => players.find((p) => p.name === name)
    for (let i = 0; i < 6; i++) await word(kim, '2020-12-09', 'books')
    expect((await send(kim, 'POST', '/words/2020-12-09/retry')).status).toBe(201)
    await word(kim, '2020-12-09', 'sleds')
    let after = await board()
    expect(of(after, 'Kim')).toEqual({ ...of(before, 'Kim'), solved: of(before, 'Kim').solved + 1 })
    // A later solver without a failed try takes both, despite more mistakes than none.
    await word(sam, '2020-12-09', 'books')
    await word(sam, '2020-12-09', 'sleds')
    after = await board()
    expect(of(after, 'Sam')).toEqual({
      name: 'Sam',
      solved: of(before, 'Sam').solved + 1,
      firsts: of(before, 'Sam').firsts + 1,
      fewest: of(before, 'Sam').fewest + 1,
    })
    await send(admin, 'DELETE', '/admin/words/2020-12-09')
  })

  it('counts each game over its released puzzles, with first solve and fewest mistakes', async () => {
    const { status, body } = await send(sam, 'GET', '/boards')
    expect(status).toBe(200)
    expect(body.words).toEqual({
      released: 2,
      players: [
        { name: 'Sam', solved: 1, firsts: 1, fewest: 0 },
        { name: 'Kim', solved: 1, firsts: 0, fewest: 1 },
      ],
    })
    expect(body.connections).toEqual({
      released: 1,
      players: [
        { name: 'Kim', solved: 1, firsts: 1, fewest: 0 },
        { name: 'Sam', solved: 1, firsts: 0, fewest: 1 },
      ],
    })
    expect(JSON.stringify(body)).not.toMatch(/snowy|holly|Secret|gift /)
  })

  it('gives overall percents of games and of gifts under the tree', async () => {
    const { body } = await send(kim, 'GET', '/boards')
    expect(body.overall).toEqual([
      { name: 'Sam', games: 66, gifts: 50 },
      { name: 'Kim', games: 66, gifts: 0 },
    ])
  })

  it('follows the phase, the family and view-as', async () => {
    expect((await send(outsider, 'GET', '/boards')).status).toBe(403)
    expect((await send(admin, 'GET', `/boards?viewAs=${samId}`)).status).toBe(200)
    repo.saveSystemSettings({ ...XMAS_SYSTEM_DEFAULTS, phase: 'prelaunch' })
    expect((await send(sam, 'GET', '/boards')).status).toBe(403)
    expect((await send(admin, 'GET', `/boards?viewAs=${samId}`)).status).toBe(403)
    repo.saveSystemSettings({ ...XMAS_SYSTEM_DEFAULTS, phase: 'live' })
  })
})
