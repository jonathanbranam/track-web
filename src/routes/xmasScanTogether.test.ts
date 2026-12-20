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

describe('scan together', () => {
  let db: Database.Database
  let app: Hono<AppEnv>
  let repo: SqliteXmasRepository
  let admin: string
  let sam: string
  let kit: string
  let samId: number
  let kitId: number
  /** A present, a place-clue tag, a blank tag (an ornament) and another. */
  let present: string
  let clue: string
  let ornament: string
  let other: string

  beforeEach(() => {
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
    ;[samId, kitId] = ids
    repo = new SqliteXmasRepository(db)
    const tokens = new SqliteApiTokenRepository(db)
    app = new Hono<AppEnv>()
    app.route('/api/xmas', createXmasTerminalRouter(repo))
    app.use('/api/xmas/*', createAuthMiddleware(tokens, sessions))
    app.route('/api/xmas', createXmasRouter(repo, sessions, tokens))
    ;[present, ornament, other] = repo.createTags(3)
    repo.createGift(present, 'Sam', 'SECRETNOTE', null)
    clue = repo.createClueTag()
  })

  const send = (method: string, path: string, body?: unknown, cookie = admin) =>
    app.request(path, {
      method,
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  const json = async (method: string, path: string, body?: unknown, cookie = admin) =>
    (await send(method, path, body, cookie)).json() as Promise<any>
  const create = async (settings: Record<string, unknown> = {}) =>
    (await json('POST', GAMES, { kind: 'scan-together', title: 'All at once', text: 'Go', settings: { tag: present, ...settings } })).game
  const start = async (id: number) => {
    await send('PUT', ADMIN, { on: true })
    await send('POST', `${GAMES}/${id}/start`)
    await send('POST', `${GAMES}/${id}/start-now`)
  }
  const scan = (cookie = sam, tag = present) => json('POST', '/api/xmas/play/scan', { publicId: tag }, cookie)
  const state = async (cookie = sam) => (await json('GET', '/api/xmas/play', undefined, cookie)).data
  const status = async (id: number) => (await json('GET', `${GAMES}/${id}`)).game.status
  const lit = async () => (await state()).players.filter((p: any) => p.in).map((p: any) => p.name)
  const after = (seconds: number) => vi.advanceTimersByTime(seconds * 1000)

  beforeEach(() => vi.useFakeTimers({ toFake: ['Date'] }))
  afterEach(() => vi.useRealTimers())

  it('is finished when everyone scans in time, and a second scan does nothing', async () => {
    const game = await create()
    await start(game.id)
    after(1000)
    expect(await state()).toMatchObject({ secondsLeft: null, limit: 180, tries: 1, late: false, you: 'missing' })
    expect(await scan()).toMatchObject({ counted: true, result: 'right' })
    after(100)
    expect(await scan()).toMatchObject({ result: 'repeat' })
    expect(await state()).toMatchObject({ secondsLeft: 80, you: 'in' })
    expect(await scan(kit)).toMatchObject({ result: 'right', game: { solved: true } })
    expect(await status(game.id)).toBe('solved')
    expect((await json('GET', '/api/xmas/scans', undefined, sam)).gifts).toHaveLength(1)
  })

  it('goes dark when the time runs out, and the next scan starts a new try', async () => {
    const game = await create({ timeLimitSeconds: 60 })
    await start(game.id)
    await scan()
    after(62)
    expect(await state()).toMatchObject({ secondsLeft: null, tries: 2, late: true, you: 'missing' })
    expect(await lit()).toEqual([])
    expect(await scan(kit)).toMatchObject({ result: 'right', game: { solved: false } })
    expect(await state()).toMatchObject({ secondsLeft: 60, tries: 2, late: false })
    expect(await lit()).toEqual(['Kit'])
    // The server's clock, at the scan itself: too late for this try, so it starts another.
    after(62)
    expect(await scan()).toMatchObject({ result: 'right' })
    expect(await state()).toMatchObject({ tries: 3 })
    expect(await status(game.id)).toBe('running')
  })

  it('needs only the players set, and others leave it alone', async () => {
    const game = await create({ players: [kitId] })
    await start(game.id)
    expect(await scan()).toEqual({ counted: false })
    expect(await state()).toMatchObject({ you: 'out', secondsLeft: null })
    expect(await scan(kit)).toMatchObject({ game: { solved: true } })
    expect((await send('POST', GAMES, { kind: 'scan-together', title: 'x', settings: { tag: present, players: [1] } })).status).toBe(422)
    expect((await send('POST', GAMES, { kind: 'scan-together', title: 'x', settings: { tag: 'nope' } })).status).toBe(422)
  })

  it('is finished by excusing or marking the last missing player', async () => {
    const game = await create()
    await start(game.id)
    await scan()
    await send('POST', `${GAMES}/${game.id}/excuse`, { userId: kitId })
    expect(await status(game.id)).toBe('solved')

    await send('POST', `${GAMES}/${game.id}/restart`)
    await send('POST', `${GAMES}/${game.id}/start-now`)
    await send('POST', `${GAMES}/${game.id}/excuse`, { userId: samId })
    expect(await status(game.id)).toBe('running')
    // An excused player's scan leaves the game alone.
    expect(await scan(sam)).toEqual({ counted: false })
    expect(await lit()).toEqual([])
    await send('POST', `${GAMES}/${game.id}/mark`, { userId: kitId })
    expect(await status(game.id)).toBe('solved')

    await send('POST', `${GAMES}/${game.id}/restart`)
    await send('POST', `${GAMES}/${game.id}/start-now`)
    expect((await send('POST', `${GAMES}/${game.id}/mark`, { userId: 1 })).status).toBe(409)
    await send('POST', `${GAMES}/${game.id}/mark`, { userId: samId })
    // Marking does not start the clock.
    expect(await state()).toMatchObject({ secondsLeft: null })
    await send('POST', `${GAMES}/${game.id}/mark`, { userId: kitId })
    expect(await status(game.id)).toBe('solved')
  })

  it('lights every name when finished from the Remote', async () => {
    const game = await create()
    await start(game.id)
    await send('POST', `${GAMES}/${game.id}/finish`)
    expect(await lit()).toEqual(['Kit', 'Sam'])
  })

  it('has no clock running after start over', async () => {
    const game = await create()
    await start(game.id)
    await scan()
    await send('POST', `${GAMES}/${game.id}/restart`)
    await send('POST', `${GAMES}/${game.id}/start-now`)
    expect(await state()).toMatchObject({ secondsLeft: null, tries: 1, late: false })
    expect(await lit()).toEqual([])
  })

  it('lets the Remote change the limit while the clock runs', async () => {
    const game = await create()
    await start(game.id)
    await scan()
    after(30)
    const limit = () => json('POST', `${GAMES}/${game.id}/time-limit`, { seconds: 300 })
    expect((await limit()).together).toMatchObject({ limit: 300, secondsLeft: 270 })
    expect((await limit()).together).toMatchObject({ secondsLeft: 270 })
    expect(await state()).toMatchObject({ secondsLeft: 270 })
  })

  it('can be in the list twice, each on its own', async () => {
    const first = await create()
    const second = await create({ tag: clue })
    await start(first.id)
    await scan()
    await scan(kit)
    await send('POST', `${GAMES}/${second.id}/start`)
    await send('POST', `${GAMES}/${second.id}/start-now`)
    expect(await lit()).toEqual([])
    expect(await scan(sam, present)).toEqual({ counted: false })
    expect(await scan(sam, clue)).toMatchObject({ result: 'right' })
    expect(await status(first.id)).toBe('solved')
    expect(repo.finale.listActions(first.id)).toHaveLength(2)
  })

  it('never offers its blank tag as free', async () => {
    await create({ tag: ornament })
    expect(repo.getTag(ornament)).toMatchObject({ game: true })
    expect(repo.finale.usesTag(ornament)).toBe(true)
    expect(repo.nextUnwrittenTag()).toBe(other)
    repo.deleteBlankTags()
    expect(repo.getTag(ornament)).not.toBeNull()
    expect(repo.getTag(other)).toBeNull()
  })

  it('tells the TV and phones no tag and nothing of the present', async () => {
    const game = await create()
    await start(game.id)
    const answer = await scan()
    const seen = [answer, await json('GET', '/api/xmas/play', undefined, kit), tvFinale(repo)]
    for (const body of seen) {
      for (const secret of [present, 'SECRETNOTE']) expect(JSON.stringify(body)).not.toContain(secret)
    }
    expect(Object.keys((seen[2] as any).data).sort()).toEqual(['elf', 'late', 'limit', 'players', 'secondsLeft', 'text', 'tries'])
  })
})
