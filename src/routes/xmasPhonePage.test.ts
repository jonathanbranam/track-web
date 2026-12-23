// The repair animations (tw-k483): a puzzle's second picture, shown as it is solved.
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
import { REPAIRING, tvFinale } from './xmasFinalePlay'
import { REPAIR_MS, SELF_TEST_BUSY, STORY_MS } from '../utils/xmasPictures'
import { NO_RESPONSE_MS, SELF_TEST_MS, playMs } from '../utils/xmasTestMode'
import { createAuthMiddleware } from '../middleware/auth'
import type { AppEnv } from '../types'

const ADMIN = '/api/xmas/admin/finale'
const GAMES = `${ADMIN}/games`

describe("the finale's phone page", () => {
  let db: Database.Database
  let app: Hono<AppEnv>
  let repo: SqliteXmasRepository
  let admin: string
  let sam: string
  let kit: string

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
  const tv = () => tvFinale(repo) as any
  const view = (cookie: string) => json('GET', '/api/xmas/play', undefined, cookie)
  const answer = async (value: string, cookie = sam) => {
    const { gameId, run, step } = await view(cookie)
    return send('POST', '/api/xmas/play', { gameId, run, step, value }, cookie)
  }
  const svg = (name: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 9"><title>${name}</title></svg>`
  const upload = (game: number, symbol: string, kind: 'picture' | 'repair', cookie = admin) =>
    app.request(`${GAMES}/${game}/puzzles/${symbol}/${kind}`, { method: 'PUT', headers: { 'Content-Type': 'image/svg+xml', Cookie: cookie }, body: svg(`${symbol}-${kind}`) })
  const pass = async () => {
    const started = await json('POST', '/api/xmas/terminal/pair', undefined, '')
    await send('POST', '/api/xmas/admin/terminal/approve', { code: started.code })
    const claimed = await send('POST', '/api/xmas/terminal/pair/claim', { secret: started.secret }, '')
    return claimed.headers.get('set-cookie')!.split(';')[0]
  }

  const room = async () => {
    const puzzles = [
      { symbol: 'star', answers: ['pie'], system: 'POWER', rudy: 'Hmm.' },
      { symbol: 'bell', answers: ['cake'], system: 'LAMPS', rudy: 'Oh.' },
      { symbol: 'candle', answers: ['jam'], system: 'SOUND' },
      { symbol: 'stocking', system: 'SELF-TEST' },
    ]
    const settings = { puzzles, testMode: { sequence: ['left', 'coin'], solves: 'stocking', text: 'TEST' } }
    const id: number = (await json('POST', GAMES, { kind: 'puzzle', title: 'Room', settings })).game.id
    for (const symbol of ['star', 'bell', 'candle', 'stocking']) expect((await upload(id, symbol, 'picture')).status).toBe(200)
    expect((await upload(id, 'star', 'repair')).status).toBe(200)
    await send('PUT', ADMIN, { on: true })
    await send('POST', `${GAMES}/${id}/start`)
    await send('POST', `${GAMES}/${id}/start-now`)
    later(1000)
    return id
  }
  const show = (id: number, symbol: string | null, cookie = sam) =>
    send('POST', '/api/xmas/play/picture', symbol ? { gameId: id, symbol } : { off: true }, cookie)
  const onTv = () => tv().picture?.symbol ?? null

  describe('the hold on the TV', () => {
    it('keeps it for the first to show something, then lets another take it', async () => {
      const id = await room()
      expect((await show(id, 'star')).status).toBe(200)
      expect(tv().hold).toMatchObject({ ms: 30_000, of: 30_000 })
      later(12_000)
      expect((await view(sam)).hold).toEqual({ mine: true, open: false, seconds: 18, by: 'Sam', showing: 'POWER' })
      expect((await view(kit)).hold).toEqual({ mine: false, open: false, seconds: 18, by: 'Sam', showing: 'POWER' })
      for (const symbol of ['bell', null]) {
        const refused = await show(id, symbol, kit)
        expect(refused.status).toBe(409)
        expect(await refused.json()).toEqual({ error: 'Sam has the TV. Try again in a moment.' })
      }
      expect(onTv()).toBe('star')
      expect((await show(id, null)).status).toBe(200)
      // The machine is up, and still Sam's: the bar goes on.
      expect(tv().hold).toMatchObject({ ms: 18_000 })
      expect((await show(id, 'bell', kit)).status).toBe(409)
      later(20_000)
      expect(tv().hold).toBeUndefined()
      expect((await view(sam)).hold).toMatchObject({ mine: true, open: true, seconds: 28 })
      expect((await view(kit)).hold).toBeUndefined()
      expect((await show(id, 'bell', kit)).status).toBe(200)
      expect((await show(id, 'star')).status).toBe(409)
      expect(onTv()).toBe('bell')
    })

    it('gives it to one of two presses at once', async () => {
      const id = await room()
      const both = await Promise.all([show(id, 'star', sam), show(id, 'bell', kit)])
      expect(both.map((r) => r.status)).toEqual([200, 409])
      expect(onTv()).toBe('star')
    })

    it('never stops the Remote, and ends with a solve, a test or a start-over', async () => {
      const id = await room()
      const held = async () => (await view(kit)).hold?.by ?? null
      await show(id, 'bell')
      expect((await send('POST', `${ADMIN}/picture`, { gameId: id, symbol: 'candle' })).status).toBe(200)
      expect(onTv()).toBe('candle')
      expect(await held()).toBe('Sam')
      await answer('candle:jam', kit)
      expect(await held()).toBeNull()
      expect((await show(id, 'bell', kit)).status).toBe(200)
      expect((await send('POST', `${ADMIN}/test`, { on: true })).status).toBe(200)
      expect((await view(sam)).hold).toBeUndefined()
      later(600_000)
      await show(id, 'bell')
      await send('POST', `${GAMES}/${id}/restart`)
      await send('POST', `${GAMES}/${id}/start-now`)
      expect(await held()).toBeNull()
    })
  })

  describe('while a repair plays', () => {
    it.each(['cake', 'wrong'])('takes no answer and no self-test: %s', async (typed) => {
      await room()
      await answer('star:pie')
      later(5000)
      const before = (await view(kit)).data
      const sent = await answer(`bell:${typed}`, kit)
      expect(sent.status).toBe(409)
      expect(await sent.json()).toEqual({ error: REPAIRING })
      for (const body of [{ pressed: ['left', 'coin'] }, { pressed: ['coin'] }, { again: true }]) {
        const test = await send('POST', '/api/xmas/play/test', body, kit)
        expect(await test.json()).toEqual({ error: REPAIRING })
      }
      const after = await view(kit)
      expect(after.repairing).toBe(true)
      // No try, no taunt and nothing kept.
      expect(after.data).toEqual(before)
      expect(tv().jeer ?? tv().data?.jeer ?? null).toBeNull()
      expect((await json('GET', ADMIN)).puzzle.attempts).toHaveLength(1)
      // The Remote is not blocked.
      expect((await send('POST', `${ADMIN}/test`, { on: true })).status).toBe(200)
      await send('POST', `${ADMIN}/test`, { on: false })
    })

    it('takes the same answer once it is over, the repair\'s own length later', async () => {
      await room()
      await answer('star:pie')
      // The animation and the story screen, and the TV's lag.
      later(37_000)
      expect((await answer('bell:cake', kit)).status).toBe(409)
      later(1_500)
      expect((await view(kit)).repairing).toBeUndefined()
      expect((await answer('bell:cake', kit)).status).toBe(200)
      expect((await view(kit)).data.puzzles.find((p: any) => p.symbol === 'bell').solved).toBe(true)
    })

    it('does not start a hold', async () => {
      const id = await room()
      await answer('star:pie')
      expect((await show(id, 'bell')).status).toBe(200)
      expect((await view(kit)).hold).toBeUndefined()
      expect((await show(id, 'candle', kit)).status).toBe(200)
    })
  })
})
