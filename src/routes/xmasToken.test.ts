import { describe, it, expect, beforeAll, vi } from 'vitest'
import { Hono } from 'hono'
import { createHash } from 'crypto'
import { setupTestDb, createTestSession } from '../test-utils/db'
import { SqliteXmasRepository } from '../repositories/sqlite/xmas.repository'
import { SqliteApiTokenRepository } from '../repositories/sqlite/apiToken.repository'
import { SqliteGameRoomRepository } from '../repositories/sqlite/gameRooms'
import { createXmasRouter } from './xmas'
import { createAdminRouter } from './admin/index'
import { createAuthMiddleware } from '../middleware/auth'

// Avoid spawning the real deploy script.
vi.mock('../lib/deploy', () => ({ runDeploy: vi.fn() }))

// tw-3gsy: a user-1 API token manages gifts (xmas admin routes only).
describe('xmas admin API token', () => {
  const { db, userRepo, sessionRepo } = setupTestDb()
  let app: Hono
  const tokens = { admin: 'tok-admin', player: 'tok-player', expired: 'tok-expired' }
  let adminCookie: string

  const hash = (raw: string) => createHash('sha256').update(raw).digest('hex')
  const get = (path: string, auth?: string, cookie?: string) =>
    app.request(path, {
      headers: { ...(auth && { Authorization: `Bearer ${auth}` }), ...(cookie && { Cookie: cookie }) },
    })

  beforeAll(() => {
    const owner = userRepo.upsert('owner@example.com', 'x')
    const player = userRepo.createUser('player@example.com', 'x', 'Sam')
    expect(owner.id).toBe(1)
    adminCookie = `sid=${createTestSession(sessionRepo, owner.id)}`
    const tokenRepo = new SqliteApiTokenRepository(db)
    const future = new Date(Date.now() + 86_400_000).toISOString()
    const past = new Date(Date.now() - 86_400_000).toISOString()
    tokenRepo.create({ userId: owner.id, tokenHash: hash(tokens.admin), label: 'a', expiresAt: future })
    tokenRepo.create({ userId: player.id, tokenHash: hash(tokens.player), label: 'p', expiresAt: future })
    tokenRepo.create({ userId: owner.id, tokenHash: hash(tokens.expired), label: 'e', expiresAt: past })

    app = new Hono()
    app.use('/api/xmas/*', createAuthMiddleware(tokenRepo, sessionRepo))
    app.route('/api/xmas', createXmasRouter(new SqliteXmasRepository(db), sessionRepo, tokenRepo))
    app.route('/api/admin', createAdminRouter(userRepo, new SqliteGameRoomRepository(db), sessionRepo))
  })

  it('lets a user 1 token list gifts and create one', async () => {
    const list = await get('/api/xmas/admin/gifts', tokens.admin)
    expect(list.status).toBe(200)
    const created = await app.request('/api/xmas/admin/gifts', {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokens.admin}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ note: 'lego', recipient: 'Sam' }),
    })
    expect(created.status).toBe(201)
    const { gift } = (await created.json()) as { gift: { id: number } }
    const other = await app.request('/api/xmas/admin/gifts', {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokens.admin}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ note: 'kite' }),
    })
    const linked = await app.request(`/api/xmas/admin/gifts/${gift.id}`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${tokens.admin}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ openWith: [((await other.json()) as { gift: { id: number } }).gift.id] }),
    })
    expect(linked.status).toBe(200)
  })

  it('still accepts the admin session cookie', async () => {
    expect((await get('/api/xmas/admin/gifts', undefined, adminCookie)).status).toBe(200)
  })

  it('refuses another user token with 403', async () => {
    expect((await get('/api/xmas/admin/gifts', tokens.player)).status).toBe(403)
  })

  it('refuses no, unknown or expired tokens with 401', async () => {
    expect((await get('/api/xmas/admin/gifts')).status).toBe(401)
    expect((await get('/api/xmas/admin/gifts', 'nope')).status).toBe(401)
    expect((await get('/api/xmas/admin/gifts', tokens.expired)).status).toBe(401)
  })

  it('does not let a bad token fall back to the cookie', async () => {
    expect((await get('/api/xmas/admin/gifts', 'nope', adminCookie)).status).toBe(401)
  })

  it('keeps other admin routes cookie-only: a user 1 token is 401', async () => {
    expect((await get('/api/admin/backups/timestamped', tokens.admin)).status).toBe(401)
    expect((await get('/api/admin/backups/timestamped', undefined, adminCookie)).status).toBe(200)
  })
})
