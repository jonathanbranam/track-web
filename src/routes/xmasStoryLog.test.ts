import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Hono } from 'hono'
import Database from 'better-sqlite3'
import { migrate } from '../db'
import { createTestSession } from '../test-utils/db'
import { SqliteXmasRepository } from '../repositories/sqlite/xmas.repository'
import { SqliteApiTokenRepository } from '../repositories/sqlite/apiToken.repository'
import { SqliteSessionRepository } from '../repositories/sqlite/session.repository'
import { SqliteSocialRepository } from '../repositories/sqlite/social.repository'
import { SqliteUserRepository } from '../repositories/sqlite/user.repository'
import { createXmasRouter } from './xmas'
import { createXmasTerminalRouter } from './xmasTerminal'
import { tvFinale } from './xmasFinalePlay'
import { createAuthMiddleware } from '../middleware/auth'
import type { AppEnv } from '../types'

const ADMIN = '/api/xmas/admin/finale'
const GAMES = `${ADMIN}/games`

describe('the finale story and log', () => {
  let db: Database.Database
  let app: Hono<AppEnv>
  let repo: SqliteXmasRepository
  let admin: string
  let sam: string
  let kit: string
  let tags: string[]

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2026-12-24T20:00:00Z'))
    db = new Database(':memory:')
    db.pragma('foreign_keys = ON')
    migrate(db)
    const users = new SqliteUserRepository(db)
    users.upsert('owner@example.com', 'x')
    const ids = ['Sam', 'Kit'].map((name) => users.createUser(`${name}@example.com`, 'x', name).id)
    const social = new SqliteSocialRepository(db)
    const group = social.createGroup('Branams', null, 1)
    for (const id of ids) social.addMember(group.id, id)
    const sessions = new SqliteSessionRepository(db)
    ;[admin, sam, kit] = [1, ...ids].map((id) => `sid=${createTestSession(sessions, id)}`)
    repo = new SqliteXmasRepository(db)
    const tokens = new SqliteApiTokenRepository(db)
    app = new Hono<AppEnv>()
    app.route('/api/xmas', createXmasTerminalRouter(repo))
    app.use('/api/xmas/*', createAuthMiddleware(tokens, sessions))
    app.route('/api/xmas', createXmasRouter(repo, sessions, tokens))
    tags = repo.createTags(3)
  })
  afterEach(() => vi.useRealTimers())

  const send = (method: string, path: string, body?: unknown, cookie = admin) =>
    app.request(path, {
      method,
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  const json = async (method: string, path: string, body?: unknown, cookie = admin) =>
    (await send(method, path, body, cookie)).json() as Promise<any>
  const later = (ms: number) => vi.setSystemTime(Date.now() + ms)

  const puzzles = [
    { symbol: 'star', system: 'POWER', clue: 'STARCLUE', answers: ['one'], gives: 'STARGIVES', rudy: 'STARRUDY', hints: ['HINTONE', 'HINTTWO'] },
    { symbol: 'bell', system: 'LAMPS', clue: 'BELLCLUE', answers: ['two'], gives: 'BELLGIVES', waitsFor: ['star'] },
  ]
  const create = async (kind: string, title: string, settings: object, extra: object = {}) =>
    (await json('POST', GAMES, { kind, title, text: `${title}TEXT`, settings, ...extra })).game.id as number
  const start = async (id: number) => {
    await send('POST', `${GAMES}/${id}/start`)
    await send('POST', `${GAMES}/${id}/start-now`)
  }
  const player = () => json('GET', '/api/xmas/play', undefined, sam)
  const log = async () => ((await player()).log ?? []).map((e: any) => e.text)
  const answer = async (value: string) => {
    const { gameId, run, step } = await player()
    await send('POST', '/api/xmas/play', { gameId, run, step, value }, sam)
  }

  it('lists only what has been shown, oldest first, until everything is started over', async () => {
    const message = await create('message', 'Hello', {})
    const step = await create('puzzle', 'Room', { puzzles })
    await send('PUT', ADMIN, { on: true })
    expect(await log()).toEqual([])
    await start(message)
    later(1000)
    await start(step)
    expect(await log()).toEqual(['HelloTEXT', 'RoomTEXT', 'STARCLUE'])
    later(1000)
    await send('POST', `${GAMES}/${step}/hint`, { puzzle: 'star', shown: 0 })
    later(1000)
    await answer('star:one')
    expect(await log()).toEqual(['HelloTEXT', 'RoomTEXT', 'STARCLUE', 'HINTONE', 'STARGIVES', 'STARRUDY', 'BELLCLUE'])
    expect(JSON.stringify(await player())).not.toContain('HINTTWO')
    // Finished from the Remote: what the rest gave is shown, and stays.
    later(1000)
    await send('POST', `${GAMES}/${step}/finish`)
    expect(await log()).toContain('BELLGIVES')
    expect((tvFinale(repo) as any).restore.systems.map((s: any) => s.rudy)).toEqual(['STARRUDY', undefined])
    await send('POST', `${ADMIN}/reset`)
    expect(await log()).toEqual([])
  })

  it('never shows the clue of a puzzle the Remote finished while it was locked', async () => {
    const step = await create('puzzle', 'Room', { puzzles })
    await send('PUT', ADMIN, { on: true })
    await start(step)
    await send('POST', `${GAMES}/${step}/finish`)
    expect(await log()).not.toContain('BELLCLUE')
    expect(await log()).toContain('STARCLUE')
  })

  it('says a line as each light comes on, and keeps it after a slip', async () => {
    const items = tags.map((tag, i) => ({ tag, label: `L${i}`, rudy: `FADE${i}` }))
    const order = await create('scan-order', 'Modules', { items, system: 'MEMORY' })
    await send('PUT', ADMIN, { on: true })
    await start(order)
    const scan = async (i: number) => {
      later(1000)
      await send('POST', '/api/xmas/play/scan', { publicId: tags[i] }, sam)
    }
    const tv = () => (tvFinale(repo) as any).data
    await scan(0)
    expect(tv().line).toBe('FADE0')
    await scan(2)
    expect(tv().line).toBeUndefined()
    expect(await log()).toEqual(['ModulesTEXT', 'FADE0'])
    for (const i of [0, 1, 2]) await scan(i)
    expect(await log()).toEqual(['ModulesTEXT', 'FADE0', 'FADE1', 'FADE2'])
    expect((tvFinale(repo) as any).restore.systems[0].rudy).toBe('FADE2')
  })
})
