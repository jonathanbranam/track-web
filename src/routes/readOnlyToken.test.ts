import { describe, it, expect, beforeAll } from 'vitest'
import { createHash } from 'crypto'
import Database from 'better-sqlite3'
import type { Hono } from 'hono'
import { setupTestDb, createTestSession } from '../test-utils/db'
import { migrate, MIGRATIONS } from '../db'
import { createApp } from '../app'
import { SqliteTripRepository } from '../repositories/sqlite/trip.repository'
import { SqliteTripDayRepository } from '../repositories/sqlite/trip-day.repository'
import { SqliteMovieRepository } from '../repositories/sqlite/movie.repository'
import { SqliteTvRepository } from '../repositories/sqlite/tv.repository'
import { SqliteWatchEventRepository } from '../repositories/sqlite/watch-event.repository'
import { CastSqliteRepository } from '../repositories/sqlite/cast.repository'
import { SqlitePackingItemRepository } from '../repositories/sqlite/packing-items.repository'
import { SqlitePackingStateRepository } from '../repositories/sqlite/packingState.repository'
import { SqliteApiTokenRepository } from '../repositories/sqlite/apiToken.repository'
import { SqlitePuttRepository } from '../repositories/sqlite/putt.repository'
import { SqliteGameScoreRepository } from '../repositories/sqlite/scores.repository'
import { SqliteGameRoomRepository } from '../repositories/sqlite/gameRooms'
import { SqliteGameScenarioRepository } from '../repositories/sqlite/gameScenarios'
import { SqliteGameUnitDefRepository } from '../repositories/sqlite/gameUnitDefs'
import { SqliteGameContentRepository } from '../repositories/sqlite/gameContent'
import { SqliteScoreGameRepository } from '../repositories/sqlite/scoreGame.repository'
import { SqliteOrbitalConfigRepository } from '../repositories/sqlite/orbitalConfigs'
import { SqliteOrbitalLevelRepository } from '../repositories/sqlite/orbitalLevels'
import { SqliteXmasRepository } from '../repositories/sqlite/xmas.repository'

// tw-w4aj: a read-only API key may only GET and HEAD, on the app as it is wired.
describe('read-only API token', () => {
  const { db, userRepo, entryRepo, socialRepo, sessionRepo } = setupTestDb()
  const tripDayRepo = new SqliteTripDayRepository(db)
  const tokenRepo = new SqliteApiTokenRepository(db)
  let app: Hono<any>
  let cookie: string

  const future = new Date(Date.now() + 86_400_000).toISOString()
  const past = new Date(Date.now() - 86_400_000).toISOString()
  const hash = (raw: string) => createHash('sha256').update(raw).digest('hex')
  const req = (method: string, path: string, token: string, body?: unknown) =>
    app.request(path, {
      method,
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      ...(body !== undefined && { body: JSON.stringify(body) }),
    })
  // Rows written on this connection so far: unchanged means nothing was changed.
  const writes = () => (db.prepare('SELECT total_changes() AS n').get() as { n: number }).n

  const XMAS = '/api/xmas/admin/gifts'
  const ORDINARY = '/api/time/entries'

  beforeAll(() => {
    const owner = userRepo.upsert('owner@example.com', 'x')
    const player = userRepo.createUser('player@example.com', 'x', 'Sam')
    expect(owner.id).toBe(1)
    cookie = `sid=${createTestSession(sessionRepo, owner.id)}`
    const add = (raw: string, userId: number, expiresAt: string, readOnly?: boolean) =>
      tokenRepo.create({ userId, tokenHash: hash(raw), label: raw, expiresAt, readOnly })
    add('full', owner.id, future)
    add('read', owner.id, future, true)
    add('read-player', player.id, future, true)
    add('read-expired', owner.id, past, true)

    app = createApp(
      userRepo,
      entryRepo,
      socialRepo,
      new SqliteMovieRepository(db),
      new SqliteTvRepository(db),
      new SqliteWatchEventRepository(db),
      new CastSqliteRepository(db),
      new SqliteTripRepository(db, tripDayRepo),
      tripDayRepo,
      new SqlitePackingItemRepository(db),
      new SqlitePackingStateRepository(db),
      tokenRepo,
      sessionRepo,
      new SqlitePuttRepository(db),
      new SqliteGameScoreRepository(db),
      new SqliteGameRoomRepository(db),
      new SqliteGameScenarioRepository(db),
      new SqliteGameUnitDefRepository(db),
      new SqliteGameContentRepository(db),
      new SqliteScoreGameRepository(db),
      new SqliteOrbitalConfigRepository(db),
      new SqliteOrbitalLevelRepository(db),
      new SqliteXmasRepository(db)
    )
  })

  it('reads an xmas admin route and an ordinary route', async () => {
    for (const path of [XMAS, ORDINARY]) {
      expect((await req('GET', path, 'read')).status).toBe(200)
      expect((await req('HEAD', path, 'read')).status).toBe(200)
    }
  })

  it('refuses POST, PUT, PATCH and DELETE on both, changing nothing', async () => {
    const before = writes()
    for (const path of [XMAS, ORDINARY]) {
      for (const method of ['POST', 'PUT', 'PATCH', 'DELETE']) {
        const res = await req(method, method === 'POST' ? path : `${path}/1`, 'read', { note: 'lego', description: 'x' })
        expect(res.status, `${method} ${path}`).toBe(403)
        expect(((await res.json()) as { error: string }).error).toContain('read-only')
      }
    }
    expect(writes()).toBe(before)
  })

  it('refuses every writing route of the app, changing nothing', async () => {
    // These take no API key at all. A screen asking for a Terminal pass gets none
    // without the admin's session cookie approving its code.
    const open = /^\/(api\/(auth\/(login|logout|forgot)|invites|deploy|xmas\/terminal\/pair)|logout)/
    const routes = app.routes.filter((r) => ['POST', 'PUT', 'PATCH', 'DELETE'].includes(r.method) && !open.test(r.path))
    expect(routes.length).toBeGreaterThan(100)
    const before = writes()
    for (const route of routes) {
      const res = await req(route.method, route.path.replace(/:\w+(\{[^}]*\})?\??/g, '1'), 'read', {})
      // 401 where only the session cookie is accepted.
      expect([401, 403], `${route.method} ${route.path}`).toContain(res.status)
    }
    expect(writes()).toBe(before)
  })

  it('cannot create, list or revoke keys', async () => {
    const before = writes()
    expect((await req('POST', '/api/auth/tokens', 'read', { label: 'n', days: 1 })).status).toBe(401)
    expect((await req('GET', '/api/auth/tokens', 'read')).status).toBe(401)
    expect((await req('DELETE', '/api/auth/tokens/1', 'read')).status).toBe(401)
    expect(writes()).toBe(before)
  })

  it('leaves an ordinary key able to write', async () => {
    expect((await req('POST', XMAS, 'full', { note: 'lego' })).status).toBe(201)
    expect((await req('POST', ORDINARY, 'full', { description: 'x', startedAt: new Date().toISOString() })).status).toBe(201)
  })

  it('is 401 when expired, whatever the method', async () => {
    for (const path of [XMAS, ORDINARY]) {
      expect((await req('GET', path, 'read-expired')).status).toBe(401)
      expect((await req('POST', path, 'read-expired', {})).status).toBe(401)
    }
  })

  it('gives another user no admin access', async () => {
    expect((await req('GET', ORDINARY, 'read-player')).status).toBe(200)
    expect((await req('GET', XMAS, 'read-player')).status).toBe(403)
  })

  it('is made and listed through the session routes, off unless asked for', async () => {
    const make = async (body: object) => {
      const res = await app.request('/api/auth/tokens', {
        method: 'POST',
        headers: { Cookie: cookie, 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      expect(res.status).toBe(201)
      return (await res.json()) as { id: number; readOnly: boolean; token: string }
    }
    const plain = await make({ label: 'plain', days: 1 })
    const limited = await make({ label: 'limited', days: 1, readOnly: true })
    expect([plain.readOnly, limited.readOnly]).toEqual([false, true])
    expect((await req('POST', ORDINARY, limited.token, {})).status).toBe(403)

    const list = await app.request('/api/auth/tokens', { headers: { Cookie: cookie } })
    const rows = (await list.json()) as { id: number; readOnly: boolean }[]
    expect(rows.find((r) => r.id === plain.id)?.readOnly).toBe(false)
    expect(rows.find((r) => r.id === limited.id)?.readOnly).toBe(true)
  })
})

describe('0080 read-only token migration', () => {
  it('leaves an existing key as it was', () => {
    const db = new Database(':memory:')
    const all = [...MIGRATIONS]
    try {
      MIGRATIONS.splice(0, MIGRATIONS.length, ...all.filter((m) => m.id !== '0080_api_token_read_only'))
      migrate(db)
    } finally {
      MIGRATIONS.splice(0, MIGRATIONS.length, ...all)
    }
    db.prepare("INSERT INTO users (email, password_hash) VALUES ('a@example.com', 'x')").run()
    db.prepare("INSERT INTO api_tokens (user_id, token_hash, label, expires_at) VALUES (1, 'h', 'old', '2099-01-01T00:00:00.000Z')").run()

    migrate(db)

    expect(new SqliteApiTokenRepository(db).findByHash('h')).toMatchObject({ label: 'old', readOnly: false })
  })
})
