// The fixes from the finale's playthrough (tw-vjvj).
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
import { AUTO_NEXT_MS } from './xmasFinale'
import { REPAIR_MS, STORY_MS } from '../utils/xmasPictures'
import { MOCK_MS, NO_RESPONSE_MS, SELF_TEST_MS, pickMock, playMs } from '../utils/xmasTestMode'
import { createAuthMiddleware } from '../middleware/auth'
import type { AppEnv } from '../types'

const ADMIN = '/api/xmas/admin/finale'
const GAMES = `${ADMIN}/games`

describe("the finale's playthrough fixes", () => {
  let db: Database.Database
  let app: Hono<AppEnv>
  let repo: SqliteXmasRepository
  let admin: string
  let sam: string

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2026-12-24T20:00:00Z'))
    db = new Database(':memory:')
    db.pragma('foreign_keys = ON')
    migrate(db)
    const users = new SqliteUserRepository(db)
    users.upsert('owner@example.com', 'x')
    const samId = users.createUser('sam@example.com', 'x', 'Sam').id
    const social = new SqliteSocialRepository(db)
    social.addMember(social.createGroup('Branams', null, 1).id, samId)
    const sessions = new SqliteSessionRepository(db)
    ;[admin, sam] = [1, samId].map((id) => `sid=${createTestSession(sessions, id)}`)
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
  const player = () => json('GET', '/api/xmas/play', undefined, sam)
  const remote = () => json('GET', ADMIN)
  const answer = async (value: string) => {
    const { gameId, run, step } = await player()
    return json('POST', '/api/xmas/play', { gameId, run, step, value }, sam)
  }
  const svg = (name: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 9"><title>${name}</title></svg>`
  const upload = (path: string, name: string) =>
    app.request(`${GAMES}/${path}`, { method: 'PUT', headers: { 'Content-Type': 'image/svg+xml', Cookie: admin }, body: svg(name) })
  const create = async (kind: string, title: string, settings: object, extra: object = {}): Promise<number> =>
    (await json('POST', GAMES, { kind, title, settings, ...extra })).game.id

  const SEQUENCE = ['left', 'coin']
  const MOCKS = ['MOCK ONE', 'MOCK TWO']

  // A puzzle step (a typed puzzle and the self-test), a message, and the memory step.
  const finale = async (extra: { rudy?: string } = {}, decoys: string[] = []) => {
    const tags = [repo.createClueTag(), repo.createClueTag()]
    const puzzles = [
      { symbol: 'star', answers: ['STILL ALIVE'], system: 'SOUND', ...extra },
      { symbol: 'stocking', system: 'SELF-TEST' },
    ]
    const room = await create('puzzle', 'Room', { puzzles, testMode: { sequence: SEQUENCE, solves: 'stocking', mocks: MOCKS } })
    const bargains = await create('message', 'Rudy bargains', {})
    const items = tags.map((tag, i) => ({ tag, label: `M${i}` }))
    const memory = await create('scan-order', 'Memory modules', { items, system: 'MEMORY', about: 'ABOUT', early: 'EARLY', ...(decoys.length && { decoys: decoys.map((tag) => ({ tag, label: 'BADONE', rudy: 'SPECIAL LINE' })) }) }, { restoreSystem: true })
    expect((await upload(`${room}/puzzles/stocking/picture`, 'service')).status).toBe(200)
    expect((await upload(`${room}/test-mode/picture`, 'pattern')).status).toBe(200)
    return { room, bargains, memory, tags }
  }
  const start = async (id: number) => {
    await send('PUT', ADMIN, { on: true })
    await send('POST', `${GAMES}/${id}/start`)
    await send('POST', `${GAMES}/${id}/start-now`)
    later(1000)
  }
  const press = (pressed: string[]) => json('POST', '/api/xmas/play/test', { pressed }, sam)
  const current = async () => (await remote()).currentGameId
  const pass = async () => {
    const started = await json('POST', '/api/xmas/terminal/pair', undefined, '')
    await send('POST', '/api/xmas/admin/terminal/approve', { code: started.code })
    const claimed = await send('POST', '/api/xmas/terminal/pair/claim', { secret: started.secret }, '')
    return claimed.headers.get('set-cookie')!.split(';')[0]
  }
  const solveRoom = async (room: number) => {
    await answer('star:still, alive!')
    await send('POST', `${GAMES}/${room}/mark`, { puzzle: 'stocking' })
  }

  it('takes the whole title however it is typed, not its last word', async () => {
    const { room } = await finale()
    await start(room)
    await answer('star:alive')
    expect((await remote()).puzzle.puzzles[0].solved).toBe(false)
    expect(JSON.stringify([tv(), await player()])).not.toContain('STILL')
    later(120_000)
    await answer('star:  Still-Alive ')
    expect((await remote()).puzzle.puzzles[0].solved).toBe(true)
  })

  it('starts the next step by itself, once, after the repairs have played', async () => {
    const { room, bargains, memory } = await finale({ rudy: 'Grr.' })
    await start(room)
    await solveRoom(room)
    expect((await remote()).after).toEqual({ done: 'All repaired.', next: 'Rudy bargains', seconds: (STORY_MS + 3_000 + AUTO_NEXT_MS) / 1000 })
    later(STORY_MS + 3_000 + AUTO_NEXT_MS - 100)
    expect(await current()).toBe(room)
    later(100)
    // The TV, a phone, the Remote and Next all at the same moment.
    tv()
    await Promise.all([player(), remote(), send('POST', `${ADMIN}/next`), player()])
    expect(await current()).toBe(bargains)
    expect(repo.finale.getGame(memory)!.run).toBeNull()
    // A message waits for the Remote.
    later(3_600_000)
    expect(await current()).toBe(bargains)
  })

  it("clears a player's hold on the TV when the next step starts", async () => {
    const { room, bargains, memory } = await finale()
    await start(room)
    await solveRoom(room)
    later(AUTO_NEXT_MS - 5_000)
    expect((await send('POST', '/api/xmas/play/picture', { gameId: memory, symbol: 'memory' }, sam)).status).toBe(200)
    expect(tv().hold).toBeDefined()
    later(6_000)
    // The TV's own poll starts it.
    expect(tv()).not.toHaveProperty('hold')
    expect(await current()).toBe(bargains)
    expect(repo.finale.tvHold()).toBeNull()
  })

  it('lets Next start it at once, and Start everything over cancel it', async () => {
    const { room, bargains, memory } = await finale()
    await start(room)
    await solveRoom(room)
    await send('POST', `${ADMIN}/next`)
    expect(await current()).toBe(bargains)
    later(600_000)
    expect(repo.finale.getGame(memory)!.run).toBeNull()

    await send('POST', `${ADMIN}/reset`)
    await start(room)
    await solveRoom(room)
    await send('POST', `${ADMIN}/reset`)
    later(600_000)
    expect((await remote()).games.map((g: any) => g.status)).toEqual(['not-played', 'not-played', 'not-played'])
  })

  it('never starts a step from further up the list', async () => {
    await create('message', 'Opening', {})
    const { room } = await finale()
    await start(room)
    await solveRoom(room)
    later(600_000)
    expect(await current()).toBe(room)
    expect((await remote()).after).toMatchObject({ next: 'Opening', seconds: null })
  })

  it('does not start anything with the finale off', async () => {
    const { room, bargains } = await finale()
    await start(room)
    await solveRoom(room)
    await send('PUT', ADMIN, { on: false })
    later(600_000)
    await remote()
    expect(repo.finale.getGame(bargains)!.run).toBeNull()
  })

  it("turns off with Start everything over only the restore the finale's last game turned on", async () => {
    const { memory } = await finale()
    const restored = () => repo.getSystemSettings().restored
    await start(memory)
    await send('POST', `${GAMES}/${memory}/finish`)
    expect((await remote()).restoredByFinale).toBe(true)
    // Saving the settings keeps the mark.
    repo.saveSystemSettings(repo.getSystemSettings())
    expect(tv().restore.percent).toBe(100)
    expect(tv().restore.systems.every((s: any) => s.ok)).toBe(true)
    await send('POST', `${ADMIN}/reset`)
    expect(restored()).toBe(false)

    await send('PUT', '/api/xmas/admin/restored', { restored: true })
    await start(memory)
    // Switched on by hand, the TV still shows no 100% over a fault.
    expect(tv().restore.percent).toBeLessThan(100)
    await send('POST', `${GAMES}/${memory}/finish`)
    await send('POST', `${ADMIN}/reset`)
    expect(restored()).toBe(true)
    expect(tv().restore.percent).toBeLessThan(100)
  })

  it("has a page for MEMORY from the start, and says what its modules are", async () => {
    const { room, memory, tags } = await finale()
    const scan = (publicId: string) => json('POST', '/api/xmas/play/scan', { publicId }, sam)
    await send('PUT', ADMIN, { on: true })
    // Before the finale's step begins and during it: the new words, and no try.
    await start(room)
    expect(await scan(tags[0])).toEqual({ counted: false, say: 'EARLY' })
    expect(repo.finale.listActions(memory)).toEqual([])
    expect((await player()).restore.systems.at(-1)).toMatchObject({ name: 'MEMORY', note: 'ABOUT' })
    expect((await player()).pictures.at(-1)).toMatchObject({ gameId: memory, symbol: 'memory', system: 'MEMORY' })
    await send('POST', '/api/xmas/play/picture', { gameId: memory, symbol: 'memory' }, sam)
    expect(tv()).toMatchObject({ screen: 'picture', picture: { symbol: 'memory' } })
    const shown = await send('GET', `/api/xmas/terminal/picture/${memory}/memory`, undefined, await pass())
    expect(await shown.text()).toContain('MEMORY')
    // With the finale off it gives nothing away, and so does any other tag.
    expect(await scan(repo.createClueTag())).toEqual({ counted: false })
    await send('PUT', ADMIN, { on: false })
    expect((await send('POST', '/api/xmas/play/scan', { publicId: tags[0] }, sam)).status).toBe(404)
    // Once the step has begun the module counts.
    await start(memory)
    expect((await scan(tags[0])).counted).toBe(true)
  })

  it('answers a wrong module scanned before the memory step as it does a right one', async () => {
    const decoy = repo.createClueTag()
    const { room, memory, tags } = await finale({}, [decoy])
    const scan = (publicId: string) => json('POST', '/api/xmas/play/scan', { publicId }, sam)
    await send('PUT', ADMIN, { on: true })
    await start(room)
    const right = await scan(tags[0])
    expect(right).toEqual({ counted: false, say: 'EARLY' })
    expect(await scan(decoy)).toEqual(right)
    expect(repo.finale.listActions(memory)).toEqual([])
    const seen = JSON.stringify([tv(), await player()])
    for (const secret of [decoy, 'BADONE', 'SPECIAL', 'decoy']) expect(seen).not.toContain(secret)
    // Getting ready, too.
    await send('POST', `${GAMES}/${memory}/start`)
    expect(await scan(decoy)).toEqual(right)
  })

  it("mocks a wrong self-test with a line that the TV and the log share, never twice in a row", async () => {
    const { room } = await finale()
    await start(room)
    const lines: string[] = []
    for (let i = 0; i < 4; i++) {
      await press(['start'])
      const logged = async () => (await player()).log?.filter((e: any) => e.kind === 'rudy').map((e: any) => e.text) ?? []
      // Not before the TV says it.
      expect((await logged()).length).toBe(i)
      later(playMs(['start']))
      expect(tv()).toMatchObject({ screen: 'test', phase: 'noresponse' })
      lines.push(tv().line)
      expect((await logged()).at(-1)).toBe(lines[i])
      later(NO_RESPONSE_MS + MOCK_MS)
    }
    expect(lines.every((line, i) => MOCKS.includes(line) && line !== lines[i - 1])).toBe(true)
    expect((await remote()).puzzle.attempts).toEqual([])
    expect(pickMock(['a', 'b'], 'a', 0)).toBe('b')
    expect(pickMock(['a'], 'a', 0.9)).toBe('a')
  })

  it("shows the test pattern as the solved self-test's page, and has no panel then", async () => {
    const { room } = await finale()
    await start(room)
    const terminal = await pass()
    const page = async () => (await send('GET', `/api/xmas/terminal/picture/${room}/stocking`, undefined, terminal)).text()
    await send('POST', '/api/xmas/play/picture', { gameId: room, symbol: 'stocking' }, sam)
    expect(await page()).toBe(svg('service'))
    later(1000)
    await press(SEQUENCE)
    later(playMs(SEQUENCE as any) + SELF_TEST_MS + 1000)
    const result = tv().picture
    expect(result.symbol).toBe('test-mode')
    expect((await player()).test).toBeUndefined()
    later(REPAIR_MS + 400_000)
    await send('POST', '/api/xmas/play/picture', { gameId: room, symbol: 'stocking' }, sam)
    // The same file at the same width, so at the same place on the screen.
    expect(tv()).toMatchObject({ screen: 'picture', picture: { symbol: 'stocking', width: result.width, v: result.v } })
    expect(await page()).toBe(svg('pattern'))
    expect((await send('POST', '/api/xmas/play/test', { pressed: SEQUENCE }, sam)).status).toBe(404)
  })
})
