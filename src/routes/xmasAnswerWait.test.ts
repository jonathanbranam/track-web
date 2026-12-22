import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest'
import { Hono } from 'hono'
import { setupTestDb, createTestSession } from '../test-utils/db'
import { SqliteXmasRepository } from '../repositories/sqlite/xmas.repository'
import { SqliteApiTokenRepository } from '../repositories/sqlite/apiToken.repository'
import { createXmasRouter } from './xmas'
import { createSessionMiddleware } from '../middleware/auth'
import { XMAS_SYSTEM_DEFAULTS } from '../utils/xmasSystem'
import type { AppEnv } from '../types'

// The wait after wrong answers to a typed step. In order: each test builds on the ones before.
describe('the wait after wrong answers', () => {
  const { db, userRepo, sessionRepo, socialRepo } = setupTestDb()
  const repo = new SqliteXmasRepository(db)
  let app: Hono<AppEnv>
  let admin: string
  let sam: string
  let kim: string
  let samId: number
  let step: number
  let other: number
  let clock = Date.parse('2026-12-19T21:00:00.000Z')

  const send = async (cookie: string, method: string, path: string, body?: unknown) => {
    const res = await app.request(path, {
      method,
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
    return { status: res.status, body: (await res.json()) as any }
  }
  const pass = (seconds: number) => vi.setSystemTime(new Date((clock += seconds * 1000)))
  const answer = (text: string, cookie = sam, id = step) => send(cookie, 'POST', `/game/clues/${id}/answer`, { answer: text })
  const shown = async (cookie = sam, id = step) => (await send(cookie, 'GET', '/game')).body.clues.find((c: any) => c.id === id)
  // A wrong answer that is taken, and the seconds of wait it leaves.
  const wrong = async (text: string) => {
    const res = await answer(text)
    expect(res.body.correct, JSON.stringify(res.body)).toBe(false)
    return (await shown()).retryIn
  }

  beforeAll(async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(clock))
    const owner = userRepo.upsert('owner@example.com', 'x')
    samId = userRepo.createUser('sam@example.com', 'x', 'Sam').id
    const kimId = userRepo.createUser('kim@example.com', 'x', 'Kim').id
    const group = socialRepo.createGroup('Branams', null, owner.id)
    for (const id of [samId, kimId]) db.prepare('INSERT OR IGNORE INTO group_members (group_id, user_id) VALUES (?, ?)').run(group.id, id)
    ;[admin, sam, kim] = [owner.id, samId, kimId].map((id) => `sid=${createTestSession(sessionRepo, id)}`)
    app = new Hono<AppEnv>()
    app.use('/*', createSessionMiddleware(sessionRepo))
    app.route('/', createXmasRouter(repo, sessionRepo, new SqliteApiTokenRepository(db)))
    repo.saveSystemSettings({ ...XMAS_SYSTEM_DEFAULTS, phase: 'live' })
    const create = async (label: string) => {
      const res = await send(admin, 'POST', '/admin/game/clues', { kind: 'step', label, prompt: label, answer: 'The Matrix' })
      return res.body.clues.find((c: any) => c.label === label).id as number
    }
    step = await create('One')
    other = await create('Two')
  })

  afterAll(() => {
    vi.useRealTimers()
  })

  it('waits 15s after the first wrong answer, then 30s and no longer', async () => {
    for (const [text, seconds] of [['a', 15], ['b', 30], ['c', 30], ['d', 30]] as const) {
      expect(await wrong(text)).toBe(seconds)
      if (text !== 'd') pass(seconds)
    }
  })

  it('refuses even the right answer during a wait, without storing it or waiting longer', async () => {
    const stored = repo.game.listAttempts().length
    pass(20)
    const res = await answer('the matrix')
    expect(res.status).toBe(429)
    expect(res.body.retryAt).toBe(new Date(clock + 10_000).toISOString())
    expect(res.body).not.toHaveProperty('correct')
    expect(repo.game.listAttempts()).toHaveLength(stored)
    expect(await shown()).toMatchObject({ state: 'answer', retryAt: res.body.retryAt, retryIn: 10 })
  })

  it('leaves other players and other questions alone', async () => {
    expect((await shown(kim)).retryAt).toBeNull()
    expect((await shown(sam, other)).retryAt).toBeNull()
    expect((await answer('nonsense', kim)).body.correct).toBe(false)
    expect((await answer('nonsense', sam, other)).body.correct).toBe(false)
    expect((await shown(kim)).retryIn).toBe(15)
    expect((await shown(sam, other)).retryIn).toBe(15)
    expect((await shown()).retryIn).toBe(10)
  })

  it('counts a repeated wrong answer, but not one with nothing to compare', async () => {
    pass(10)
    expect(await wrong('d')).toBe(30)
    pass(30)
    expect(await wrong('???')).toBeNull()
    expect(await wrong('D!')).toBe(30)
  })

  it('starts over 2 minutes after the last answer taken, not one refused', async () => {
    pass(119)
    expect(await wrong('e')).toBe(30)
    pass(10)
    expect((await answer('f')).status).toBe(429)
    pass(110)
    expect(await wrong('f')).toBe(15)
  })

  it('makes a player in Easier mode wait 5s every time', async () => {
    repo.setEasier(samId, true)
    pass(15)
    for (const text of ['g', 'g', 'h']) {
      expect(await wrong(text)).toBe(5)
      expect((await answer('the matrix')).status).toBe(429)
      pass(5)
    }
    repo.setEasier(samId, false)
  })

  it('accepts the right answer after the wait', async () => {
    pass(30)
    expect((await answer('the matrix')).body.correct).toBe(true)
  })
})
