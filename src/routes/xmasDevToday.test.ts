import { describe, it, expect, beforeAll, beforeEach, afterAll, afterEach, vi } from 'vitest'
import { Hono } from 'hono'
import { createHash } from 'crypto'
import { setupTestDb, createTestSession } from '../test-utils/db'
import { SqliteXmasRepository } from '../repositories/sqlite/xmas.repository'
import { SqliteApiTokenRepository } from '../repositories/sqlite/apiToken.repository'
import { createXmasRouter } from './xmas'
import { createAuthMiddleware } from '../middleware/auth'
import { XMAS_SYSTEM_DEFAULTS } from '../utils/xmasSystem'
import { XMAS_GAME_DEFAULTS } from '../utils/xmasGame'
import { fakeToday, xmasNow } from '../utils/xmasClock'
import type { AppEnv } from '../types'

// The real time in these tests: 10 AM Eastern on 14 December (stage 2).
const REAL = '2026-12-14T15:00:00.000Z'
const PATH = '/api/xmas/admin/dev/today'

describe('xmas development-only fake today', () => {
  const { db, userRepo, sessionRepo, socialRepo } = setupTestDb()
  const repo = new SqliteXmasRepository(db)
  let app: Hono<AppEnv>
  let samCookie: string

  const call = (path: string, method = 'GET', body?: unknown, token = 'tok-admin') =>
    app.request(path, {
      method,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  const admin = async (path: string, method?: string, body?: unknown) => {
    const res = await call(path, method, body)
    expect(res.status).toBe(200)
    return (await res.json()) as any
  }
  const sam = async (path: string) => {
    const res = await app.request(path, { headers: { Cookie: samCookie } })
    return { status: res.status, body: (await res.json()) as any }
  }

  beforeAll(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(REAL))
    const owner = userRepo.upsert('owner@example.com', 'x')
    const samId = userRepo.createUser('sam@example.com', 'x', 'Sam').id
    const group = socialRepo.createGroup('Branams', null, owner.id)
    db.prepare('INSERT OR IGNORE INTO group_members (group_id, user_id) VALUES (?, ?)').run(group.id, samId)
    samCookie = `sid=${createTestSession(sessionRepo, samId)}`
    const tokenRepo = new SqliteApiTokenRepository(db)
    const expiresAt = new Date(Date.now() + 86_400_000).toISOString()
    tokenRepo.create({ userId: owner.id, tokenHash: createHash('sha256').update('tok-admin').digest('hex'), label: 'a', expiresAt })
    app = new Hono<AppEnv>()
    app.use('/api/xmas/*', createAuthMiddleware(tokenRepo, sessionRepo))
    app.route('/api/xmas', createXmasRouter(repo, sessionRepo, tokenRepo))

    repo.saveSystemSettings({ ...XMAS_SYSTEM_DEFAULTS, phase: 'live' })
    repo.game.saveSettings(XMAS_GAME_DEFAULTS)
    for (const date of ['2026-12-14', '2026-12-18']) repo.words.saveWord({ date, word: 'snowy', unlock: null, rudyLies: false })
    db.prepare('INSERT INTO xmas_conn_puzzles (release_date, needs_start, word_groups) VALUES (?, 0, ?)').run('2026-12-18', '[]')
    db.prepare('INSERT INTO xmas_clues (kind, label, text, release_at, needs_start) VALUES (?, ?, ?, ?, 0)').run(
      'timed',
      'later',
      'look up',
      '2026-12-18T09:00'
    )
  })
  afterAll(() => {
    vi.useRealTimers()
  })
  beforeEach(() => {
    vi.stubEnv('NODE_ENV', 'development')
    repo.devToday.save(null)
  })
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  /** What the date decides, as the player and the admin see it. */
  const seen = async () => {
    const words = (await sam('/api/xmas/words')).body
    const calendar = (await sam('/api/xmas/calendar')).body
    return {
      stage: (await sam('/api/xmas/system')).body.stage,
      today: words.today,
      words: words.puzzles.map((p: any) => p.date),
      grids: (await sam('/api/xmas/connections')).body.puzzles.length,
      calendarToday: calendar.today,
      daysLeft: calendar.daysLeft,
      day18: (await sam('/api/xmas/calendar/2026-12-18')).status,
      clues: (await sam('/api/xmas/game')).body.clues.length,
    }
  }
  const onThe14th = {
    stage: 2,
    today: '2026-12-14',
    words: ['2026-12-14'],
    grids: 0,
    calendarToday: '2026-12-14',
    daysLeft: 11,
    day18: 404,
    clues: 0,
  }

  it('moves every date the player sees, keeping the real time of day, and back', async () => {
    expect(await seen()).toEqual(onThe14th)

    expect(await admin(PATH, 'PUT', { date: '2026-12-21' })).toEqual({ date: '2026-12-21' })
    expect(await admin(PATH)).toEqual({ date: '2026-12-21' })
    expect(xmasNow(repo).toISOString()).toBe('2026-12-21T15:00:00.000Z')
    expect(await seen()).toEqual({
      stage: 3,
      today: '2026-12-21',
      words: ['2026-12-18', '2026-12-14'],
      grids: 1,
      calendarToday: '2026-12-21',
      daysLeft: 4,
      day18: 200,
      clues: 1,
    })
    expect((await sam('/api/xmas/phase')).body).toEqual({ live: true, opening: false, devToday: '2026-12-21' })
    expect(await admin('/api/xmas/admin/system')).toMatchObject({ stage: 3, devToday: '2026-12-21' })

    expect(await admin(PATH, 'DELETE')).toEqual({ date: null })
    expect(await seen()).toEqual(onThe14th)
    expect((await sam('/api/xmas/phase')).body).toEqual({ live: true, opening: false })

    await admin(PATH, 'PUT', { date: '2026-12-21' })
    expect(await admin(PATH, 'PUT', { date: null })).toEqual({ date: null })
  })

  it('keeps a not-before time of day on the fake date', async () => {
    // 8:59 AM real, on the fake day of a 9 AM clue.
    vi.setSystemTime(new Date('2026-12-14T13:59:00.000Z'))
    await admin(PATH, 'PUT', { date: '2026-12-18' })
    expect((await sam('/api/xmas/game')).body.clues).toHaveLength(0)
    vi.setSystemTime(new Date('2026-12-14T14:00:00.000Z'))
    expect((await sam('/api/xmas/game')).body.clues).toHaveLength(1)
    vi.setSystemTime(new Date(REAL))
  })

  it('means the fake day itself in the small hours', async () => {
    // 3 AM Eastern, real: still the 14th, and a fake day is still that day.
    vi.setSystemTime(new Date('2026-12-15T08:00:00.000Z'))
    expect(await seen()).toEqual(onThe14th)
    await admin(PATH, 'PUT', { date: '2026-12-21' })
    expect(xmasNow(repo).toISOString()).toBe('2026-12-22T08:00:00.000Z')
    expect(await seen()).toMatchObject({ stage: 3, today: '2026-12-21', calendarToday: '2026-12-21', daysLeft: 4 })
    vi.setSystemTime(new Date(REAL))
  })

  it('refuses a bad date and a player', async () => {
    for (const body of [{ date: '2026-02-30' }, { date: 'tomorrow' }, {}, { date: '2026-12-20', x: 1 }]) {
      expect((await call(PATH, 'PUT', body)).status).toBe(422)
    }
    expect((await app.request(PATH, { headers: { Cookie: samCookie } })).status).toBe(403)
    expect(repo.devToday.get()).toBeNull()
  })

  it.each(['production', 'test', undefined])('ignores a stored fake date when NODE_ENV is %s', async (nodeEnv) => {
    repo.devToday.save('2026-12-21')
    vi.stubEnv('NODE_ENV', nodeEnv as string)

    expect(fakeToday(repo)).toBeNull()
    expect(xmasNow(repo).toISOString()).toBe(REAL)
    expect(await seen()).toEqual(onThe14th)
    expect((await sam('/api/xmas/phase')).body).toEqual({ live: true, opening: false })
    expect(Object.keys(await admin('/api/xmas/admin/system'))).toEqual(['settings', 'stage'])

    expect((await call(PATH)).status).toBe(404)
    expect((await call(PATH, 'PUT', { date: '2026-12-25' })).status).toBe(404)
    expect((await call(PATH, 'PUT', { date: 'nonsense' })).status).toBe(404)
    expect((await call(PATH, 'DELETE')).status).toBe(404)
    // Nothing was changed either.
    expect(repo.devToday.get()).toBe('2026-12-21')
  })

  it('opens the password, a grid, a snowflake, the calendar day and a stage at 6 AM Eastern', async () => {
    const date = '2026-12-20'
    repo.words.saveWord({ date, word: 'snowy', unlock: null, rudyLies: false })
    db.prepare('INSERT INTO xmas_conn_puzzles (release_date, needs_start, word_groups) VALUES (?, 0, ?)').run(date, '[]')
    await admin(`/api/xmas/admin/snowflakes/${date}`, 'PUT', {
      letters: 'sleight', centre: 'l', words: ['sleigh'], clues: [], unlock: 'x',
    })
    const at = async (iso: string) => {
      vi.setSystemTime(new Date(iso))
      return {
        ...(await seen()),
        snowflakes: (await sam('/api/xmas/snowflakes')).body.puzzles.length,
      }
    }
    expect(await at('2026-12-20T10:59:00.000Z')).toMatchObject({
      stage: 2, today: '2026-12-19', words: ['2026-12-18', '2026-12-14'], grids: 1, snowflakes: 0, calendarToday: '2026-12-19',
    })
    expect(await at('2026-12-20T11:00:00.000Z')).toMatchObject({
      stage: 3, today: date, words: [date, '2026-12-18', '2026-12-14'], grids: 2, snowflakes: 1, calendarToday: date,
    })
    vi.setSystemTime(new Date(REAL))
  })

  it('puts a time unlock from before 6 AM on the day before', async () => {
    db.prepare("UPDATE xmas_clues SET release_at = '2026-12-19T05:59'").run()
    vi.setSystemTime(new Date('2026-12-20T15:00:00.000Z'))
    const kinds = async (date: string) => (await sam(`/api/xmas/calendar/${date}`)).body.items.map((i: any) => i.kind)
    expect(await kinds('2026-12-18')).toContain('clue')
    expect(await kinds('2026-12-19')).not.toContain('clue')
    vi.setSystemTime(new Date(REAL))
  })
})
