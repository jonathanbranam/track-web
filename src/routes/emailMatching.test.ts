import { describe, it, expect, beforeAll, afterEach, vi } from 'vitest'
import Database from 'better-sqlite3'
import { Hono } from 'hono'
import bcrypt from 'bcrypt'
import { setupTestDb } from '../test-utils/db'
import { migrate, setDb } from '../db'
import { SqliteApiTokenRepository } from '../repositories/sqlite/apiToken.repository'
import { SqliteUserRepository } from '../repositories/sqlite/user.repository'
import { createAuthRouter } from './auth'
import { createAdminUsersRouter } from './admin/users'
import { createAdminInvitesRouter } from './admin/invites'
import { createInvitesRouter } from './invites'
import { createSessionMiddleware } from '../middleware/auth'

const MIGRATION = '0051_users_email_unique_normalized'

const json = (body: unknown) => ({
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
})

describe('email matching', () => {
  const { db, userRepo, sessionRepo } = setupTestDb()
  const sessionMw = createSessionMiddleware(sessionRepo)
  const auth = new Hono().route('/', createAuthRouter(userRepo, new SqliteApiTokenRepository(db), sessionRepo, sessionMw, sessionMw))
  let preview: number
  let gmail: number

  beforeAll(async () => {
    const hash = await bcrypt.hash('pw', 4)
    preview = userRepo.createUser('preview@example.com', hash, null).id
    gmail = userRepo.createUser('Jane.Doe+home@Gmail.com', hash, null).id
  })

  it.each([
    'preview@example.com',
    'Preview@Example.COM',
  ])('finds %s', (email) => {
    expect(userRepo.findByEmail(email)?.id).toBe(preview)
  })

  it.each([
    'Jane.Doe+home@Gmail.com',
    'janedoe@gmail.com',
    'j.a.n.e.doe+other@GMAIL.com',
  ])('finds the gmail account as %s', (email) => {
    expect(userRepo.findByEmail(email)?.id).toBe(gmail)
  })

  it.each([
    'pre.view@example.com',
    'preview+x@example.com',
    'janedoe@googlemail.com',
    'janedoe@example.com',
  ])('does not match %s', (email) => {
    expect(userRepo.findByEmail(email)).toBeNull()
  })

  it('applies the dot and plus rules to googlemail.com', () => {
    const id = userRepo.createUser('sam.roe@googlemail.com', 'x', null).id
    expect(userRepo.findByEmail('SamRoe+a@googlemail.com')?.id).toBe(id)
  })

  it('refuses a second account in the database itself', () => {
    expect(() => userRepo.createUser('JaneDoe@gmail.com', 'x', null)).toThrow(/UNIQUE/)
  })

  it('logs in with different capitals', async () => {
    const res = await auth.request('/login', json({ email: 'Preview@example.com', password: 'pw' }))
    expect(res.status).toBe(200)
  })

  it('refuses to create a duplicate user', async () => {
    const app = new Hono().route('/', createAdminUsersRouter(userRepo))
    const res = await app.request('/', json({ email: 'PREVIEW@example.com', password: 'pw' }))
    expect(res.status).toBe(409)
  })

  it('refuses a second pending invite and claims into the existing account', async () => {
    setDb(db)
    const admin = new Hono<{ Variables: { userId: number } }>()
    admin.use('*', async (c, next) => {
      c.set('userId', preview)
      await next()
    })
    admin.route('/', createAdminInvitesRouter())
    const first = await admin.request('/', json({ email: 'jane.doe@gmail.com' }))
    expect(first.status).toBe(201)
    expect((await admin.request('/', json({ email: 'JaneDoe+x@gmail.com' }))).status).toBe(409)

    const { token } = (await first.json()) as { token: string }
    const claim = new Hono().route('/', createInvitesRouter(userRepo, sessionRepo))
    const before = userRepo.listAll().length
    expect((await claim.request(`/${token}/claim`, json({ password: 'new' }))).status).toBe(200)
    expect(userRepo.listAll()).toHaveLength(before)
    expect(bcrypt.compareSync('new', userRepo.findById(gmail)!.passwordHash)).toBe(true)
  })
})

describe('migration 0051 with colliding accounts', () => {
  afterEach(() => vi.restoreAllMocks())

  const applied = (db: Database.Database) =>
    db.prepare('SELECT 1 FROM schema_migrations WHERE id = ?').get(MIGRATION) !== undefined

  it('reports, changes nothing, keeps exact logins working, and applies once fixed', () => {
    const db = new Database(':memory:')
    migrate(db)
    db.exec('DROP INDEX idx_users_email_normalized')
    db.prepare('DELETE FROM schema_migrations WHERE id = ?').run(MIGRATION)
    const repo = new SqliteUserRepository(db)
    const a = repo.createUser('a@example.com', 'x', null).id
    const b = repo.createUser('A@example.com', 'y', null).id
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})

    expect(() => migrate(db)).not.toThrow()
    expect(error.mock.calls[0][0]).toContain(`id=${a} a@example.com`)
    expect(error.mock.calls[0][0]).toContain(`id=${b} A@example.com`)
    expect(applied(db)).toBe(false)
    expect(repo.listAll().map((u) => u.email)).toEqual(['a@example.com', 'A@example.com'])
    expect(repo.findByEmail('a@example.com')?.id).toBe(a)
    expect(repo.findByEmail('A@example.com')?.id).toBe(b)
    expect(repo.findByEmail('A@Example.com')).toBeNull()
    expect(repo.emailTaken('A@Example.com')).toBe(true)

    db.prepare('DELETE FROM users WHERE id = ?').run(b)
    migrate(db)
    expect(applied(db)).toBe(true)
    expect(repo.findByEmail('A@Example.com')?.id).toBe(a)
  })
})
