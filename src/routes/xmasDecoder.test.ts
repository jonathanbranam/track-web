import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { Hono } from 'hono'
import { setupTestDb, createTestSession } from '../test-utils/db'
import { SqliteXmasRepository } from '../repositories/sqlite/xmas.repository'
import { SqliteApiTokenRepository } from '../repositories/sqlite/apiToken.repository'
import { createXmasRouter } from './xmas'
import { createSessionMiddleware } from '../middleware/auth'
import { XMAS_DECODER } from '../utils/xmasDecoder'
import { snowClueId } from './xmasClueList'
import type { AppEnv } from '../types'

describe('xmas decoder', () => {
  const { db, userRepo, sessionRepo, socialRepo } = setupTestDb()
  const repo = new SqliteXmasRepository(db)
  const DAY = XMAS_DECODER.day
  const cards = XMAS_DECODER.letters.map((_, i) => i)
  const GROUPS = ['a', 'b', 'c', 'd'].map((g) => ({ name: g, words: [1, 2, 3, 4].map((n) => `${g}${n}`) }))
  let app: Hono<AppEnv>
  let admin: string
  let sam: string
  let kim: string
  let outsider: string
  let samId: number
  let kimId: number

  const get = async (cookie: string, path: string) => {
    const res = await app.request(path, { headers: { Cookie: cookie } })
    return { status: res.status, body: (await res.json()) as any }
  }

  const solveWord = (userId: number) => repo.words.addGuess(repo.words.getWord(DAY)!.id, userId, repo.words.getWord(DAY)!.word)
  const solveGrid = (userId: number) => {
    const { id } = repo.connections.listPuzzles()[0]
    GROUPS.forEach((g, level) => repo.connections.addGuess(id, userId, g.words, level))
  }
  const solveFlake = (userId: number) => repo.snowflakes.addFind(DAY, userId, 'sleigh')

  // Closed: the status names nothing, and every card is refused without its letter.
  const closed = async (cookie: string, query = '') => {
    expect(await get(cookie, `/decoder${query}`)).toEqual({ status: 200, body: { open: false } })
    for (const card of [...cards, 9]) {
      expect(await get(cookie, `/decoder/${card}${query}`)).toEqual({ status: 403, body: { error: 'Not open yet' } })
    }
  }

  beforeAll(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(`${DAY}T15:00:00Z`))
    const owner = userRepo.upsert('owner@example.com', 'x')
    samId = userRepo.createUser('sam@example.com', 'x', 'Sam').id
    kimId = userRepo.createUser('kim@example.com', 'x', 'Kim').id
    const outsiderId = userRepo.createUser('out@example.com', 'x', 'Out').id
    const group = socialRepo.createGroup('Branams', null, owner.id)
    for (const id of [samId, kimId]) {
      db.prepare('INSERT OR IGNORE INTO group_members (group_id, user_id) VALUES (?, ?)').run(group.id, id)
    }
    const session = (id: number) => `sid=${createTestSession(sessionRepo, id)}`
    admin = session(owner.id)
    sam = session(samId)
    kim = session(kimId)
    outsider = session(outsiderId)
    app = new Hono<AppEnv>()
    app.use('*', createSessionMiddleware(sessionRepo))
    app.route('/', createXmasRouter(repo, sessionRepo, new SqliteApiTokenRepository(db)))
    repo.saveSystemSettings({ ...repo.getSystemSettings(), phase: 'live' })

    repo.words.saveWord({ date: DAY, word: 'piano', unlock: 'x', rudyLies: false })
    repo.connections.savePuzzle(null, { releaseDate: DAY, needsStart: false, unlock: 'x', retryMinutes: 0, groups: GROUPS, brokenWord: null })
    repo.snowflakes.savePuzzle({ date: DAY, letters: 'sleight', centre: 'l', words: ['sleigh'], clues: [], goal: null, accepted: ['sleigh'], unlock: 'x' })
  })
  afterAll(() => vi.useRealTimers())

  it('is open to the admin, one letter to a response', async () => {
    const grids = repo.connections.listPuzzles().map((p) => p.id)
    expect((await get(admin, '/decoder')).body).toEqual({ open: true, cards: XMAS_DECODER.cards, day: DAY, grids })
    for (const card of cards) {
      expect((await get(admin, `/decoder/${card}`)).body).toEqual({ letter: XMAS_DECODER.letters[card] })
    }
    expect((await get(admin, `/decoder/${cards.length}`)).status).toBe(404)
  })

  it('is refused until the player has solved all three of the day', async () => {
    await closed(sam)
    // Another player's solves do not count.
    solveWord(kimId)
    solveGrid(kimId)
    solveFlake(kimId)
    await closed(sam)
    solveWord(samId)
    solveGrid(samId)
    await closed(sam)
    await closed(admin, `?viewAs=${samId}`)
    await closed(outsider)
  })

  it('opens for the player who has, and in View As shows what that player has', async () => {
    expect((await get(kim, '/decoder')).body.open).toBe(true)
    expect((await get(kim, '/decoder/0')).body).toEqual({ letter: XMAS_DECODER.letters[0] })
    expect((await get(admin, `/decoder?viewAs=${kimId}`)).body.open).toBe(true)
    // A player's ?viewAs= is ignored.
    await closed(sam, `?viewAs=${kimId}`)
    solveFlake(samId)
    expect((await get(sam, '/decoder')).body.open).toBe(true)
    expect((await get(sam, '/decoder/5')).status).toBe(200)
  })

  it('closes to a player who has solved the puzzle that uses it, and only to them', async () => {
    const puzzle = (clues: { source: 'word' | 'connections' | 'snowflake'; id: number }[]) => ({
      name: 'Code', note: '', clues, solution: { type: 'admin' as const }, opening: { always: true, at: null, after: null },
    })
    // Linked to no puzzle: solving some other puzzle leaves it open.
    const id = repo.mysteries.save(null, puzzle([]))
    repo.mysteries.mark(id, [samId], new Date().toISOString())
    expect((await get(sam, '/decoder')).body.open).toBe(true)
    repo.mysteries.unmark(id, [samId])

    repo.mysteries.save(id, puzzle([
      { source: 'word', id: repo.words.getWord(DAY)!.id },
      { source: 'connections', id: repo.connections.listPuzzles()[0].id },
      { source: 'snowflake', id: snowClueId(DAY) },
    ]))
    expect((await get(sam, '/decoder')).body.open).toBe(true)
    repo.mysteries.mark(id, [samId], new Date().toISOString())
    await closed(sam)
    await closed(admin, `?viewAs=${samId}`)
    expect((await get(kim, '/decoder')).body.open).toBe(true)
    expect((await get(admin, '/decoder')).body.open).toBe(true)
    repo.mysteries.delete(id)
  })

  it('is closed to players while the games are not on', async () => {
    repo.saveSystemSettings({ ...repo.getSystemSettings(), phase: 'opening' })
    expect((await get(sam, '/decoder')).status).toBe(403)
    expect((await get(sam, '/decoder/0')).body).toEqual({ error: 'Not open yet' })
    expect((await get(admin, '/decoder')).body.open).toBe(true)
  })
})
