// The finale's restore progress (tw-gwfk) and the finale screen between games (tw-xaem).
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
import { XMAS_DEFAULT_TAUNTS } from '../utils/xmasTaunts'
import type { AppEnv } from '../types'

const ADMIN = '/api/xmas/admin/finale'
const GAMES = `${ADMIN}/games`

describe('the finale restore progress', () => {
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

  const create = async (title: string, extra: object = {}) =>
    (await json('POST', GAMES, { kind: 'message', title, ...extra })).game.id as number
  const many = async (n: number, extra: object = {}) => {
    const ids: number[] = []
    for (let i = 1; i <= n; i++) ids.push(await create(`Step ${i}`, extra))
    return ids
  }
  const on = () => send('PUT', ADMIN, { on: true })
  const act = async (id: number, what: string) => {
    vi.setSystemTime(Date.now() + 1000)
    const answer = await json('POST', `${GAMES}/${id}/${what}`)
    // A game started here begins at once, past its getting-ready screen.
    if (what === 'start' || what === 'restart') await json('POST', `${GAMES}/${id}/start-now`)
    return answer
  }
  const solve = async (id: number) => {
    await act(id, 'start')
    return act(id, 'finish')
  }
  const tv = () => tvFinale(repo) as any
  const pct = () => tv().restore.percent as number

  it('counts the solved steps that count, out of those that count and are not skipped', async () => {
    const ids = await many(5)
    const fun = await create('Joke', { counts: false })
    await on()
    expect(pct()).toBe(0)
    await solve(fun)
    expect(pct()).toBe(0)
    await solve(ids[0])
    expect(pct()).toBe(20)
    await act(ids[1], 'skip')
    expect(pct()).toBe(25)
    await act(ids[2], 'start')
    await act(ids[2], 'end')
    expect(pct()).toBe(25)
    await send('PUT', `${GAMES}/order`, { ids: [...ids].reverse().concat(fun) })
    expect(pct()).toBe(25)
  })

  it('never goes down, until everything is started over', async () => {
    const ids = await many(2)
    await on()
    await solve(ids[0])
    expect(pct()).toBe(50)
    const more = await many(2)
    expect(pct()).toBe(50)
    // Saving the settings keeps the mark.
    await send('PUT', '/api/xmas/admin/restored', { restored: false })
    expect(pct()).toBe(50)
    expect(repo.getSystemSettings()).not.toHaveProperty('finaleHigh')
    await solve(ids[1])
    expect(pct()).toBe(50)
    await solve(more[0])
    expect(pct()).toBe(75)
    await act(more[0], 'restart')
    expect(pct()).toBe(75)
    await send('POST', `${ADMIN}/reset`)
    expect(pct()).toBe(0)
  })

  it('is 100 only when the system is restored', async () => {
    const [first] = await many(1)
    const last = await create('Restore', { restoreSystem: true, counts: false })
    await on()
    await solve(first)
    expect(pct()).toBe(99)
    expect(tv().ending).toBe(false)
    await solve(last)
    expect(pct()).toBe(100)
    expect(tv().ending).toBe(true)
  })

  it('has the lines of the band it is in, with the names filled in', async () => {
    const ids = await many(4)
    const lines = (who: string) => [0, 1, 2, 3].map((band) => [`${who}${band} {ai}`])
    await send('PUT', '/api/xmas/admin/taunts', { ...XMAS_DEFAULT_TAUNTS, restore: { elf: lines('E'), rudy: lines('R') } })
    await on()
    for (const [i, band] of [0, 1, 2, 3].entries()) {
      if (i) await solve(ids[i - 1])
      expect(tv().restore).toMatchObject({ band, elf: `E${band} ELF`, rudy: `R${band} ELF`, last: i ? `Step ${i}` : null })
    }
  })

  it('tells the TV and the players nothing of the list or how long it is', async () => {
    const ids = await many(7)
    await create('SECRETSTEP', { counts: false })
    await on()
    await solve(ids[0])
    const shown = JSON.stringify([tv(), await json('GET', '/api/xmas/play', undefined, sam)])
    expect(shown).not.toMatch(/SECRETSTEP|Step [2-7]|games|total|counts|"7"|:7\b/)
    expect((await json('GET', '/api/xmas/play', undefined, sam)).restore).toEqual({ percent: 14, band: 0 })
  })

  it('keeps a game ended early up, with only what was revealed', async () => {
    const quiz = (
      await json('POST', GAMES, {
        kind: 'quiz',
        title: 'Quiz',
        restoreSystem: true,
        settings: { questions: [{ text: 'FIRSTQ', choices: ['A1', 'B1'], correct: 0 }, { text: 'SECONDQ', choices: ['A2', 'B2'], correct: 0 }] },
      })
    ).game.id as number
    const puzzle = (
      await json('POST', GAMES, {
        kind: 'puzzle',
        title: 'Room',
        settings: { puzzles: [{ symbol: 'star', clue: 'STARCLUE', answers: ['STARANSWER'], gives: 'STARGIVES', hints: ['STARHINT'] }] },
      })
    ).game.id as number
    await on()
    const phone = () => json('GET', '/api/xmas/play', undefined, sam)
    const answer = async (value: string) => {
      const { gameId, run, step } = await phone()
      await send('POST', '/api/xmas/play', { gameId, run, step, value }, sam)
    }
    const shown = async () => JSON.stringify([tv(), await phone()])

    // Before any reveal there are no scores; after one, only its own.
    await act(quiz, 'start')
    await act(quiz, 'end')
    expect(tv().data).toEqual({ scores: null })
    await act(quiz, 'restart')
    await answer('0')
    // Sam is the whole family, so that revealed it: on to the second question.
    await send('POST', `${GAMES}/${quiz}/advance`, { step: 1 })
    expect((await phone()).data.question).toBe('SECONDQ')
    await act(quiz, 'end')
    boot()
    expect(tv()).toMatchObject({ screen: 'game', solved: false, over: true, ending: false, data: { scores: [{ name: 'Sam', points: 1 }] } })
    expect((await phone()).data).toEqual({ scores: [{ name: 'Sam', points: 1 }] })
    expect(await shown()).not.toMatch(/SECONDQ|A2|B2/)
    expect(repo.getSystemSettings().restored).toBeFalsy()
    expect(pct()).toBe(0)

    await act(puzzle, 'start')
    await act(puzzle, 'end')
    expect(tv()).toMatchObject({ over: true, data: { scores: null } })
    expect(await shown()).not.toMatch(/STARCLUE|STARANSWER|STARGIVES|STARHINT/)
  })

  it('shows a finale screen whenever no game is up, also after a restart', async () => {
    const ids = await many(3)
    await on()
    const screen = () => {
      const before = tv().screen
      boot()
      expect(tv().screen).toBe(before)
      return before
    }
    expect(screen()).toBe('begun')
    await act(ids[0], 'start')
    expect(screen()).toBe('game')
    await act(ids[0], 'finish')
    expect(screen()).toBe('game')
    await act(ids[1], 'start')
    await act(ids[1], 'end')
    expect(screen()).toBe('game')
    expect(tv()).toMatchObject({ solved: false, over: true, ending: false, data: { scores: null } })
    // Its settings gone, or the game: nothing current.
    // A played game and nothing current.
    await act(ids[2], 'start')
    await send('DELETE', `${GAMES}/${ids[1]}`)
    await send('DELETE', `${GAMES}/${ids[0]}`)
    await act(ids[2], 'end')
    repo.finale.setCurrent(null)
    expect(screen()).toBe('restore')
    expect((await json('POST', `${ADMIN}/board`)).screen).toBe('board')
    expect(screen()).toBe('board')
  })
})
