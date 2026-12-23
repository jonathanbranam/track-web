// Each player's present at the end of the finale (tw-xbph).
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
import { FINALE_OVER, tvFinale } from './xmasFinalePlay'
import { ENDING_MS, FIXED_MS } from '../utils/xmasFinalePresents'
import { STORY_MS } from '../utils/xmasPictures'
import { createAuthMiddleware } from '../middleware/auth'
import type { AppEnv } from '../types'

const ADMIN = '/api/xmas/admin/finale'
const GAMES = `${ADMIN}/games`

describe("the finale's presents", () => {
  let db: Database.Database
  let app: Hono<AppEnv>
  let repo: SqliteXmasRepository
  let admin: string
  let sam: string
  let kit: string
  let ann: string
  let samId: number
  let kitId: number
  let annId: number

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2026-12-24T20:00:00Z'))
    db = new Database(':memory:')
    db.pragma('foreign_keys = ON')
    migrate(db)
    const users = new SqliteUserRepository(db)
    users.upsert('owner@example.com', 'x')
    const ids = ['Sam', 'Kit', 'Ann'].map((name) => users.createUser(`${name}@example.com`, 'x', name).id)
    const social = new SqliteSocialRepository(db)
    const group = social.createGroup('Branams', null, 1)
    for (const id of ids) social.addMember(group.id, id)
    ;[samId, kitId, annId] = ids
    const sessions = new SqliteSessionRepository(db)
    ;[admin, sam, kit, ann] = [1, ...ids].map((id) => `sid=${createTestSession(sessions, id)}`)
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
  const game = async (kind: string, title: string, settings: object, extra: object = {}) =>
    send('POST', GAMES, { kind, title, settings, ...extra })
  const id = async (res: Response) => ((await res.json()) as any).game.id as number
  const clue = async (body: object) => expect((await send('POST', '/api/xmas/admin/game/clues', body)).status).toBe(200)
  const puzzle = async (name: string) => (await json('POST', '/api/xmas/admin/mysteries', { name })).id as number
  const solves = (mystery: number) => repo.mysteries.listSolves().filter((s) => s.mysteryId === mystery).map((s) => s.userId).sort()
  const phone = (cookie: string) => json('GET', '/api/xmas/play', undefined, cookie)
  const poll = () => tvFinale(repo)
  const scan = (publicId: string, cookie = sam) => json('POST', '/api/xmas/play/scan', { publicId }, cookie)
  const given = async (cookie: string) => ((await phone(cookie)).presents ?? []).map((p: any) => p.text)

  // A present for Sam, who registers it, and one for Kit, who never does. None for Ann.
  async function setUp(marks = true) {
    const mystery = await puzzle('Under the tree')
    const [first, second] = repo.createTags(2)
    const [samTag, kitTag] = repo.createTags(2)
    const presents = []
    for (const [publicId, userId, text] of [[samTag, samId, 'SAMS PRESENT'], [kitTag, kitId, 'KITS PRESENT']] as const) {
      const { gift } = repo.createGift(publicId, null, null) as { gift: { id: number; boxId: string } }
      await clue({ kind: 'gift', label: text, boxId: gift.boxId, opensAfter: { type: 'mystery', id: mystery, everyone: true }, texts: [{ userId, text }] })
      presents.push(gift.id)
    }
    repo.recordScan(samTag, samId)
    const settings = { items: [{ tag: first, label: 'EYE', rudy: 'Oh.' }, { tag: second, label: 'NOSE', rudy: 'Dark.' }], system: 'MEMORY', ...(marks && { marksPuzzle: mystery }) }
    const res = await game('scan-order', 'Modules', settings, { restoreSystem: true })
    expect(res.status).toBe(201)
    const gameId = await id(res)
    await start(gameId)
    return { mystery, gameId, first, second, presents }
  }
  const due = STORY_MS + FIXED_MS + ENDING_MS
  const finish = async ({ first, second }: { first: string; second: string }) => {
    await scan(first)
    await scan(second, kit)
  }
  const nothingYet = async (mystery: number) => {
    expect(solves(mystery)).toEqual([])
    const sent = JSON.stringify([poll(), await phone(sam), await phone(kit), await json('GET', '/api/xmas/game', undefined, sam), await json('GET', '/api/xmas/game', undefined, kit)])
    expect(sent).not.toContain('PRESENT')
  }

  it('refuses a story puzzle that is not there, and takes a game without the setting', async () => {
    expect((await game('message', 'x', { marksPuzzle: 99 }, { restoreSystem: true })).status).toBe(422)
    const plain = await id(await game('message', 'x', {}))
    expect((await send('PUT', `${GAMES}/${plain}`, { settings: { marksPuzzle: 99 } })).status).toBe(422)
    expect((await send('PUT', `${GAMES}/${plain}`, { settings: {} })).status).toBe(200)
  })

  it('gives each player only their own present, and only once the closing screen is up', async () => {
    const world = await setUp()
    await nothingYet(world.mystery)
    await finish(world)
    later(due - 1000)
    await nothingYet(world.mystery)
    later(5000)
    poll()
    expect(solves(world.mystery)).toEqual([samId, kitId, annId].sort())
    expect((await phone(sam)).presents).toEqual([{ boxId: repo.getGift(world.presents[0])!.boxId.toUpperCase(), paper: null, text: 'SAMS PRESENT' }])
    // Kit never registered theirs.
    expect(await given(kit)).toEqual(['KITS PRESENT'])
    expect(await given(ann)).toEqual([])
    // The admin does not play.
    expect((await send('GET', '/api/xmas/play')).status).toBe(404)
    for (const [cookie, other] of [[sam, 'KITS'], [kit, 'SAMS'], [ann, 'PRESENT']] as const) {
      expect(JSON.stringify(await phone(cookie))).not.toContain(other)
    }
    // An ordinary clue afterwards, with the finale off.
    await send('PUT', ADMIN, { on: false })
    await send('PUT', '/api/xmas/admin/phase', { phase: 'live' })
    const clues = async (cookie: string) => (await json('GET', '/api/xmas/game', undefined, cookie)).clues.map((c: any) => c.text)
    expect(await clues(kit)).toEqual(['KITS PRESENT'])
    expect(await clues(ann)).toEqual([])
  })

  it('marks once per run, however often the last module is scanned', async () => {
    const world = await setUp()
    await finish(world)
    await Promise.all([scan(world.second), scan(world.second, kit)])
    later(due + 5000)
    poll()
    expect(solves(world.mystery)).toHaveLength(3)
    // Taken back by hand for a rehearsal, it stays taken back.
    await send('DELETE', `/api/xmas/admin/mysteries/${world.mystery}/solved/family`)
    later(1000)
    poll()
    await scan(world.second)
    expect(solves(world.mystery)).toEqual([])
    expect(await given(sam)).toEqual([])
    // Played again, it marks again.
    await send('POST', `${ADMIN}/reset`)
    await start(world.gameId)
    await finish(world)
    later(due + 5000)
    poll()
    expect(solves(world.mystery)).toHaveLength(3)
  })

  it('keeps the mark when the full settings are saved', async () => {
    const world = await setUp()
    await finish(world)
    later(due + 5000)
    poll()
    await send('DELETE', `/api/xmas/admin/mysteries/${world.mystery}/solved/${kitId}`)
    const { settings } = await json('GET', '/api/xmas/admin/system')
    expect(settings).not.toHaveProperty('finaleMarked')
    expect((await send('PUT', '/api/xmas/admin/system', settings)).status).toBe(200)
    poll()
    expect(await given(sam)).toEqual(['SAMS PRESENT'])
    expect(solves(world.mystery)).toEqual([samId, annId].sort())
  })

  it('leaves the mark through a start-over, and marks when the finale is turned off first', async () => {
    const world = await setUp()
    await finish(world)
    await send('PUT', ADMIN, { on: false })
    expect(solves(world.mystery)).toHaveLength(3)
    await send('POST', `${ADMIN}/reset`)
    expect(solves(world.mystery)).toHaveLength(3)
  })

  it('marks nothing without the setting', async () => {
    const world = await setUp(false)
    await finish(world)
    later(due + 5000)
    poll()
    await send('PUT', ADMIN, { on: false })
    expect(solves(world.mystery)).toEqual([])
  })

  it("leaves the closing screen on the TV: no phone's pick is taken, and the Remote's is", async () => {
    const set = await setUp()
    await finish(set)
    later(due + 5_000)
    const before = JSON.stringify(poll())
    const shown = await phone(sam)
    expect(shown.closed).toBe(true)
    expect(shown.pictures).toBeUndefined()
    for (const body of [{ off: true }, { gameId: set.gameId, symbol: 'memory' }]) {
      const res = await send('POST', '/api/xmas/play/picture', body, sam)
      expect(res.status).toBe(409)
      expect(((await res.json()) as any).error).toBe(FINALE_OVER)
    }
    expect(JSON.stringify(poll())).toBe(before)
    expect((await send('POST', '/api/xmas/admin/finale/picture', { gameId: set.gameId, symbol: 'memory' })).status).toBe(200)
    expect(poll()).toMatchObject({ screen: 'picture', restored: true })
    await send('POST', '/api/xmas/admin/finale/picture', { off: true })
    expect(JSON.stringify(poll())).toBe(before)
  })
})
