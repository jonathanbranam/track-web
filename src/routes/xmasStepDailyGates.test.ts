import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest'
import { Hono } from 'hono'
import { setupTestDb, createTestSession } from '../test-utils/db'
import { SqliteXmasRepository } from '../repositories/sqlite/xmas.repository'
import { SqliteApiTokenRepository } from '../repositories/sqlite/apiToken.repository'
import { createXmasRouter } from './xmas'
import { createSessionMiddleware } from '../middleware/auth'
import { XMAS_SYSTEM_DEFAULTS } from '../utils/xmasSystem'
import type { AppEnv } from '../types'

// Typed steps that wait for a daily game.
type Type = 'word' | 'connections' | 'snowflake'
const DATE = '2026-12-19'

describe('a typed step waiting for a daily game', () => {
  const { db, userRepo, sessionRepo, socialRepo } = setupTestDb()
  const repo = () => new SqliteXmasRepository(db)
  let app: Hono<AppEnv>
  let admin: string
  let sam: string
  let kim: string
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
  const ok = async (cookie: string, method: string, path: string, body?: unknown) => {
    const res = await send(cookie, method, path, body)
    expect(res.status, `${method} ${path}: ${JSON.stringify(res.body)}`).toBeLessThan(300)
    return res.body
  }

  const games: Record<Type, { make: () => number; solve: (userId: number) => void; remove: (id: number) => void; label: string }> = {
    word: {
      label: 'Password, Dec 19',
      make: () => {
        repo().words.saveWord({ date: DATE, word: 'tree', unlock: null, rudyLies: false })
        return repo().words.getWord(DATE)!.id
      },
      solve: (userId) => repo().words.addGuess(repo().words.getWord(DATE)!.id, userId, 'tree'),
      remove: (id) => db.prepare('DELETE FROM xmas_words WHERE id = ?').run(id),
    },
    connections: {
      label: 'Connections, Dec 19',
      make: () => {
        repo().connections.savePuzzle(null, {
          releaseDate: DATE, needsStart: false, unlock: null, retryMinutes: 0, brokenWord: null,
          groups: ['a', 'b', 'c', 'd'].map((g) => ({ name: g, words: [1, 2, 3, 4].map((n) => `${g}${n}`) })),
        })
        return repo().connections.listPuzzles()[0].id
      },
      solve: (userId) => {
        const puzzle = repo().connections.listPuzzles()[0]
        puzzle.groups.forEach((g, level) => repo().connections.addGuess(puzzle.id, userId, g.words, level))
      },
      remove: (id) => db.prepare('DELETE FROM xmas_conn_puzzles WHERE id = ?').run(id),
    },
    snowflake: {
      label: 'Snowflake, Dec 19',
      make: () => {
        repo().snowflakes.savePuzzle({ date: DATE, letters: 'abcdefg', centre: 'a', words: ['abcd'], clues: [], goal: 1, unlock: null, accepted: ['abcd'] })
        return 20261219
      },
      solve: (userId) => repo().snowflakes.addFind(DATE, userId, 'abcd'),
      remove: () => db.prepare('DELETE FROM xmas_snowflakes WHERE date = ?').run(DATE),
    },
  }

  beforeAll(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    // Before the share date, and after the game's day has begun.
    vi.setSystemTime(new Date('2026-12-19T15:00:00Z'))
    const owner = userRepo.upsert('owner@example.com', 'x')
    samId = userRepo.createUser('sam@example.com', 'x', 'Sam').id
    kimId = userRepo.createUser('kim@example.com', 'x', 'Kim').id
    const group = socialRepo.createGroup('Branams', null, owner.id)
    for (const id of [samId, kimId]) {
      db.prepare('INSERT OR IGNORE INTO group_members (group_id, user_id) VALUES (?, ?)').run(group.id, id)
    }
    ;[admin, sam, kim] = [owner.id, samId, kimId].map((id) => `sid=${createTestSession(sessionRepo, id)}`)
    app = new Hono<AppEnv>()
    app.use('/*', createSessionMiddleware(sessionRepo))
    app.route('/', createXmasRouter(repo(), sessionRepo, new SqliteApiTokenRepository(db)))
    repo().saveSystemSettings({ ...XMAS_SYSTEM_DEFAULTS, phase: 'live' })
  })
  afterAll(() => {
    vi.useRealTimers()
  })

  it.each(['word', 'connections', 'snowflake'] as const)('waits for a %s game', async (type) => {
    const game = games[type]
    const id = game.make()
    const body = (extra: object = {}) => ({
      kind: 'step', label: `Step ${type}`, prompt: 'question', answer: 'yes', text: 'reward', ...extra,
    })
    const made = await ok(admin, 'POST', '/admin/game/clues', body({ opensAfter: { type, id }, answerFrom: '2026-12-19T12:00' }))
    const step = made.clues.at(-1).id
    expect(made.clues.at(-1)).toMatchObject({ opensAfter: { type, id }, opensAfterLost: false, opensAfterLabel: game.label })
    expect(made.opensAfterOptions).toContainEqual({ type, id, label: game.label })
    const stepFor = async (who: string) => (await ok(who, 'GET', '/game')).clues.find((c: any) => c.id === step)
    const answer = (who: string) => send(who, 'POST', `/game/clues/${step}/answer`, { answer: 'yes' })
    const status = async () =>
      (await ok(admin, 'GET', '/admin/game')).clues.find((c: any) => c.id === step).status.map((p: any) => [p.name, p.open, p.waiting])

    // A story puzzle with the same number is another thing.
    if (!repo().mysteries.list().some((m) => m.id === id)) {
      const story = (await ok(admin, 'POST', '/admin/mysteries', { name: `Story ${type}` })).id
      db.prepare('UPDATE xmas_mysteries SET id = ? WHERE id = ?').run(id, story)
    }
    await ok(admin, 'POST', `/admin/mysteries/${id}/solved`, { userId: 'family' })
    // Another player's solve doesn't open it either.
    game.solve(samId)
    expect(await stepFor(kim)).toBeUndefined()
    expect((await answer(kim)).status).toBe(404)
    expect(await status()).toEqual([['Kim', false, true], ['Sam', true, false]])

    // answerFrom (noon Eastern, 17:00 UTC) still applies once it is open.
    expect(await stepFor(sam)).toMatchObject({ state: 'answer', isNew: true, answerFrom: '2026-12-19T17:00:00.000Z' })
    game.solve(kimId)
    expect(await stepFor(kim)).toMatchObject({ state: 'answer', answerFrom: '2026-12-19T17:00:00.000Z' })

    // A present's clue can't wait for a daily game.
    const present = repo().createGift(repo().createTags(1)[0], 'Kim', null)
    if (!present.ok) throw new Error(present.error)
    const gift = await send(admin, 'PUT', `/admin/game/clues/${step}`, body({ kind: 'gift', boxId: present.gift.boxId, opensAfter: { type, id } }))
    expect(gift).toMatchObject({ status: 422, body: { error: expect.stringMatching(/story puzzle/) } })
    expect((await send(admin, 'PUT', `/admin/game/clues/${step}`, body({ opensAfter: { type, id: 999 } }))).status).toBe(422)

    game.remove(id)
    const lost = (await ok(admin, 'GET', '/admin/game')).clues.find((c: any) => c.id === step)
    expect(lost).toMatchObject({ opensAfter: null, opensAfterLost: true, opensAfterLabel: null })
    expect(await stepFor(kim)).toBeUndefined()
    expect((await answer(kim)).status).toBe(404)
  })
})
