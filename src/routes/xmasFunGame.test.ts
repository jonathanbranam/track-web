// A game just for fun on the TV and the phones: the game and nothing of the finale (tw-zut3).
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

describe('a finale game just for fun', () => {
  let db: Database.Database
  let app: Hono<AppEnv>
  let repo: SqliteXmasRepository
  let admin: string
  let sam: string

  /** The server over the same database, as it is after a restart. */
  const boot = () => {
    repo = new SqliteXmasRepository(db)
    const sessions = new SqliteSessionRepository(db)
    const tokens = new SqliteApiTokenRepository(db)
    app = new Hono<AppEnv>()
    app.route('/api/xmas', createXmasTerminalRouter(repo))
    app.use('/api/xmas/*', createAuthMiddleware(tokens, sessions))
    app.route('/api/xmas', createXmasRouter(repo, sessions, tokens))
  }

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2026-12-24T20:00:00Z'))
    db = new Database(':memory:')
    db.pragma('foreign_keys = ON')
    migrate(db)
    const users = new SqliteUserRepository(db)
    users.upsert('owner@example.com', 'x')
    const id = users.createUser('sam@example.com', 'x', 'Sam').id
    const social = new SqliteSocialRepository(db)
    social.addMember(social.createGroup('Branams', null, 1).id, id)
    const sessions = new SqliteSessionRepository(db)
    ;[admin, sam] = [1, id].map((user) => `sid=${createTestSession(sessions, user)}`)
    boot()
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

  const create = async (body: object) => (await json('POST', GAMES, body)).game.id as number
  const act = (id: number, what: string, body?: object) => json('POST', `${GAMES}/${id}/${what}`, body)
  const start = async (id: number) => {
    await act(id, 'start')
    await act(id, 'start-now')
  }
  const turn = (on: boolean) => send('PUT', ADMIN, { on })
  const later = (ms: number) => vi.setSystemTime(Date.now() + ms)
  const tv = () => tvFinale(repo) as any
  const phone = () => json('GET', '/api/xmas/play', undefined, sam)
  const phase = () => json('GET', '/api/xmas/phase', undefined, sam)

  const question = { text: 'Pie?', choices: ['yes', 'no'], correct: 0 }
  const quiz = (extra: object = {}) => create({ kind: 'quiz', title: 'Quiz', settings: { questions: [question] }, ...extra })
  const fun = () => quiz({ title: 'Fun', counts: false })
  const SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 9"/>'
  const upload = (path: string) => app.request(path, { method: 'PUT', headers: { 'Content-Type': 'image/svg+xml', Cookie: admin }, body: SVG })

  /** A step of two systems, POWER with a page and a repair animation, and a last game that restores the system. */
  const machine = async () => {
    const step = await create({
      kind: 'puzzle',
      title: 'Repair',
      settings: {
        puzzles: [
          { symbol: 'star', system: 'POWER', answers: ['pie'], gives: 'GIVES', rudy: 'RUDYSAYS' },
          { symbol: 'bell', system: 'LAMPS', answers: ['cake'] },
        ],
        testMode: { sequence: ['left', 'right'], text: 'RESULT' },
      },
    })
    const last = await create({ kind: 'message', title: 'Last', text: 'Bye', restoreSystem: true, settings: {} })
    await upload(`${GAMES}/${step}/puzzles/star/picture`)
    await upload(`${GAMES}/${step}/puzzles/star/repair`)
    return { step, last }
  }
  const solveStar = async () => {
    const { gameId, run, step } = await phone()
    await send('POST', '/api/xmas/play', { gameId, run, step, value: 'star:pie' }, sam)
  }
  /** Everything kept of the finale but the game just for fun's own run. */
  const kept = (funId: number) => ({
    runs: db.prepare('SELECT * FROM xmas_finale_runs WHERE game_id <> ?').all(funId),
    actions: db.prepare('SELECT * FROM xmas_finale_actions WHERE game_id <> ?').all(funId),
    settings: db.prepare('SELECT data FROM xmas_settings').pluck().get(),
  })

  const TV = ['screen', 'kind', 'title', 'solved', 'over', 'data']
  const PHONE = [...TV, 'gameId', 'run', 'step']
  const only = (view: object, keys: string[]) => expect(Object.keys(view).sort()).toEqual([...keys].sort())

  /** The game from getting ready to its scores, then ended early, checked at each step. */
  const playThrough = async (id: number, check: (keys: string[]) => Promise<void>) => {
    await act(id, 'start')
    expect(tv()).toMatchObject({ title: 'Fun', data: null, ready: { questions: 1 } })
    await check(['ready'])
    await act(id, 'start-now')
    expect(tv().data).toMatchObject({ phase: 'answer', question: 'Pie?' })
    await check([])
    await act(id, 'advance', { step: 0 })
    await act(id, 'advance', { step: 1 })
    expect(tv()).toMatchObject({ solved: true, data: { phase: 'final', scores: [{ name: 'Sam', points: 0 }] } })
    await check([])
    await act(id, 'restart')
    await act(id, 'start-now')
    await act(id, 'end')
    expect(tv()).toMatchObject({ over: true, solved: false })
    await check([])
  }

  it('is all that the TV and phones are sent, with the finale not played or part way', async () => {
    const { step } = await machine()
    await turn(true)
    const alone = async (keys: string[]) => {
      only(tv(), [...TV, ...keys])
      only(await phone(), [...PHONE, ...keys])
    }
    await playThrough(await fun(), alone)
    // POWER repaired, its animation and story screen still to play, and its page on the TV.
    await start(step)
    await solveStar()
    expect(tv().repairs).toHaveLength(1)
    await playThrough(await fun(), alone)
  })

  it('leaves a restored finale as it was, closing screen and all', async () => {
    const { step, last } = await machine()
    await send('PUT', `${GAMES}/${last}`, { settings: {}, text: 'Bye' })
    await turn(true)
    await start(step)
    await solveStar()
    await act(step, 'finish')
    later(120_000)
    await start(last)
    await act(last, 'finish')
    later(120_000)
    const id = await fun()
    const views = async () => {
      await turn(false)
      await turn(true)
      return { tv: tv(), phone: await phone() }
    }
    const before = await views()
    expect(before.tv).toMatchObject({ screen: 'restore', restored: true, restore: { percent: 100 } })
    expect(before.phone).toMatchObject({ screen: 'watch', closed: true, restore: { percent: 100 } })
    const progress = kept(id)

    await playThrough(id, async (keys) => {
      only(tv(), [...TV, ...keys])
      only(await phone(), [...PHONE, ...keys])
      expect(kept(id)).toEqual(progress)
    })
    const after = await views()
    expect(after.phone).toEqual(before.phone)
    // Ended early, it is not a thing solved either.
    expect(after.tv).toEqual(before.tv)
    expect(kept(id)).toEqual(progress)
  })

  it('takes no picture or self-test from a page shown before it', async () => {
    const { step } = await machine()
    const id = await fun()
    await turn(true)
    await start(step)
    await start(id)
    const progress = kept(id)
    expect((await send('POST', '/api/xmas/play/picture', { gameId: step, symbol: 'star' }, sam)).status).toBe(404)
    expect((await send('POST', '/api/xmas/play/test', { pressed: ['left', 'right'] }, sam)).status).toBe(404)
    expect(kept(id)).toEqual(progress)
    // One picked on the Remote waits for the finale's own screens.
    await send('POST', `${ADMIN}/picture`, { gameId: step, symbol: 'star' })
    only(tv(), TV)
  })

  it('has its own banner', async () => {
    const [id, counted] = [await fun(), await quiz()]
    expect(await phase()).not.toHaveProperty('finale')
    await turn(true)
    expect((await phase()).finale).toBe(true)
    expect(await phase()).not.toHaveProperty('funGame')
    await act(id, 'start')
    expect(await phase()).toMatchObject({ finale: true, funGame: true })
    await act(counted, 'start')
    expect((await phase()).finale).toBe(true)
    expect(await phase()).not.toHaveProperty('funGame')
  })

  it('is any kind but a message, and never the game that restores the system', async () => {
    const roll = await create({ kind: 'roll-call', title: 'Roll', counts: false })
    const message = await create({ kind: 'message', title: 'Story', text: 'Hi', counts: false })
    const last = await create({ kind: 'roll-call', title: 'Last', counts: false, restoreSystem: true })
    await turn(true)
    await start(roll)
    only(tv(), TV)
    for (const id of [message, last]) {
      await start(id)
      only(tv(), [...TV, 'restore', 'ending'])
      expect(await phone()).toHaveProperty('restore.percent')
    }
  })

  it('changes nothing for a game that counts', async () => {
    const { step } = await machine()
    const counted = await quiz()
    await turn(true)
    await start(step)
    await solveStar()
    later(120_000)
    await start(counted)
    const at = new Date().toISOString()
    const row = { gives: 'GIVES', rudy: 'RUDYSAYS', name: 'POWER', ok: true, id: `${step}:star` }
    const lamps = { gives: null, name: 'LAMPS', ok: false, id: `${step}:bell` }
    const restore = { percent: 25, band: 1, systems: [row, lamps] }
    const { choices, text } = question
    const data = { phase: 'answer', number: 1, total: 1, question: text, choices, subject: null, secondsLeft: null }
    expect(tv()).toEqual({
      screen: 'game', kind: 'quiz', title: 'Quiz', solved: false, over: false, ending: false,
      data: { ...data, players: [{ name: 'Sam', answered: false }] },
      restore: { ...restore, elfName: 'ELF', elf: expect.any(String), rudy: expect.any(String), reacts: 'rudy', last: null },
      repairs: [{ gameId: step, symbol: 'star', width: expect.any(Number), v: expect.any(String), at: expect.any(String) }],
    })
    const view = await phone()
    expect(view).toEqual({
      screen: 'game', gameId: counted, run: at, step: 0, kind: 'quiz', title: 'Quiz', solved: false, over: false,
      data: { ...data, isSubject: false, canAnswer: true, mine: null },
      restore, test: expect.any(Object), pictures: [{ gameId: step, symbol: 'star', system: 'POWER', shown: false }], log: expect.any(Array),
    })
  })
})
