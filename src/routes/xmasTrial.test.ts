import { describe, it, expect, beforeAll } from 'vitest'
import { Hono } from 'hono'
import { setupTestDb, createTestSession } from '../test-utils/db'
import { SqliteXmasRepository } from '../repositories/sqlite/xmas.repository'
import { SqliteApiTokenRepository } from '../repositories/sqlite/apiToken.repository'
import { createXmasRouter } from './xmas'
import { createSessionMiddleware } from '../middleware/auth'
import type { AppEnv } from '../types'

const GROUPS = ['a', 'b', 'c', 'd'].map((g) => ({ name: `Secret ${g}`, words: [1, 2, 3, 4].map((n) => `${g}word${n}`) }))
const [A, B, C, D] = GROUPS.map((g) => g.words)
const WRONG = [0, 1, 2, 3].map((n) => [A[n], B[n], C[n], D[n]])

// The game phase is left at Pre-launch and both puzzles are far in the future.
describe('admin trial games', () => {
  const { db, userRepo, sessionRepo, socialRepo } = setupTestDb()
  let app: Hono<AppEnv>
  let admin: string
  let sam: string

  const send = async (cookie: string, method: string, path: string, body?: unknown) => {
    const res = await app.request(path, {
      method,
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
    return { status: res.status, body: (await res.json()) as any }
  }
  const word = (guesses: string[], cookie = admin) => send(cookie, 'POST', '/admin/words/2099-12-11/trial', { guesses })
  const grid = (guesses: (string[] | null)[], cookie = admin) =>
    send(cookie, 'POST', '/admin/connections/1/trial', { guesses })
  const snapshot = () => {
    const tables = db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE 'xmas%'").all() as { name: string }[]
    expect(tables.length).toBeGreaterThan(10)
    return Object.fromEntries(tables.map((t) => [t.name, db.prepare(`SELECT * FROM ${t.name}`).all()]))
  }

  const wordBody = { word: 'holly', unlock: 'Look up' }
  const gridBody = { releaseDate: '2099-01-01', unlock: 'Look down', retryMinutes: 60, groups: GROUPS }

  beforeAll(async () => {
    const owner = userRepo.upsert('owner@example.com', 'x')
    const samId = userRepo.createUser('sam@example.com', 'x', 'Sam').id
    const group = socialRepo.createGroup('Branams', null, owner.id)
    db.prepare('INSERT OR IGNORE INTO group_members (group_id, user_id) VALUES (?, ?)').run(group.id, samId)
    ;[admin, sam] = [owner.id, samId].map((id) => `sid=${createTestSession(sessionRepo, id)}`)

    app = new Hono<AppEnv>()
    app.use('/*', createSessionMiddleware(sessionRepo))
    app.route('/', createXmasRouter(new SqliteXmasRepository(db), sessionRepo, new SqliteApiTokenRepository(db)))

    await send(admin, 'PUT', '/admin/words/2099-12-11', wordBody)
    await send(admin, 'POST', '/admin/connections', gridBody)
  })

  it('refuses anyone but the admin, and tells them nothing', async () => {
    for (const res of [await word(['holly'], sam), await grid([A], sam)]) {
      expect(res.status).toBe(403)
      expect(JSON.stringify(res.body)).not.toMatch(/holly|Secret|Look|word1/)
    }
  })

  it('plays a word through, solved, failed and again, writing nothing', async () => {
    const before = snapshot()
    const start = await word([])
    expect(start.body.puzzle).toMatchObject({ length: 5, guesses: [], playable: true, over: false, clue: null })
    expect(JSON.stringify(start.body)).not.toMatch(/holly|Look up/)
    expect((await word(['zzzzz'])).status).toBe(422)

    const solved = await word(['books', 'holly'])
    expect(solved.body.puzzle).toMatchObject({ solved: true, over: true, clue: 'Look up', solvedBy: [] })
    expect((await word(['holly', 'books'])).status).toBe(409)

    const failed = await word(Array(6).fill('books'))
    expect(failed.body.puzzle).toMatchObject({ solved: false, over: true, clue: null })
    expect((await word([])).body.puzzle.guesses).toEqual([])

    expect(snapshot()).toEqual(before)
    expect((await send(admin, 'PUT', '/admin/words/2099-12-11', wordBody)).status).toBe(200)
  })

  it('plays a grid through, failed, retried and solved, writing nothing', async () => {
    const before = snapshot()
    const start = await grid([])
    expect(start.body.puzzle).toMatchObject({ found: [], mistakes: 0, playable: true, clue: null })
    expect(start.body.puzzle.tiles).toHaveLength(16)
    expect(JSON.stringify(start.body)).not.toMatch(/Secret|Look down/)
    expect((await grid([null])).status).toBe(409)

    const failed = await grid(WRONG)
    expect(failed.body.puzzle).toMatchObject({ failed: true, mistakes: 4, solved: false })
    expect(Date.parse(failed.body.puzzle.retryAt)).toBeGreaterThan(Date.now())
    expect((await grid([...WRONG, A])).status).toBe(409)

    const retried = await grid([...WRONG, null])
    expect(retried.body.puzzle).toMatchObject({ failed: false, mistakes: 0, found: [] })
    expect((await grid([[A[0], A[1], A[2], B[0]]])).body.result).toBe('one-away')

    const solved = await grid([...WRONG, null, A, B, C, D])
    expect(solved.body).toMatchObject({ result: 'right', puzzle: { solved: true, clue: 'Look down', solvedBy: [] } })

    expect(snapshot()).toEqual(before)
    expect((await send(admin, 'PUT', '/admin/connections/1', gridBody)).status).toBe(200)
  })
})
