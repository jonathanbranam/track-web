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
import { PICTURE_HOLD_MS, PICTURE_MAX_BYTES } from '../utils/xmasPictures'
import { createAuthMiddleware } from '../middleware/auth'
import type { AppEnv } from '../types'

const ADMIN = '/api/xmas/admin/finale'
const GAMES = `${ADMIN}/games`

describe("the finale's pictures", () => {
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

  const start = async (id: number) => {
    await send('PUT', ADMIN, { on: true })
    await send('POST', `${GAMES}/${id}/start`)
    await send('POST', `${GAMES}/${id}/start-now`)
  }
  const view = async (cookie = sam) => (await json('GET', '/api/xmas/play', undefined, cookie)).data
  const answer = async (value: string, cookie = sam) => {
    const shown = await json('GET', '/api/xmas/play', undefined, cookie)
    const { gameId, run, step } = shown
    return (await json('POST', '/api/xmas/play', { gameId, run, step, value }, cookie)).data
  }
  const tv = () => tvFinale(repo) as any
  const remote = () => json('GET', ADMIN)

  const PNG = Buffer.from('89504e470d0a1a0a0000000d49484452', 'hex')
  const SVG = Buffer.from('<?xml version="1.0"?>\n<!-- test -->\n<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 9"/>')
  const picture = (game: number, symbol: string) => `${GAMES}/${game}/puzzles/${symbol}/picture`
  const upload = (path: string, body: Buffer, type: string, cookie = admin) =>
    app.request(path, { method: 'PUT', headers: { 'Content-Type': type, Cookie: cookie }, body: new Uint8Array(body) })

  const puzzles = [
    { symbol: 'star', answers: ['pie'] },
    { symbol: 'bell', answers: ['cake'], waitsFor: ['star'] },
  ]
  const room = async () => {
    const res = await send('POST', GAMES, { kind: 'puzzle', title: 'Room', settings: { puzzles } })
    return ((await res.json()) as any).game.id as number
  }
  const pass = async () => {
    const started = await json('POST', '/api/xmas/terminal/pair', undefined, '')
    await send('POST', '/api/xmas/admin/terminal/approve', { code: started.code })
    const claimed = await send('POST', '/api/xmas/terminal/pair/claim', { secret: started.secret }, '')
    return claimed.headers.get('set-cookie')!.split(';')[0]
  }
  const fetchTv = (game: number, symbol: string, cookie: string) => send('GET', `/api/xmas/terminal/picture/${game}/${symbol}`, undefined, cookie)

  it('takes a PNG or an SVG and nothing else, and never lists the file', async () => {
    const id = await room()
    expect((await upload(picture(id, 'star'), PNG, 'image/jpeg')).status).toBe(415)
    expect((await upload(picture(id, 'star'), SVG, 'image/png')).status).toBe(422)
    expect((await upload(picture(id, 'star'), Buffer.from('<svg width="3"/>'), 'image/svg+xml')).status).toBe(422)
    expect((await upload(picture(id, 'star'), Buffer.alloc(PICTURE_MAX_BYTES + 1), 'image/png')).status).toBe(413)
    expect((await upload(picture(id, 'tree'), PNG, 'image/png')).status).toBe(404)
    expect((await upload(`${picture(id, 'star')}?width=200`, PNG, 'image/png')).status).toBe(422)
    expect((await upload(picture(id, 'star'), PNG, 'image/png', sam)).status).toBe(403)
    expect((await upload(`${picture(id, 'star')}?width=50`, SVG, 'image/svg+xml')).status).toBe(200)

    const listed = (await json('GET', `${GAMES}/${id}`)).game
    expect(listed.pictures.star).toMatchObject({ type: 'image/svg+xml', width: 50, bytes: SVG.length })
    expect(listed.settings.pictures).toBeUndefined()
    // Settings sent back as listed leave the picture; a puzzle taken out takes its own.
    await send('PUT', `${GAMES}/${id}`, { settings: listed.settings })
    expect((await send('GET', picture(id, 'star'))).status).toBe(200)
    await send('PUT', `${GAMES}/${id}`, { settings: { puzzles: [{ symbol: 'tree' }] } })
    expect((await json('GET', `${GAMES}/${id}`)).game.pictures).toEqual({})
  })

  it('refuses a picture to the TV and players until its puzzle is reached', async () => {
    const id = await room()
    await upload(picture(id, 'star'), PNG, 'image/png')
    await upload(picture(id, 'bell'), SVG, 'image/svg+xml')
    const screen = await pass()
    expect((await fetchTv(id, 'star', screen)).status).toBe(404)
    await send('PUT', ADMIN, { on: true })
    await send('POST', `${GAMES}/${id}/start`)
    // Getting ready: nothing yet.
    expect((await fetchTv(id, 'star', screen)).status).toBe(404)
    expect((await send('POST', `${ADMIN}/picture`, { gameId: id, symbol: 'star' })).status).toBe(409)
    await send('POST', `${GAMES}/${id}/start-now`)
    const got = await fetchTv(id, 'star', screen)
    expect(got.status).toBe(200)
    expect(got.headers.get('content-security-policy')).toContain('sandbox')
    expect(Buffer.from(await got.arrayBuffer())).toEqual(PNG)
    expect((await fetchTv(id, 'bell', screen)).status).toBe(404)
    expect((await fetchTv(id, 'star', sam)).status).toBe(401)
    expect((await send('GET', picture(id, 'star'), undefined, sam)).status).toBe(403)
    expect((await send('POST', `${ADMIN}/picture`, { gameId: id, symbol: 'bell' })).status).toBe(409)
    await send('PUT', ADMIN, { on: false })
    expect((await fetchTv(id, 'star', screen)).status).toBe(404)
  })

  it('comes up by itself only when its puzzle is the only one open', async () => {
    const res = await send('POST', GAMES, { kind: 'puzzle', title: 'Two', settings: { puzzles: [{ symbol: 'star', answers: ['pie'] }, { symbol: 'bell', answers: ['cake'] }] } })
    const id = ((await res.json()) as any).game.id
    await upload(picture(id, 'bell'), PNG, 'image/png')
    await start(id)
    expect(tv().screen).toBe('game')
    later(1000)
    await answer('star:pie')
    later(PICTURE_HOLD_MS)
    expect(tv().picture.symbol).toBe('bell')
  })

  const machineRoom = async () => {
    const puzzles = [
      { symbol: 'star', system: 'POWER', answers: ['pie'] },
      { symbol: 'bell', system: 'LAMPS', answers: ['cake'], waitsFor: ['star'] },
    ]
    const res = await send('POST', GAMES, { kind: 'puzzle', title: 'Machine', settings: { puzzles } })
    const id: number = ((await res.json()) as any).game.id
    await upload(picture(id, 'star'), PNG, 'image/png')
    await upload(picture(id, 'bell'), PNG, 'image/png')
    return id
  }

  it('stays on the machine, with one system open too, until one is picked, and is back after a solve', async () => {
    const id = await machineRoom()
    // Left by an earlier version: nothing reads it.
    db.prepare(`INSERT INTO xmas_settings (id, data) VALUES (1, '{"finaleBegan":{"${id}":"2030-01-01T00:00:00Z"}}') ON CONFLICT(id) DO UPDATE SET data = excluded.data`).run()
    await start(id)
    later(3_600_000)
    expect(tv().screen).toBe('game')
    const show = (body: object) => send('POST', '/api/xmas/play/picture', body, sam)
    expect((await show({ gameId: id, symbol: 'star' })).status).toBe(200)
    later(3_600_000)
    expect(tv().picture.symbol).toBe('star')
    expect((await json('GET', '/api/xmas/play', undefined, kit)).pictures).toMatchObject([{ symbol: 'star', shown: true }])
    expect((await remote()).pictures).toMatchObject([{ symbol: 'star', shown: true }])
    // Not open yet: refused, and not named.
    expect((await show({ gameId: id, symbol: 'bell' })).status).toBe(404)
    expect((await send('POST', `${ADMIN}/picture`, { gameId: id, symbol: 'bell' })).status).toBe(409)
    later(1000)
    await answer('star:pie')
    later(3_600_000)
    expect(tv().screen).toBe('game')
    expect((await json('GET', '/api/xmas/play', undefined, sam)).pictures.map((p: any) => p.shown)).toEqual([false, false])
  })

  it("names a puzzle's system to the phones, which bring its picture up while another is open too", async () => {
    const res = await send('POST', GAMES, { kind: 'puzzle', title: 'Both', settings: { puzzles: [{ symbol: 'bell', system: 'LAMPS', answers: ['beam'] }, { symbol: 'candle', system: 'SOUND', answers: ['alive'] }] } })
    const id = ((await res.json()) as any).game.id
    await upload(picture(id, 'bell'), SVG, 'image/svg+xml')
    await start(id)
    expect(tv().screen).toBe('game')
    const listed = async () => (await json('GET', '/api/xmas/play', undefined, sam)).pictures
    const show = (body: object) => send('POST', '/api/xmas/play/picture', body, sam)
    expect(await listed()).toEqual([{ gameId: id, symbol: 'bell', system: 'LAMPS', shown: false }])
    await show({ gameId: id, symbol: 'bell' })
    expect(tv().picture.symbol).toBe('bell')
    expect((await json('GET', ADMIN)).pictures).toMatchObject([{ symbol: 'bell', system: 'LAMPS' }])
    await show({ off: true })
    expect(tv().screen).toBe('game')
  })

  it('lets a player show a reached picture and go back, and tells of no other', async () => {
    const id = await room()
    await upload(picture(id, 'star'), PNG, 'image/png')
    await upload(picture(id, 'bell'), SVG, 'image/svg+xml')
    await start(id)
    const listed = async () => (await json('GET', '/api/xmas/play', undefined, sam)).pictures
    const show = (body: object) => send('POST', '/api/xmas/play/picture', body, sam)
    expect(await listed()).toEqual([{ gameId: id, symbol: 'star', shown: true }])
    expect((await show({ off: true })).status).toBe(200)
    expect(tv().screen).toBe('game')
    expect(await listed()).toEqual([{ gameId: id, symbol: 'star', shown: false }])
    await show({ gameId: id, symbol: 'star' })
    expect(tv().picture.symbol).toBe('star')
    // Not reached and no such picture answer alike.
    expect((await show({ gameId: id, symbol: 'bell' })).status).toBe(404)
    expect((await show({ gameId: id, symbol: 'tree' })).status).toBe(404)
  })

  it('shows the open picture, makes way after a solve, and brings any back', async () => {
    const id = await room()
    await upload(`${picture(id, 'star')}?width=40`, PNG, 'image/png')
    await upload(picture(id, 'bell'), SVG, 'image/svg+xml')
    await start(id)
    expect(tv()).toMatchObject({ screen: 'picture', picture: { gameId: id, symbol: 'star', width: 40 } })
    const first = tv().picture.v
    await upload(picture(id, 'star'), SVG, 'image/svg+xml')
    expect(tv().picture.v).not.toBe(first)
    expect(tv().picture.width).toBe(40)

    await send('POST', `${ADMIN}/picture`, { off: true })
    expect(tv().screen).toBe('game')
    later(1000)
    await answer('star:pie')
    expect(tv().screen).toBe('game')
    later(PICTURE_HOLD_MS)
    expect(tv().picture.symbol).toBe('bell')
    const remote = await json('GET', ADMIN)
    expect(remote.pictures.map((p: any) => p.symbol).sort()).toEqual(['bell', 'star'])
    expect(remote.picture.symbol).toBe('bell')

    later(1000)
    await answer('bell:cake')
    later(PICTURE_HOLD_MS)
    expect(tv().screen).toBe('game')
    await send('POST', `${ADMIN}/picture`, { gameId: id, symbol: 'star' })
    expect(tv().picture.symbol).toBe('star')
    await send('POST', `${ADMIN}/board`)
    expect(tv().screen).toBe('board')
    await send('POST', `${ADMIN}/picture`, { gameId: id, symbol: 'bell' })
    expect(tv().picture.symbol).toBe('bell')
    // Saving the system's settings keeps the choice; starting over forgets it.
    repo.saveSystemSettings(repo.getSystemSettings())
    expect(tv().picture.symbol).toBe('bell')
    await send('POST', `${ADMIN}/reset`)
    expect(tv().screen).toBe('begun')
    expect((await json('GET', ADMIN)).pictures).toEqual([])
  })
})
