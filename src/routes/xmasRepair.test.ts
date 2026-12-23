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
import { tvFinale } from './xmasFinalePlay'
import { REPAIR_MS, SELF_TEST_BUSY, STORY_MS } from '../utils/xmasPictures'
import { NO_RESPONSE_MS, SELF_TEST_MS, playMs } from '../utils/xmasTestMode'
import { createAuthMiddleware } from '../middleware/auth'
import type { AppEnv } from '../types'

const ADMIN = '/api/xmas/admin/finale'
const GAMES = `${ADMIN}/games`

describe("the finale's repair animations", () => {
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
  const answer = async (value: string) => {
    const { gameId, run, step } = await json('GET', '/api/xmas/play', undefined, sam)
    return json('POST', '/api/xmas/play', { gameId, run, step, value }, sam)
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

  // star and bell have an animation, candle has none.
  const room = async () => {
    const puzzles = [
      { symbol: 'star', answers: ['pie'], system: 'POWER', rudy: 'Hmm.' },
      { symbol: 'bell', answers: ['cake'], system: 'LAMPS', rudy: 'Oh.' },
      { symbol: 'candle', answers: ['jam'], system: 'SOUND', rudy: 'No.' },
    ]
    const id: number = (await json('POST', GAMES, { kind: 'puzzle', title: 'Room', settings: { puzzles } })).game.id
    for (const symbol of ['star', 'bell']) expect((await upload(id, symbol, 'repair')).status).toBe(200)
    return id
  }
  const start = async (id: number) => {
    await send('PUT', ADMIN, { on: true })
    await send('POST', `${GAMES}/${id}/start`)
    await send('POST', `${GAMES}/${id}/start-now`)
    later(1000)
  }

  // Every symbol the finale uses, the last solved by the test mode.
  const everySymbol = async () => {
    const symbols = ['star', 'bell', 'candle', 'tree', 'stocking', 'snowflake', 'holly']
    const sequence = ['left', 'coin']
    const puzzles = symbols.map((symbol) => ({ symbol, system: symbol.toUpperCase(), rudy: 'Hmm.', ...(symbol !== 'stocking' && { answers: [symbol] }), ...((symbol === 'snowflake' || symbol === 'holly') && { waitsFor: ['stocking'] }) }))
    const settings = { puzzles, testMode: { sequence, solves: 'stocking', text: 'TEST' } }
    const id: number = (await json('POST', GAMES, { kind: 'puzzle', title: 'All', settings })).game.id
    for (const symbol of symbols) {
      expect((await upload(id, symbol, 'picture')).status, symbol).toBe(200)
      expect((await upload(id, symbol, 'repair')).status, symbol).toBe(200)
    }
    expect((await app.request(`${GAMES}/${id}/test-mode/picture`, { method: 'PUT', headers: { 'Content-Type': 'image/svg+xml', Cookie: admin }, body: svg('pattern') })).status).toBe(200)
    await start(id)
    return { id, sequence }
  }
  const press = (pressed: string[]) => json('POST', '/api/xmas/play/test', { pressed }, sam)
  const past = () => later(REPAIR_MS + STORY_MS + 5_000)

  it("lists the pictures on a phone in the puzzles' order, not the order they were uploaded", async () => {
    const puzzles = [{ symbol: 'star', answers: ['pie'] }, { symbol: 'bell', answers: ['cake'] }]
    const id: number = (await json('POST', GAMES, { kind: 'puzzle', title: 'Room', settings: { puzzles } })).game.id
    for (const symbol of ['bell', 'star']) expect((await upload(id, symbol, 'picture')).status).toBe(200)
    await start(id)
    expect((await json('GET', '/api/xmas/play', undefined, sam)).pictures.map((p: any) => p.symbol)).toEqual(['star', 'bell'])
  })

  it('shows the picture and then the repair animation of every symbol', async () => {
    const { id, sequence } = await everySymbol()
    const terminal = await pass()
    const served = async (kind: 'picture' | 'repair', symbol: string) => (await send('GET', `/api/xmas/terminal/${kind}/${id}/${symbol}`, undefined, terminal)).text()
    for (const symbol of ['star', 'bell', 'candle', 'tree', 'stocking', 'snowflake', 'holly']) {
      expect((await send('POST', '/api/xmas/play/picture', { gameId: id, symbol }, sam)).status, symbol).toBe(200)
      expect(tv(), symbol).toMatchObject({ screen: 'picture', picture: { symbol } })
      expect(await served('picture', symbol)).toBe(svg(`${symbol}-picture`))
      later(1000)
      if (symbol === 'stocking') await press(sequence)
      else await answer(`${symbol}:${symbol}`)
      expect(tv().repairs.at(-1), symbol).toMatchObject({ symbol })
      expect(await served('repair', symbol)).toBe(svg(`${symbol}-repair`))
      past()
    }
  })

  it("keeps a picture on stocking out of the test mode's way", async () => {
    const { sequence } = await everySymbol()
    for (const symbol of ['star', 'bell', 'candle', 'tree']) await answer(`${symbol}:${symbol}`)
    // Four animations and story screens, one after the other.
    later(4 * (REPAIR_MS + STORY_MS) + 5_000)
    // The only one open, and still the machine until it is picked.
    expect(tv().screen).toBe('game')
    await send('POST', `${ADMIN}/picture`, { gameId: repo.finale.listGames()[0].id, symbol: 'stocking' })
    expect(tv()).toMatchObject({ screen: 'picture', picture: { symbol: 'stocking' } })
    await press(['right'])
    expect(tv()).toMatchObject({ screen: 'test', phase: 'playing' })
    later(playMs(['right']) + NO_RESPONSE_MS)
    expect(tv()).toMatchObject({ picture: { symbol: 'stocking' } })
    await press(sequence)
    expect(tv()).toMatchObject({ screen: 'test', phase: 'playing' })
    later(playMs(sequence as ['left']))
    expect(tv()).toMatchObject({ screen: 'test', phase: 'running' })
    later(SELF_TEST_MS)
    expect(tv()).toMatchObject({ screen: 'picture', picture: { symbol: 'test-mode' } })
    // Ended: not back to the picture of what is now solved.
    await json('POST', '/api/xmas/play/test', { off: true }, sam)
    expect(tv().picture?.symbol).not.toBe('stocking')
  })

  it('is refused, and named nowhere, before its puzzle is solved', async () => {
    const id = await room()
    const screen = await pass()
    const fetch = (symbol: string, cookie = screen) => send('GET', `/api/xmas/terminal/repair/${id}/${symbol}`, undefined, cookie)
    expect((await fetch('star')).status).toBe(404)
    await start(id)
    expect((await fetch('star')).status).toBe(404)
    expect(tv()).not.toHaveProperty('repairs')
    const phone = JSON.stringify(await json('GET', '/api/xmas/play', undefined, sam))
    expect(phone).not.toContain('repair')
    expect(phone).not.toContain('pictures')
    expect((await json('GET', ADMIN)).pictures).toEqual([])
    expect((await send('GET', `${GAMES}/${id}/puzzles/star/repair`, undefined, sam)).status).toBe(403)
    expect((await upload(id, 'star', 'repair', sam)).status).toBe(403)

    await answer('star:pie')
    expect(tv().repairs).toMatchObject([{ gameId: id, symbol: 'star', width: 100 }])
    expect(await (await fetch('star')).text()).toBe(svg('star-repair'))
    expect((await fetch('bell')).status).toBe(404)
    expect((await fetch('star', sam)).status).toBe(401)
  })

  it('is kept through a settings change and listed to the admin without its bytes', async () => {
    const id = await room()
    const listed = (await json('GET', `${GAMES}/${id}`)).game
    expect(listed.repairs.star).toMatchObject({ type: 'image/svg+xml', width: 100 })
    expect(listed.settings.repairs).toBeUndefined()
    await send('PUT', `${GAMES}/${id}`, { settings: listed.settings })
    expect((await send('GET', `${GAMES}/${id}/puzzles/star/repair`)).status).toBe(200)
    expect((await send('DELETE', `${GAMES}/${id}/puzzles/star/repair`)).status).toBe(200)
    expect((await send('GET', `${GAMES}/${id}/puzzles/star/repair`)).status).toBe(404)
  })

  it('comes on a solve with another picture on the TV', async () => {
    const id = await room()
    await upload(id, 'candle', 'picture')
    await start(id)
    await send('POST', `${ADMIN}/picture`, { gameId: id, symbol: 'candle' })
    expect(tv().screen).toBe('picture')
    later(1000)
    await answer('bell:cake')
    expect(tv()).toMatchObject({ screen: 'game', repairs: [{ symbol: 'bell' }] })
  })

  const show = (body: object) => send('POST', '/api/xmas/play/picture', body, sam)
  const listed = async () => (await json('GET', '/api/xmas/play', undefined, sam)) as any

  it('takes a pick made during an animation or story screen only once they are over', async () => {
    const id = await room()
    await upload(id, 'candle', 'picture')
    await start(id)
    await answer('star:pie')
    later(2000)
    // A phone's answer is not taken during a repair; the Remote's mark queues one.
    await send('POST', `${GAMES}/${id}/mark`, { puzzle: 'bell' })
    // Oldest first: the TV plays them in this order.
    expect(tv().repairs.map((r: any) => r.symbol)).toEqual(['star', 'bell'])
    expect((await show({ gameId: id, symbol: 'candle' })).status).toBe(200)
    expect(tv().screen).toBe('game')
    expect(await listed()).toMatchObject({ tvWaiting: true, pictures: [{ symbol: 'candle', shown: true }] })
    expect((await json('GET', ADMIN)).tvWaiting).toBe(true)
    later(2 * (REPAIR_MS + STORY_MS) - 2000)
    expect(tv().screen).toBe('game')
    later(3000)
    expect(tv()).toMatchObject({ screen: 'picture', picture: { symbol: 'candle' } })
    expect(await listed()).not.toHaveProperty('tvWaiting')
  })

  it("shows a repaired system's page as the last frame of its animation", async () => {
    const id = await room()
    await upload(id, 'star', 'picture')
    await start(id)
    const terminal = await pass()
    const served = async () => (await send('GET', `/api/xmas/terminal/picture/${id}/star`, undefined, terminal)).text()
    await show({ gameId: id, symbol: 'star' })
    const broken = tv().picture.v
    expect(await served()).toBe(svg('star-picture'))
    later(1000)
    await answer('star:pie')
    later(REPAIR_MS + STORY_MS + 5_000)
    await show({ gameId: id, symbol: 'star' })
    expect(tv().picture.v).not.toBe(broken)
    expect(await served()).toContain('<title>star-repair</title><style>*,*::before,*::after{animation-delay:-20s!important}</style></svg>')
    expect(await (await send('GET', `${GAMES}/${id}/puzzles/star/picture?page`)).text()).toContain('star-repair')
    // The uploaded file is untouched.
    expect(await (await send('GET', `${GAMES}/${id}/puzzles/star/picture`)).text()).toBe(svg('star-picture'))
  })

  it('lets a self-test play out, and keeps its result up until another view is picked', async () => {
    const { id, sequence } = await everySymbol()
    await answer('star:star')
    past()
    await press(sequence)
    for (const wait of [0, playMs(sequence as ['left'])]) {
      later(wait)
      for (const body of [{ off: true }, { gameId: id, symbol: 'bell' }]) {
        const refused = await show(body)
        expect(refused.status).toBe(409)
        expect(await refused.json()).toEqual({ error: SELF_TEST_BUSY })
        expect((await send('POST', `${ADMIN}/picture`, body)).status).toBe(409)
      }
      expect(tv().screen).toBe('test')
    }
    later(SELF_TEST_MS + 120_000)
    expect(tv()).toMatchObject({ screen: 'picture', picture: { symbol: 'test-mode' } })
    // The pattern is the solved self-test's own page.
    expect((await listed()).pictures.filter((p: any) => p.shown).map((p: any) => p.symbol)).toEqual(['stocking'])
    // "The machine" takes it down.
    expect((await show({ off: true })).status).toBe(200)
    expect(tv().screen).toBe('game')
  })

  it('leaves a puzzle without one as it was, bar the story screen', async () => {
    const id = await room()
    await start(id)
    await answer('candle:jam')
    expect(tv()).not.toHaveProperty('repairs')
  })

  it('is cut short from the Remote', async () => {
    const id = await room()
    await upload(id, 'candle', 'picture')
    await start(id)
    await answer('bell:cake')
    expect((await json('GET', ADMIN)).repair).toEqual({ gameId: id, symbol: 'bell', system: 'LAMPS' })
    expect((await send('POST', `${ADMIN}/repair/skip`, { gameId: id, symbol: 'star' })).status).toBe(409)
    later(1000)
    const skipped = await json('POST', `${ADMIN}/repair/skip`, { gameId: id, symbol: 'bell' })
    expect(skipped.repair).toBeNull()
    expect(tv().repairs).toMatchObject([{ symbol: 'bell', cut: true }])
    // The settings saved in between keep it cut.
    await send('PUT', '/api/xmas/admin/system', { ...(await json('GET', '/api/xmas/admin/system')).settings })
    repo.saveSystemSettings(repo.getSystemSettings())
    expect(tv().repairs[0].cut).toBe(true)
    // Its story screen, then the hold, from the cut.
    await answer('star:pie')
    later(STORY_MS + REPAIR_MS + STORY_MS + 5_000)
    await send('POST', `${ADMIN}/picture`, { gameId: id, symbol: 'candle' })
    expect(tv().screen).toBe('picture')
  })

  it('is ready again after "Start everything over"', async () => {
    const id = await room()
    await start(id)
    await answer('star:pie')
    const first = tv().repairs[0].at
    await send('POST', `${ADMIN}/repair/skip`, { gameId: id, symbol: 'star' })
    await send('POST', `${ADMIN}/reset`)
    later(5000)
    await start(id)
    expect(tv()).not.toHaveProperty('repairs')
    await answer('star:pie')
    expect(tv().repairs[0]).not.toHaveProperty('cut')
    expect(tv().repairs[0].at > first).toBe(true)
  })
})
