import { describe, it, expect, beforeAll, vi } from 'vitest'
import { Hono } from 'hono'
import { setupTestDb, createTestSession } from '../test-utils/db'
import { SqliteXmasRepository } from '../repositories/sqlite/xmas.repository'
import { SqliteApiTokenRepository } from '../repositories/sqlite/apiToken.repository'
import { createXmasRouter } from './xmas'
import { createSessionMiddleware } from '../middleware/auth'
import { XMAS_SYSTEM_DEFAULTS } from '../utils/xmasSystem'
import type { AppEnv } from '../types'

describe('a typed step with several right answers', () => {
  const { db, userRepo, sessionRepo, socialRepo } = setupTestDb()
  let app: Hono<AppEnv>
  let admin: string
  let sam: string
  let kim: string
  let lee: string

  const send = async (cookie: string, method: string, path: string, body?: unknown) => {
    const res = await app.request(path, {
      method,
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
    return { status: res.status, body: (await res.json()) as any }
  }
  const body = (extra: object) => ({ kind: 'step', label: 'step', prompt: 'Which film?', text: 'Reward', ...extra })
  const create = async (extra: object) => {
    const res = await send(admin, 'POST', '/admin/game/clues', body(extra))
    expect(res.status, JSON.stringify(res.body)).toBe(200)
    return res.body.clues.at(-1)
  }
  const answer = (who: string, id: number, value: string) => send(who, 'POST', `/game/clues/${id}/answer`, { answer: value })
  /** Everything a player can read about their clues. */
  const seen = async (who: string) => JSON.stringify((await send(who, 'GET', '/game')).body)

  beforeAll(() => {
    const owner = userRepo.upsert('owner@example.com', 'x')
    const ids = ['Sam', 'Kim', 'Lee'].map((name) => userRepo.createUser(`${name}@example.com`, 'x', name).id)
    const group = socialRepo.createGroup('Branams', null, owner.id)
    for (const id of ids) db.prepare('INSERT OR IGNORE INTO group_members (group_id, user_id) VALUES (?, ?)').run(group.id, id)
    ;[admin, sam, kim, lee] = [owner.id, ...ids].map((id) => `sid=${createTestSession(sessionRepo, id)}`)

    const repo = new SqliteXmasRepository(db)
    app = new Hono<AppEnv>()
    app.use('/*', createSessionMiddleware(sessionRepo))
    app.route('/', createXmasRouter(repo, sessionRepo, new SqliteApiTokenRepository(db)))
    repo.saveSystemSettings({ ...XMAS_SYSTEM_DEFAULTS, phase: 'live' })
  })

  it('is solved by each answer and no other, showing only the first', async () => {
    const step = await create({ answers: ['Matrix', ' The Matrix ', '', 'Zion'] })
    expect(step).toMatchObject({ answer: 'Matrix', answers: ['Matrix', 'The Matrix', 'Zion'] })

    expect((await answer(sam, step.id, 'the matrices')).body.correct).toBe(false)
    expect(await seen(sam)).not.toMatch(/Matrix|Zion/)
    // Past the wait.
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(Date.now() + 15_000)
    const first = await answer(sam, step.id, 'matrix!')
    vi.useRealTimers()
    const other = await answer(kim, step.id, 'the matrix')
    const third = await answer(lee, step.id, 'ZION')
    expect([first, other, third].map((r) => r.body.correct)).toEqual([true, true, true])

    for (const who of [sam, kim, lee]) {
      const all = await seen(who)
      expect(all).toContain('"answer":"Matrix"')
      expect(all).not.toMatch(/The Matrix|Zion/)
    }
    expect(JSON.stringify([first.body, other.body, third.body])).not.toMatch(/The Matrix|Zion/)
  })

  it('still takes a single answer', async () => {
    const step = await create({ answer: 'Spruce' })
    expect(step).toMatchObject({ answer: 'Spruce', answers: ['Spruce'] })
    expect((await answer(sam, step.id, 'spruce')).body.correct).toBe(true)

    const put = (extra: object) => send(admin, 'PUT', `/admin/game/clues/${step.id}`, body(extra))
    expect((await put({ answers: ['Fir', 'Pine'] })).body.clues.at(-1).answers).toEqual(['Fir', 'Pine'])
    expect((await put({ answer: 'Oak' })).body.clues.at(-1).answers).toEqual(['Oak'])
  })

  it('refuses no answer, an empty one, and an answer that is not the first of answers', async () => {
    for (const extra of [{}, { answers: [] }, { answers: [' '] }, { answers: ['ok', '...'] }, { answer: 'b', answers: ['a', 'b'] }]) {
      expect((await send(admin, 'POST', '/admin/game/clues', body(extra))).status, JSON.stringify(extra)).toBe(422)
    }
  })
})
