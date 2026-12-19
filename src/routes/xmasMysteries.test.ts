import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest'
import Database from 'better-sqlite3'
import { Hono } from 'hono'
import { migrate } from '../db'
import { setupTestDb, createTestSession } from '../test-utils/db'
import { SqliteXmasRepository } from '../repositories/sqlite/xmas.repository'
import { SqliteApiTokenRepository } from '../repositories/sqlite/apiToken.repository'
import { createXmasRouter } from './xmas'
import { createSessionMiddleware } from '../middleware/auth'
import { XMAS_SYSTEM_DEFAULTS } from '../utils/xmasSystem'
import type { AppEnv } from '../types'

const MIGRATION = '0075_xmas_mysteries'
// Later ones that need its tables, held back with it.
const NEEDS_IT = ['0077_xmas_step_opens_after', '0082_xmas_mystery_opening']
const solveRows = (db: Database.Database) =>
  db.prepare('SELECT user_id AS userId, solved_at AS solvedAt, how FROM xmas_mystery_solves ORDER BY mystery_id, user_id').all()

describe('the migration that makes Puzzle 1', () => {
  const puzzles = (db: Database.Database) => db.prepare('SELECT name, solution_type AS type FROM xmas_mysteries').all()

  it('runs on an empty database', () => {
    const db = new Database(':memory:')
    migrate(db)
    expect(puzzles(db)).toEqual([{ name: 'How to register gifts', type: 'scan' }])
    expect(solveRows(db)).toEqual([])
  })

  it('records each family member at their first scan, and nobody else', () => {
    const db = new Database(':memory:')
    // Everything before it first, so there are scans for it to find.
    db.exec('CREATE TABLE schema_migrations (id TEXT NOT NULL PRIMARY KEY, applied_at TEXT)')
    for (const id of [MIGRATION, ...NEEDS_IT]) db.prepare('INSERT INTO schema_migrations (id) VALUES (?)').run(id)
    migrate(db)
    const user = db.prepare('INSERT INTO users (id, email, password_hash) VALUES (?, ?, ?)')
    for (const id of [1, 2, 3, 4, 5]) user.run(id, `u${id}@example.com`, 'x')
    db.prepare(`INSERT INTO groups (id, name, created_by_user_id) VALUES (1, 'Branams', 1)`).run()
    // 4 has not scanned; 5 is not family.
    for (const id of [1, 2, 3, 4]) db.prepare('INSERT INTO group_members (group_id, user_id) VALUES (1, ?)').run(id)
    const repo = new SqliteXmasRepository(db)
    const [a, b] = repo.createTags(2)
    const gifts = [a, b].map((tag) => {
      const made = repo.createGift(tag, null, null, null)
      if (!made.ok) throw new Error('no gift')
      return made.gift.id
    })
    const scan = db.prepare('INSERT INTO xmas_scans (gift_id, user_id, scanned_at) VALUES (?, ?, ?)')
    scan.run(gifts[0], 1, '2026-12-01T00:00:00.000Z')
    scan.run(gifts[0], 2, '2026-12-05T10:00:00.000Z')
    scan.run(gifts[1], 2, '2026-12-03T10:00:00.000Z')
    scan.run(gifts[1], 3, '2026-12-06T10:00:00.000Z')
    scan.run(gifts[1], 5, '2026-12-02T10:00:00.000Z')

    db.prepare('DELETE FROM schema_migrations WHERE id IN (?, ?, ?)').run(MIGRATION, ...NEEDS_IT)
    migrate(db)
    expect(solveRows(db)).toEqual([
      { userId: 2, solvedAt: '2026-12-03T10:00:00.000Z', how: 'scan' },
      { userId: 3, solvedAt: '2026-12-06T10:00:00.000Z', how: 'scan' },
    ])
  })
})

describe('story puzzles', () => {
  const { db, userRepo, sessionRepo, socialRepo } = setupTestDb()
  const repo = () => new SqliteXmasRepository(db)
  let app: Hono<AppEnv>
  let admin: string
  let sam: string
  let kim: string
  let samId: number
  let kimId: number
  let gift: string
  let tags: string[]
  let tagPuzzle: number
  let word: { source: 'word'; id: number }
  let timed: { source: 'hunt'; id: number }
  let reward: { source: 'tag'; id: number }
  let second: number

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
  const game = (who: string) => ok(who, 'GET', '/game')
  const open = async (who: string) => (await game(who)).received.map((c: any) => c.label).sort()
  const at = (time: string) => vi.setSystemTime(new Date(time))
  const adminPuzzle = async (id: number) => (await ok(admin, 'GET', '/admin/mysteries')).puzzles.find((p: any) => p.id === id)
  const solvedBy = async (id: number) => (await adminPuzzle(id)).players.filter((p: any) => p.solvedAt).map((p: any) => p.name)

  beforeAll(async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    at('2026-12-15T12:00:00Z')
    const owner = userRepo.upsert('owner@example.com', 'x')
    samId = userRepo.createUser('sam@example.com', 'x', 'Sam').id
    kimId = userRepo.createUser('kim@example.com', 'x', 'Kim').id
    const group = socialRepo.createGroup('Branams', null, owner.id)
    for (const id of [samId, kimId]) {
      db.prepare('INSERT OR IGNORE INTO group_members (group_id, user_id) VALUES (?, ?)').run(group.id, id)
    }
    ;[admin, sam, kim] = [owner.id, samId, kimId].map(cookie)

    app = new Hono<AppEnv>()
    app.use('/*', createSessionMiddleware(sessionRepo))
    app.route('/', createXmasRouter(repo(), sessionRepo, new SqliteApiTokenRepository(db)))
    repo().saveSystemSettings({ ...XMAS_SYSTEM_DEFAULTS, phase: 'live' })

    gift = repo().createTags(1)[0]
    repo().createGift(gift, 'Kim', 'SECRET robot', 'gold stars', { status: 'under_tree' })
    await ok(admin, 'PUT', '/admin/words/2026-12-13', { word: 'holly', unlock: 'Under the stairs' })
    const clue = await ok(admin, 'POST', '/admin/game/clues', {
      kind: 'timed', label: 'timed', releaseAt: '2026-12-15T06:00', text: 'Timed text',
    })
    timed = { source: 'hunt', id: clue.clues.at(-1).id }
    word = { source: 'word', id: repo().words.listWords()[0].id }

    tags = [repo().createClueTag(), repo().createClueTag()]
    tagPuzzle = (
      await ok(admin, 'POST', '/admin/tag-puzzles', {
        name: 'Stars',
        launchAt: '2026-12-15T00:00',
        tags: [
          { publicId: tags[0], correct: true, message: 'Well done, friend.' },
          { publicId: tags[1], correct: false, message: 'Ha ha.' },
        ],
      })
    ).id
    reward = { source: 'tag', id: repo().tags.listPuzzles()[0].tags[0].id }
  })

  afterAll(() => {
    vi.useRealTimers()
  })

  it('records Puzzle 1 at the first scan, once, for that player alone', async () => {
    await ok(admin, 'POST', '/scans', { publicId: gift })
    await ok(sam, 'POST', '/words/2026-12-13/guesses', { guess: 'holly' })
    await ok(admin, 'PUT', '/admin/words/2026-12-13/used', { used: true })
    await ok(admin, 'PUT', '/admin/mysteries/1', { name: 'How to register gifts', clues: [word] })
    expect(await solvedBy(1)).toEqual([])
    expect((await game(sam)).solved).toEqual([])
    // Linked to a puzzle, the family-wide used mark no longer shows.
    expect((await game(sam)).received.find((c: any) => c.source === 'word').used).toBe(false)

    at('2026-12-15T13:00:00Z')
    await ok(sam, 'POST', '/scans', { publicId: gift })
    at('2026-12-16T13:00:00Z')
    await ok(sam, 'POST', '/scans', { publicId: gift })
    expect(solveRows(db)).toEqual([{ userId: samId, solvedAt: '2026-12-15T13:00:00.000Z', how: 'scan' }])
    expect((await game(sam)).solved).toEqual([{ id: 1, name: 'How to register gifts', solvedAt: '2026-12-15T13:00:00.000Z', alsoSolvedBy: [] }])
  })

  it('moves the clue to the solved puzzle for the solver only', async () => {
    expect(await open(sam)).toEqual(['From ELF, Dec 15'])
    const page = await ok(sam, 'GET', '/solved/1')
    expect(page).toMatchObject({ name: 'How to register gifts', solvedAt: '2026-12-15T13:00:00.000Z', reward: [] })
    expect(page.clues).toMatchObject([{ label: 'From the password, Dec 13', text: 'Under the stairs', isNew: false, used: false }])

    await ok(admin, 'POST', '/admin/words/2026-12-13/unlock', { userId: kimId, what: 'clue' })
    expect(await open(kim)).toEqual(['From ELF, Dec 15', 'From the password, Dec 13'])
    expect((await game(kim)).solved).toEqual([])
  })

  it('says nothing of an unsolved puzzle, nor which puzzle an open clue is for', async () => {
    // Linking open clues to a puzzle changes nothing in what their holder is sent.
    const before = await game(kim)
    expect(before.received.length).toBeGreaterThan(0)
    second = (
      await ok(admin, 'POST', '/admin/mysteries', {
        name: 'SECRET star',
        note: 'SECRET note',
        solution: { type: 'tag', id: tagPuzzle },
        clues: [word, timed],
      })
    ).id
    expect(await game(kim)).toEqual(before)
    for (const path of ['/game', '/words', '/scans', '/words/2026-12-13']) {
      expect(JSON.stringify(await ok(kim, 'GET', path))).not.toMatch(/SECRET|How to register|myster/i)
    }
    const hidden = await send(kim, 'GET', `/solved/${second}`)
    expect(hidden).toEqual(await send(kim, 'GET', '/solved/999'))
    expect(hidden.status).toBe(404)
  })

  it('keeps a clue of two puzzles open until both are solved, and puts it on both', async () => {
    // Sam solved Puzzle 1, not yet the second: the clue of both is open again.
    expect(await open(sam)).toEqual(['From ELF, Dec 15', 'From the password, Dec 13'])
    expect((await ok(sam, 'GET', '/solved/1')).clues).toHaveLength(1)

    at('2026-12-19T12:00:00Z')
    await ok(sam, 'POST', `/clue-tags/${tags[0]}`)
    expect((await game(sam)).solved.map((p: any) => p.name)).toEqual(['SECRET star', 'How to register gifts'])
    const page = await ok(sam, 'GET', `/solved/${second}`)
    expect(page.solvedAt).toBe('2026-12-19T12:00:00.000Z')
    expect(page.clues.map((c: any) => c.label).sort()).toEqual(['From ELF, Dec 15', 'From the password, Dec 13'])
    expect(page.reward).toMatchObject([{ text: 'Well done, friend.' }])
    // The reward, linked to no puzzle, stays open too.
    expect(await open(sam)).toEqual(['From a hidden clue'])
    await ok(admin, 'PUT', `/admin/mysteries/${second}`, { name: 'SECRET star', clues: [word, timed, reward] })
    expect(await open(sam)).toEqual([])
    expect((await ok(sam, 'GET', `/solved/${second}`)).reward).toHaveLength(1)
  })

  it('does not call a clue NEW that goes straight to a solved puzzle', async () => {
    await ok(admin, 'PUT', '/admin/words/2026-12-13/used', { used: false })
    await ok(kim, 'POST', `/clue-tags/${tags[0]}`)
    await ok(kim, 'POST', '/scans', { publicId: gift })
    expect((await ok(kim, 'GET', '/words')).puzzles[0].newClue).toBe(false)
    expect((await game(kim)).received.some((c: any) => c.isNew)).toBe(false)
    expect((await game(kim)).clues.some((c: any) => c.isNew)).toBe(false)
  })

  it('fills in earlier solves of a puzzle made afterwards', async () => {
    const made = await ok(admin, 'POST', '/admin/mysteries', { name: 'Late', solution: { type: 'tag', id: tagPuzzle } })
    const players = made.puzzles.find((p: any) => p.id === made.id).players
    expect(players.find((p: any) => p.name === 'Sam')).toMatchObject({ solvedAt: '2026-12-19T12:00:00.000Z', how: 'tag' })
    await ok(admin, 'DELETE', `/admin/mysteries/${made.id}`)
  })

  it('takes a solved step and the admin mark as solutions, and undoes only the mark', async () => {
    const clue = await ok(admin, 'POST', '/admin/game/clues', {
      kind: 'step', label: 'step', prompt: 'Which tree?', answer: 'Spruce', text: 'Step reward',
    })
    const step = clue.clues.at(-1).id
    const { id } = await ok(admin, 'POST', '/admin/mysteries', { name: 'Tree', solution: { type: 'step', id: step } })
    const answered = await ok(sam, 'POST', `/game/clues/${step}/answer`, { answer: 'spruce' })
    expect(answered.game.solved[0].name).toBe('Tree')
    expect((await ok(sam, 'GET', `/solved/${id}`)).reward).toMatchObject([{ text: 'Step reward' }])

    await ok(admin, 'POST', `/admin/mysteries/${id}/solved`, { userId: 'family' })
    expect((await adminPuzzle(id)).players.map((p: any) => [p.name, p.how])).toEqual([['Kim', 'admin'], ['Sam', 'step']])
    await ok(admin, 'DELETE', `/admin/mysteries/${id}/solved/family`)
    expect(await solvedBy(id)).toEqual(['Sam'])
    await ok(admin, 'DELETE', `/admin/mysteries/${id}`)
  })

  it('shows an open puzzle by number and solvers, only by date and earlier puzzle', async () => {
    const open = async (who: string) => (await game(who)).openPuzzles
    const make = async (opening: unknown) =>
      (await ok(admin, 'POST', '/admin/mysteries', { name: 'SECRET next', note: 'SECRET note', clues: [word], opening })).id
    const set = (id: number, opening?: unknown) => ok(admin, 'PUT', `/admin/mysteries/${id}`, { name: 'SECRET next', opening })
    const mark = (id: number, userId: number) => ok(admin, 'POST', `/admin/mysteries/${id}/solved`, { userId })
    at('2026-12-19T12:00:00Z')
    // The migration opened Puzzle 1 only; Sam has solved it, and here Kim has not.
    db.prepare('DELETE FROM xmas_scans WHERE user_id = ?').run(kimId)
    db.prepare('DELETE FROM xmas_mystery_solves WHERE mystery_id = 1 AND user_id = ?').run(kimId)
    expect(await open(sam)).toEqual([])
    expect(await open(kim)).toEqual([{ number: 1, solvedBy: ['Sam'] }])

    // Unset never shows, whatever else is solved or opened.
    const unset = await make(undefined)
    await ok(kim, 'POST', '/words/2026-12-13/guesses', { guess: 'holly' })
    await ok(kim, 'POST', `/clue-tags/${tags[0]}`)
    expect(await open(kim)).toEqual([{ number: 1, solvedBy: ['Sam'] }])

    const timedId = await make({ at: '2026-12-19T08:00' })
    const number = async (id: number) => (await adminPuzzle(id)).number
    const shows = async (who: string, id: number) => {
      const n = await number(id)
      return (await open(who)).some((p: any) => p.number === n)
    }
    expect(await shows(kim, timedId)).toBe(false)
    at('2026-12-19T13:00:00Z')
    expect(await shows(kim, timedId)).toBe(true)

    const after = await make({ after: timedId })
    const both = await make({ at: '2026-12-20T06:00', after: timedId })
    expect(await shows(sam, after)).toBe(false)
    await mark(timedId, samId)
    expect(await shows(sam, timedId)).toBe(false)
    expect(await shows(sam, after)).toBe(true)
    expect(await shows(kim, after)).toBe(false)
    expect(await shows(sam, both)).toBe(false)
    at('2026-12-20T11:00:00Z')
    expect(await shows(sam, both)).toBe(true)
    expect(await shows(kim, both)).toBe(false)

    // Another's solve adds the name and unlocks nothing.
    const before = (await open(kim)).length
    await mark(both, samId)
    expect(await open(kim)).toHaveLength(before)
    expect((await open(kim)).find((p: any) => p.number === 1)).toEqual({ number: 1, solvedBy: ['Sam'] })
    await mark(timedId, kimId)
    expect((await game(kim)).solved.find((p: any) => p.id === timedId).alsoSolvedBy).toEqual(['Sam'])
    expect((await ok(kim, 'GET', `/solved/${timedId}`)).alsoSolvedBy).toEqual(['Sam'])
    expect(JSON.stringify((await game(kim)).openPuzzles)).not.toMatch(/SECRET/)
    expect((await send(kim, 'GET', `/solved/${after}`)).status).toBe(404)

    // Left out keeps it, null clears it, and only an earlier puzzle may be required.
    await set(after)
    expect((await adminPuzzle(after)).opening).toEqual({ always: false, at: null, after: timedId })
    await set(after, null)
    expect((await adminPuzzle(after)).opening).toEqual({ always: false, at: null, after: null })
    for (const bad of [after, both, 999]) {
      expect((await send(admin, 'PUT', `/admin/mysteries/${after}`, { name: 'x', opening: { after: bad } })).status).toBe(422)
    }

    // A deleted requirement keeps it closed, and stays on a resave.
    await ok(admin, 'DELETE', `/admin/mysteries/${timedId}`)
    expect((await adminPuzzle(both)).openingLost).toBe(true)
    await set(both, (await adminPuzzle(both)).opening)
    expect(await shows(sam, both)).toBe(false)
    for (const id of [unset, after, both]) await ok(admin, 'DELETE', `/admin/mysteries/${id}`)
  })

  it('records nothing for View As', async () => {
    const before = solveRows(db)
    const { id } = await ok(admin, 'POST', '/admin/mysteries', { name: 'Never', solution: { type: 'admin' } })
    await ok(admin, 'POST', `/scans?viewAs=${kimId}`, { publicId: gift })
    await ok(admin, 'GET', `/game?viewAs=${kimId}`)
    expect((await ok(admin, 'GET', `/solved/1?viewAs=${samId}`)).name).toBe('How to register gifts')
    expect((await send(admin, 'GET', `/solved/${id}?viewAs=${samId}`)).status).toBe(404)
    expect(solveRows(db)).toEqual(before)
  })

  it('refuses unknown clues and solutions, and keeps the routes to the admin', async () => {
    expect((await send(admin, 'POST', '/admin/mysteries', { name: 'x', clues: [{ source: 'word', id: 99 }] })).status).toBe(422)
    expect((await send(admin, 'POST', '/admin/mysteries', { name: 'x', solution: { type: 'tag', id: 99 } })).status).toBe(422)
    expect((await send(sam, 'GET', '/admin/mysteries')).status).toBe(403)
    expect((await send(sam, 'POST', '/admin/mysteries/1/solved', { userId: samId })).status).toBe(403)
  })

  it('clears solves on a play history reset and keeps the puzzles', async () => {
    const count = repo().mysteries.list().length
    repo().resetHistory({ userId: samId, kinds: ['scans'], item: null })
    expect((await game(sam)).solved.map((p: any) => p.name)).toEqual(['SECRET star'])
    repo().resetHistory({ userId: null, kinds: ['scans', 'clues', 'unlocks'], item: null })
    expect(solveRows(db)).toEqual([])
    expect(repo().mysteries.list()).toHaveLength(count)
    expect(repo().mysteries.list()[0].clues).toEqual([word])
  })
})
