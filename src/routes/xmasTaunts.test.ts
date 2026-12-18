import { describe, it, expect, beforeAll } from 'vitest'
import { Hono } from 'hono'
import { setupTestDb, createTestSession } from '../test-utils/db'
import { SqliteXmasRepository } from '../repositories/sqlite/xmas.repository'
import { SqliteApiTokenRepository } from '../repositories/sqlite/apiToken.repository'
import { createXmasRouter } from './xmas'
import { createSessionMiddleware } from '../middleware/auth'
import { XMAS_DEFAULT_TAUNTS, type XmasTaunts } from '../utils/xmasTaunts'
import type { AppEnv } from '../types'

describe('xmas taunts', () => {
  const { db, userRepo, sessionRepo, socialRepo } = setupTestDb()
  const repo = new SqliteXmasRepository(db)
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

  const loaded: XmasTaunts = structuredClone(XMAS_DEFAULT_TAUNTS)
  loaded.words.levels[5] = ['Last chance, meatbag.', 'So close to failing.']
  loaded.connections.mistakes[3] = ['Game over, human.']

  beforeAll(() => {
    const owner = userRepo.upsert('owner@example.com', 'x')
    const samId = userRepo.createUser('sam@example.com', 'x', 'Sam').id
    const group = socialRepo.createGroup('Branams', null, owner.id)
    db.prepare('INSERT OR IGNORE INTO group_members (group_id, user_id) VALUES (?, ?)').run(group.id, samId)
    admin = `sid=${createTestSession(sessionRepo, owner.id)}`
    sam = `sid=${createTestSession(sessionRepo, samId)}`
    app = new Hono<AppEnv>()
    app.use('*', createSessionMiddleware(sessionRepo))
    app.route('/', createXmasRouter(repo, sessionRepo, new SqliteApiTokenRepository(db)))
    repo.saveSystemSettings({ ...repo.getSystemSettings(), phase: 'live' })
  })

  it('is admin only', async () => {
    expect((await send(sam, 'GET', '/admin/taunts')).status).toBe(403)
    expect((await send(sam, 'PUT', '/admin/taunts', loaded)).status).toBe(403)
  })

  it('reads the built-in lines until others are loaded', async () => {
    expect((await send(admin, 'GET', '/admin/taunts')).body).toEqual(XMAS_DEFAULT_TAUNTS)
  })

  it('refuses a document with a missing level, an empty set or an unknown key', async () => {
    const short = { ...loaded, words: { ...loaded.words, levels: loaded.words.levels.slice(1) } }
    const empty = { ...loaded, words: { ...loaded.words, solved: [] } }
    const extra = { ...loaded, hangman: {} }
    for (const body of [short, empty, extra, {}]) {
      const res = await send(admin, 'PUT', '/admin/taunts', body)
      expect(res.status).toBe(422)
      expect(typeof res.body.error).toBe('string')
    }
    expect(repo.getTaunts()).toEqual(XMAS_DEFAULT_TAUNTS)
  })

  it('replaces the lines, keeping their order, and both games send them, trials too', async () => {
    expect((await send(admin, 'PUT', '/admin/taunts', loaded)).body).toEqual(loaded)
    expect((await send(admin, 'GET', '/admin/taunts')).body).toEqual(loaded)

    await send(admin, 'PUT', '/admin/words/2020-12-01', { word: 'there' })
    const groups = ['abcd', 'efgh', 'ijkl', 'mnop'].map((letters) => ({ name: letters, words: [...letters] }))
    const grid = await send(admin, 'POST', '/admin/connections', {
      releaseDate: '2020-12-01',
      needsStart: false,
      unlock: null,
      retryMinutes: 0,
      groups,
    })
    const { id } = grid.body.puzzles[0]

    expect((await send(sam, 'GET', '/words/2020-12-01')).body.puzzle.taunts).toEqual(loaded.words)
    expect((await send(sam, 'GET', `/connections/${id}`)).body.puzzle.taunts).toEqual(loaded.connections)
    const word = await send(admin, 'POST', '/admin/words/2020-12-01/trial', { guesses: [] })
    expect(word.body.puzzle.taunts).toEqual(loaded.words)
    const conn = await send(admin, 'POST', `/admin/connections/${id}/trial`, { guesses: [] })
    expect(conn.body.puzzle.taunts).toEqual(loaded.connections)
  })

  it('keeps the lines through a play-history reset', () => {
    repo.resetHistory({ userId: null, item: null, kinds: ['scans', 'words', 'connections', 'clues', 'unlocks', 'visits', 'opened'] })
    expect(repo.getTaunts()).toEqual(loaded)
  })
})
