import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest'
import { Hono } from 'hono'
import { setupTestDb, createTestSession } from '../test-utils/db'
import { SqliteXmasRepository } from '../repositories/sqlite/xmas.repository'
import { SqliteApiTokenRepository } from '../repositories/sqlite/apiToken.repository'
import { createXmasRouter } from './xmas'
import { createSessionMiddleware } from '../middleware/auth'
import { XMAS_SYSTEM_DEFAULTS } from '../utils/xmasSystem'
import type { AppEnv } from '../types'

// A typed step that is shown before it takes answers. In order: each test
// builds on the ones before.
describe('a step that takes answers from a time', () => {
  const { db, userRepo, sessionRepo, socialRepo } = setupTestDb()
  const repo = new SqliteXmasRepository(db)
  let app: Hono<AppEnv>
  let admin: string
  let sam: string
  let puzzle: number
  let step: number

  // 6 AM Eastern on Dec 20.
  const FROM = '2026-12-20T06:00'
  const AT = '2026-12-20T11:00:00.000Z'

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
  const stepBody = (extra: object = {}) => ({ kind: 'step', label: 'Program', prompt: 'Which?', answer: 'the other program', ...extra })
  const save = (extra: object = {}) => ok(admin, 'PUT', `/admin/game/clues/${step}`, stepBody(extra))
  const playerStep = async () => (await ok(sam, 'GET', '/game')).clues.find((c: any) => c.id === step)
  const adminStep = async () => (await ok(admin, 'GET', '/admin/game')).clues.find((c: any) => c.id === step)
  const answer = (text: string) => send(sam, 'POST', `/game/clues/${step}/answer`, { answer: text })

  beforeAll(async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2026-12-19T21:00:00Z'))
    const owner = userRepo.upsert('owner@example.com', 'x')
    const samId = userRepo.createUser('sam@example.com', 'x', 'Sam').id
    const group = socialRepo.createGroup('Branams', null, owner.id)
    db.prepare('INSERT OR IGNORE INTO group_members (group_id, user_id) VALUES (?, ?)').run(group.id, samId)
    ;[admin, sam] = [owner.id, samId].map((id) => `sid=${createTestSession(sessionRepo, id)}`)
    app = new Hono<AppEnv>()
    app.use('/*', createSessionMiddleware(sessionRepo))
    app.route('/', createXmasRouter(repo, sessionRepo, new SqliteApiTokenRepository(db)))
    repo.saveSystemSettings({ ...XMAS_SYSTEM_DEFAULTS, phase: 'live' })
    step = (await ok(admin, 'POST', '/admin/game/clues', stepBody({ answerFrom: FROM }))).clues[0].id
  })

  afterAll(() => {
    vi.useRealTimers()
  })

  it('shows the question and the time, and refuses right and wrong alike, storing neither', async () => {
    expect(await playerStep()).toMatchObject({ state: 'answer', prompt: 'Which?', answerFrom: AT })
    const right = await answer('the other program')
    expect(right).toEqual(await answer('nonsense'))
    expect(right.status).toBe(403)
    expect(right.body).not.toHaveProperty('correct')
    expect(repo.game.listAttempts()).toEqual([])
    expect(repo.game.listFinds()).toEqual([])
    expect((await adminStep()).answerFrom).toBe(FROM)
  })

  it('keeps the time when PUT leaves it out, and null clears it', async () => {
    await save()
    expect((await adminStep()).answerFrom).toBe(FROM)
    await save({ answerFrom: null })
    expect((await adminStep()).answerFrom).toBeNull()
    expect(await playerStep()).toMatchObject({ answerFrom: null })
    expect((await answer('nonsense')).body.correct).toBe(false)
    await save({ answerFrom: FROM })
  })

  it('takes answers from the time on', async () => {
    vi.setSystemTime(new Date(Date.parse(AT) - 1000))
    expect((await answer('nonsense')).status).toBe(403)
    vi.setSystemTime(new Date(AT))
    // The session made in the afternoon is still good the next morning.
    expect(await playerStep()).toMatchObject({ answerFrom: null })
    expect((await answer('nonsense')).body.correct).toBe(false)
    vi.setSystemTime(new Date('2026-12-19T21:00:00Z'))
  })

  it('follows the fake date and time in development', async () => {
    vi.stubEnv('NODE_ENV', 'development')
    repo.devToday.save({ date: '2026-12-20', time: null, offsetMs: Date.parse(AT) - Date.now() })
    expect(await playerStep()).toMatchObject({ answerFrom: null })
    repo.devToday.save(null)
    vi.unstubAllEnvs()
    expect(await playerStep()).toMatchObject({ answerFrom: AT })
  })

  it('works together with opensAfter', async () => {
    puzzle = (await ok(admin, 'POST', '/admin/mysteries', { name: 'Star', solution: { type: 'admin' } })).id
    await save({ opensAfter: { type: 'mystery', id: puzzle } })
    expect(await playerStep()).toBeUndefined()
    expect((await answer('the other program')).status).toBe(404)
    await ok(admin, 'POST', `/admin/mysteries/${puzzle}/solved`, { userId: 'family' })
    expect(await playerStep()).toMatchObject({ state: 'answer', answerFrom: AT })
    expect((await answer('the other program')).status).toBe(403)
    // Past the wait the wrong answer at AT left.
    vi.setSystemTime(new Date(Date.parse(AT) + 15_000))
    expect((await answer('the other program')).body.correct).toBe(true)
  })
})
