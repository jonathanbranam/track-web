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
import { NO_RESPONSE_MS, SELF_TEST_MS, playMs } from '../utils/xmasTestMode'
import { REPAIR_MS, STORY_MS } from '../utils/xmasPictures'
import { createAuthMiddleware } from '../middleware/auth'
import type { AppEnv } from '../types'

const ADMIN = '/api/xmas/admin/finale'
const GAMES = `${ADMIN}/games`

describe("the finale's test mode", () => {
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
  const picture = (game: number, symbol: string) => `${GAMES}/${game}/puzzles/${symbol}/picture`
  const pass = async () => {
    const started = await json('POST', '/api/xmas/terminal/pair', undefined, '')
    await send('POST', '/api/xmas/admin/terminal/approve', { code: started.code })
    const claimed = await send('POST', '/api/xmas/terminal/pair/claim', { secret: started.secret }, '')
    return claimed.headers.get('set-cookie')!.split(';')[0]
  }
  const fetchTv = (game: number, symbol: string, cookie: string) => send('GET', `/api/xmas/terminal/picture/${game}/${symbol}`, undefined, cookie)

  const upload = (path: string, body: Buffer, type: string, cookie = admin) =>
    app.request(path, { method: 'PUT', headers: { 'Content-Type': type, Cookie: cookie }, body: new Uint8Array(body) })

  const SEQUENCE = ['left', 'left', 'right', 'coin'] as const
  // From "Run test" to the self-test, and to the end of NO RESPONSE.
  const PLAY = playMs([...SEQUENCE])
  const silent = (pressed: number) => pressed * 1000 + 2500 + NO_RESPONSE_MS
  const room = async (testMode: object = { sequence: SEQUENCE, seconds: 60, text: 'WATCH THE CORNERS', system: 'SELF-TEST' }) => {
    const settings = { puzzles: [{ symbol: 'star', answers: ['pie'], system: 'POWER' }, { symbol: 'bell', answers: ['cake'] }], testMode }
    const res = await send('POST', GAMES, { kind: 'puzzle', title: 'Room', settings })
    return ((await res.json()) as any).game.id as number
  }
  const press = (body: object, cookie = sam) => json('POST', '/api/xmas/play/test', body, cookie)
  const panel = async (cookie = sam) => (await json('GET', '/api/xmas/play', undefined, cookie)).test
  const system = async () => (await json('GET', '/api/xmas/play', undefined, sam)).restore.systems.find((s: any) => s.name === 'SELF-TEST')

  it('has a panel only once the game has begun, and never tells the sequence or the result', async () => {
    const id = await room()
    await send('PUT', ADMIN, { on: true })
    await send('POST', `${GAMES}/${id}/start`)
    expect(await panel()).toBeUndefined()
    expect((await send('POST', '/api/xmas/play/test', { pressed: SEQUENCE }, sam)).status).toBe(404)
    await send('POST', `${GAMES}/${id}/start-now`)
    expect(await panel()).toEqual({ system: 'SELF-TEST', up: false })
    const told = JSON.stringify([await json('GET', '/api/xmas/play', undefined, sam), tv()])
    expect(told).not.toContain('coin')
    expect(told).not.toContain('CORNERS')
    expect(await system()).toMatchObject({ ok: false, gives: null })
    expect((await json('GET', ADMIN)).games[0].systems).toEqual(['POWER', 'SELF-TEST'])
  })

  it('plays a wrong one out on the TV, then NO RESPONSE, then goes back, with no wait or lock', async () => {
    await start(await room())
    const pressed = ['coin', 'left']
    for (let i = 0; i < 3; i++) {
      const said = await press({ pressed })
      expect(said).toMatchObject({ wrong: true, out: playMs(['coin', 'left']) })
      expect(said.game.test).toEqual({ system: 'SELF-TEST', up: false, playing: true })
      expect(tv()).toMatchObject({ screen: 'test', phase: 'playing', pressed })
      later(playMs(['coin', 'left']))
      expect(tv()).toMatchObject({ screen: 'test', phase: 'noresponse' })
      expect(tv().pressed).toBeUndefined()
      expect(await panel()).toEqual({ system: 'SELF-TEST', up: false, wait: true })
      later(NO_RESPONSE_MS)
      expect(tv().screen).toBe('game')
      expect(await panel()).toEqual({ system: 'SELF-TEST', up: false })
    }
    expect(await system()).toMatchObject({ ok: false })
  })

  it('tells nothing of how right a wrong one was, nor the sequence before it is entered', async () => {
    await start(await room())
    const told = async (pressed: string[]) => {
      const sent = await press({ pressed })
      const shown = tv()
      later(playMs(['coin', 'coin', 'coin', 'coin']))
      const after = tv()
      expect(JSON.stringify([sent, after])).not.toMatch(/left|right|correct/)
      later(NO_RESPONSE_MS)
      return { sent: { ...sent, game: { ...sent.game, log: undefined } }, after, keys: Object.keys(shown) }
    }
    const near = await told(['coin', 'coin', 'coin', 'start'])
    const far = await told(['start', 'start', 'start', 'start'])
    expect(near).toEqual(far)
  })

  it('looks the same while playing, right or wrong', async () => {
    await start(await room())
    await press({ pressed: ['coin', 'coin', 'coin', 'coin'] })
    const wrong = tv()
    later(silent(4))
    await press({ pressed: SEQUENCE })
    const right = tv()
    expect({ ...right, run: 0, pressed: 0, systems: 0 }).toEqual({ ...wrong, run: 0, pressed: 0, systems: 0 })
  })

  it('does not cut off one being played', async () => {
    await start(await room())
    await press({ pressed: ['coin'] })
    for (const at of [0, playMs(['coin'])]) {
      later(at)
      expect(await press({ pressed: SEQUENCE }, kit)).toMatchObject({ wrong: false, busy: true })
      expect(tv().phase).not.toBe('running')
    }
    later(NO_RESPONSE_MS)
    await press({ pressed: SEQUENCE })
    expect(await press({ pressed: ['coin'] }, kit)).toMatchObject({ wrong: false, busy: true })
    expect(tv()).toMatchObject({ phase: 'playing', pressed: SEQUENCE })
    // With the result up a wrong one is told so, and the card being held to it stays.
    later(PLAY + SELF_TEST_MS)
    expect(await press({ pressed: ['coin'] }, kit)).toMatchObject({ wrong: true })
    expect(tv().phase).toBe('result')
  })

  it('takes no self-test from a phone while a story screen is under way', async () => {
    const settings = {
      puzzles: [{ symbol: 'star', answers: ['pie'], system: 'POWER', rudy: 'Hm.' }, { symbol: 'bell', answers: ['cake'] }],
      testMode: { sequence: SEQUENCE, seconds: 60 },
    }
    const id = ((await json('POST', GAMES, { kind: 'puzzle', title: 'Room', settings })) as any).game.id
    await start(id)
    await answer('star:pie')
    later(1000)
    expect(await press({ pressed: ['coin'] })).toEqual({ error: REPAIRING })
    expect(tv().screen).toBe('game')
    expect(await panel()).toEqual({ up: false })
    later(17_000)
    await press({ pressed: ['coin'] })
    expect(tv()).toMatchObject({ screen: 'test', phase: 'playing' })
  })

  it('runs the self-test then the result, once for two phones, and ends by itself', async () => {
    await start(await room())
    await press({ pressed: SEQUENCE })
    expect(tv()).toMatchObject({ screen: 'test', phase: 'playing', pressed: SEQUENCE })
    later(2000)
    expect((await press({ pressed: SEQUENCE }, kit)).wrong).toBe(false)
    later(PLAY - 2000)
    expect(tv()).toEqual({ screen: 'test', phase: 'running', lit: true })
    expect(await panel()).toEqual({ system: 'SELF-TEST', up: true, playing: true })
    later(SELF_TEST_MS)
    expect(tv()).toEqual({ screen: 'test', phase: 'result', text: 'WATCH THE CORNERS' })
    expect(await panel(kit)).toEqual({ system: 'SELF-TEST', up: true })
    expect(await system()).toMatchObject({ ok: true })
    later(60_000)
    expect(tv().screen).toBe('game')
    expect(await panel()).toEqual({ system: 'SELF-TEST', up: false })
    // Again, as often as they like; still repaired.
    await press({ pressed: SEQUENCE })
    expect(tv().phase).toBe('playing')
  })

  it('is ended and run again by any player, and by the Remote', async () => {
    const id = await room()
    await upload(picture(id, 'star'), PNG, 'image/png')
    await start(id)
    await press({ pressed: SEQUENCE })
    later(PLAY + SELF_TEST_MS)
    later(30_000)
    await press({ again: true }, kit)
    // Only the test: nothing is played again.
    expect(tv()).toEqual({ screen: 'test', phase: 'running' })
    await press({ off: true }, kit)
    // To the systems, not to a picture underneath.
    expect(tv().screen).toBe('game')
    // Again does nothing with no result up.
    await press({ again: true })
    expect(tv().screen).toBe('game')
    await send('POST', `${ADMIN}/test`, { on: true })
    expect(tv().screen).toBe('test')
    expect((await json('GET', ADMIN)).test).toEqual({ title: 'Room', up: true })
    await send('POST', `${ADMIN}/test`, { on: false })
    expect(tv().screen).toBe('game')
    expect((await send('POST', `${ADMIN}/test`, { on: true }, sam)).status).toBe(403)
  })

  it('solves a puzzle, from when that puzzle is open, on the first run', async () => {
    const settings = {
      puzzles: [
        { symbol: 'star', answers: ['pie'] },
        { symbol: 'stocking', system: 'SELF-TEST', waitsFor: ['star'], gives: 'IT RUNS' },
        { symbol: 'bell', answers: ['cake'], waitsFor: ['stocking'], clue: 'LOOK' },
      ],
      testMode: { sequence: SEQUENCE, seconds: 60, solves: 'stocking' },
    }
    const id = ((await json('POST', GAMES, { kind: 'puzzle', title: 'Room', settings })) as any).game.id
    await start(id)
    expect(await panel()).toBeUndefined()
    // Refused alike, right or wrong.
    for (const pressed of [SEQUENCE, ['coin']]) expect((await send('POST', '/api/xmas/play/test', { pressed }, sam)).status).toBe(404)
    await answer('star:pie')
    expect(await panel()).toEqual({ system: 'SELF-TEST', up: false })
    await press({ pressed: SEQUENCE }, kit)
    expect(tv().screen).toBe('test')
    const solved = (await view()).puzzles
    expect(solved[1]).toMatchObject({ solved: true, by: 'Kit', gives: 'IT RUNS' })
    expect(solved[2]).toMatchObject({ clue: 'LOOK' })
    expect(await system()).toMatchObject({ ok: true })
    expect((await json('GET', ADMIN)).games[0].systems).toEqual(['SELF-TEST'])
    later(PLAY + SELF_TEST_MS + 60_000)
    await press({ pressed: SEQUENCE })
    expect((await view()).puzzles[1].by).toBe('Kit')
  })

  it('keeps the test on the TV when it solves the last puzzle, and the panel after the Remote solved it', async () => {
    const room = async () => {
      const settings = { puzzles: [{ symbol: 'stocking', system: 'SELF-TEST' }], testMode: { sequence: SEQUENCE, solves: 'stocking' } }
      return ((await json('POST', GAMES, { kind: 'puzzle', title: 'Room', settings })) as any).game.id as number
    }
    const id = await room()
    await start(id)
    await press({ pressed: SEQUENCE })
    expect(tv()).toMatchObject({ screen: 'test', phase: 'playing' })
    expect((await json('GET', '/api/xmas/play', undefined, sam)).solved).toBe(true)
    await send('POST', `${GAMES}/${id}/start`)
    await send('POST', `${GAMES}/${id}/start-now`)
    await send('POST', `${GAMES}/${id}/mark`, { puzzle: 'stocking' })
    expect((await json('GET', '/api/xmas/play', undefined, sam)).solved).toBe(true)
    await press({ pressed: SEQUENCE })
    expect(tv().screen).toBe('test')
  })

  it('refuses solves on a puzzle it cannot solve', async () => {
    const puzzles = [{ symbol: 'star', answers: ['pie'] }, { symbol: 'bell' }]
    for (const testMode of [{ solves: 'tree' }, { solves: 'star' }, { solves: 'bell', system: 'X' }]) {
      const settings = { puzzles, testMode: { sequence: SEQUENCE, ...testMode } }
      expect((await send('POST', GAMES, { kind: 'puzzle', title: 'Room', settings })).status).toBe(422)
    }
  })

  it('shows a picture result, served only while it is up, also after the puzzle is solved', async () => {
    const id = await room()
    const result = `${GAMES}/${id}/test-mode/picture`
    expect((await upload(`${result}?width=70`, PNG, 'image/png')).status).toBe(200)
    const screen = await pass()
    await start(id)
    expect((await fetchTv(id, 'test-mode', screen)).status).toBe(404)
    expect((await json('GET', ADMIN)).pictures).toEqual([])
    await answer('star:pie')
    await answer('bell:cake')
    await press({ pressed: SEQUENCE })
    expect((await fetchTv(id, 'test-mode', screen)).status).toBe(404)
    later(PLAY + SELF_TEST_MS)
    expect(tv()).toMatchObject({ screen: 'picture', picture: { symbol: 'test-mode', width: 70 } })
    expect((await fetchTv(id, 'test-mode', screen)).status).toBe(200)
    // The run is kept in the database, so a restart has it.
    expect(new SqliteXmasRepository(db).finale.testRun()).toMatchObject({ gameId: id })
    repo.saveSystemSettings(repo.getSystemSettings())
    expect(tv().screen).toBe('picture')
    await send('PUT', ADMIN, { on: false })
    expect((await fetchTv(id, 'test-mode', screen)).status).toBe(404)
  })

  describe('a system solved after the self-test', () => {
    const SVG = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"/>')
    const repairing = async () => !!(await json('GET', '/api/xmas/play', undefined, sam)).repairing
    const rudyOf = (name: string) => tv().restore.systems.find((s: any) => s.name === name).rudy
    const run = () => press({ pressed: SEQUENCE })
    const toResult = () => later(PLAY + SELF_TEST_MS)

    beforeEach(async () => {
      const puzzles = [
        { symbol: 'stocking', system: 'SELF-TEST', rudy: 'SOCKS.' },
        { symbol: 'tree', answers: ['pie'], system: 'WIRING', rudy: 'WIRES.' },
        { symbol: 'bell', answers: ['cake'], system: 'LAMPS' },
      ]
      const settings = { puzzles, testMode: { sequence: SEQUENCE, seconds: 60, solves: 'stocking' } }
      const id = ((await (await send('POST', GAMES, { kind: 'puzzle', title: 'Room', settings })).json()) as any).game.id as number
      await upload(`${GAMES}/${id}/puzzles/tree/repair`, SVG, 'image/svg+xml')
      await start(id)
    })

    it('takes the result off the TV for the repair and story screen, and drops the old story', async () => {
      await run()
      // The TV is playing the test, not a story screen: answers are taken.
      expect(await repairing()).toBe(false)
      toResult()
      later(30_000)
      expect(tv()).toMatchObject({ screen: 'test', phase: 'result' })
      await answer('tree:pie')
      const shown = tv()
      expect(shown.screen).toBe('game')
      expect(shown.repairs).toMatchObject([{ symbol: 'tree' }])
      expect(rudyOf('WIRING')).toBe('WIRES.')
      expect(rudyOf('SELF-TEST')).toBeUndefined()
      expect((await json('GET', '/api/xmas/play', undefined, sam)).log.map((e: any) => e.text)).toContain('SOCKS.')
      // The repair, the story screen and the TV's lag, and no longer.
      later(REPAIR_MS + STORY_MS + 2_999)
      expect(await repairing()).toBe(true)
      later(2)
      expect(await repairing()).toBe(false)
    })

    it('lets the test be played out first, and counts the repair from its end', async () => {
      await run()
      later(PLAY)
      await answer('tree:pie')
      expect(tv()).toMatchObject({ screen: 'test', phase: 'running' })
      later(SELF_TEST_MS)
      expect(tv().screen).toBe('game')
      expect(rudyOf('SELF-TEST')).toBeUndefined()
      later(REPAIR_MS + STORY_MS + 2_999)
      expect(await repairing()).toBe(true)
      later(2)
      expect(await repairing()).toBe(false)
    })

    it("keeps the result until then, and plays its own story when it is taken down", async () => {
      await run()
      toResult()
      later(30_000)
      expect(tv()).toMatchObject({ screen: 'test', phase: 'result' })
      expect(await repairing()).toBe(false)
      await send('POST', '/api/xmas/play/picture', { off: true }, sam)
      expect(tv().screen).toBe('game')
      expect(rudyOf('SELF-TEST')).toBe('SOCKS.')
      later(STORY_MS + 2_999)
      expect(await repairing()).toBe(true)
      later(2)
      expect(await repairing()).toBe(false)
    })

    it('counts its story from when the result goes by itself', async () => {
      await run()
      toResult()
      later(60_000)
      expect(tv().screen).toBe('game')
      expect(await repairing()).toBe(true)
      later(STORY_MS + 3_000)
      expect(await repairing()).toBe(false)
    })
  })
})
