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
import { tvFinale } from './xmasFinalePlay'
import { createAuthMiddleware } from '../middleware/auth'
import type { AppEnv } from '../types'

const ADMIN = '/api/xmas/admin/finale'
const GAMES = `${ADMIN}/games`

describe('getting ready', () => {
  let db: Database.Database
  let app: Hono<AppEnv>
  let repo: SqliteXmasRepository
  let admin: string
  let sam: string
  let kit: string
  let tag: string

  // A new app on the same database, as after a server restart.
  const boot = () => {
    repo = new SqliteXmasRepository(db)
    const sessions = new SqliteSessionRepository(db)
    const tokens = new SqliteApiTokenRepository(db)
    app = new Hono<AppEnv>()
    app.use('/api/xmas/*', createAuthMiddleware(tokens, sessions))
    app.route('/api/xmas', createXmasRouter(repo, sessions, tokens))
  }

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    db = new Database(':memory:')
    db.pragma('foreign_keys = ON')
    migrate(db)
    const users = new SqliteUserRepository(db)
    users.upsert('owner@example.com', 'x')
    const [samId, kitId] = ['Sam', 'Kit'].map((name) => users.createUser(`${name}@example.com`, 'x', name).id)
    const social = new SqliteSocialRepository(db)
    const group = social.createGroup('Branams', null, 1)
    for (const id of [samId, kitId]) social.addMember(group.id, id)
    const sessions = new SqliteSessionRepository(db)
    ;[admin, sam, kit] = [1, samId, kitId].map((id) => `sid=${createTestSession(sessions, id)}`)
    boot()
    tag = repo.createClueTag()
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
  const create = async (kind: string, settings: object = {}) =>
    (await json('POST', GAMES, { kind, title: 'TITLE', text: 'SECRETTEXT', settings, restoreSystem: true })).game.id as number
  const act = (id: number, what: string, body?: unknown) => send('POST', `${GAMES}/${id}/${what}`, body)
  const start = async (id: number) => {
    await send('PUT', ADMIN, { on: true })
    expect((await act(id, 'start')).status).toBe(200)
  }
  const phone = (cookie = sam) => json('GET', '/api/xmas/play', undefined, cookie)
  const press = async (cookie = sam, value = 'ready') => {
    const { gameId, run, step } = await phone(cookie)
    return json('POST', '/api/xmas/play', { gameId, run, step, value }, cookie)
  }
  const tv = () => tvFinale(repo) as any
  const remote = () => json('GET', ADMIN)
  const actions = (id: number) => repo.finale.listActions(id)
  const run = (id: number) => repo.finale.getGame(id)!.run!

  const question = { text: 'SECRETQ', choices: ['SECRETA', 'SECRETB'] }
  // Each kind that gets ready, with what a player or the Remote might try too soon.
  const KINDS = [
    { kind: 'quiz', settings: () => ({ questions: [{ ...question, correct: 0 }], timeLimitSeconds: 30 }), questions: 1, value: '0' },
    { kind: 'how-well', settings: () => ({ questions: [{ ...question, subject: 'everybody' }], timeLimitSeconds: 30 }), questions: 2, value: '0' },
    { kind: 'scan-order', settings: () => ({ items: [{ tag, label: 'SECRETLABEL' }, { tag: repo.createClueTag(), label: 'SECRETTWO' }] }), mark: { right: 0 } },
    { kind: 'scan-together', settings: () => ({ tag }) },
    { kind: 'first-scan', settings: () => ({ rounds: [{ clue: 'SECRETCLUE', tag, hints: ['SECRETHINT'] }] }), hint: { step: 1, shown: 0 } },
    { kind: 'puzzle', settings: () => ({ puzzles: [{ symbol: 'star', clue: 'SECRETCLUE', answers: ['pie'] }] }), value: 'star:pie', mark: { puzzle: 'star' }, hint: { puzzle: 'star', shown: 0 } },
  ] as { kind: string; settings: () => object; questions?: number; value?: string; mark?: object; hint?: object }[]

  it.each(KINDS)('$kind waits for everyone, showing and taking nothing', async ({ kind, settings, questions = null, value, mark, hint }) => {
    const id = await create(kind, settings())
    await start(id)

    const players = [{ name: 'Kit', ready: false }, { name: 'Sam', ready: false }]
    expect(tv()).toMatchObject({ screen: 'game', kind, title: 'TITLE', solved: false, over: false, data: null, ready: { questions, players } })
    expect(await phone()).toMatchObject({ screen: 'game', title: 'TITLE', data: null, ready: { me: false } })
    expect(JSON.stringify([tv(), await phone()])).not.toContain('SECRET')
    expect(await remote()).toMatchObject({ ready: { waiting: ['Kit', 'Sam'] }, round: null, scan: null, together: null, first: null, puzzle: null, restorePercent: 0 })
    expect(run(id).stepEndsAt).toBeNull()

    // Nothing sent now counts.
    expect(await json('POST', '/api/xmas/play/scan', { publicId: tag }, sam)).toEqual({ counted: false })
    if (value) await press(sam, value)
    if (mark) expect((await act(id, 'mark', mark)).status).toBe(409)
    if (hint) expect((await act(id, 'hint', hint)).status).toBe(409)
    expect((await act(id, 'finish')).status).toBe(409)
    await act(id, 'advance', { step: 0 })
    expect(actions(id)).toEqual([])

    // One ready, twice over, and kept over a restart. The wait has no end.
    await press(sam)
    await press(sam)
    vi.setSystemTime(Date.now() + 3_600_000)
    boot()
    expect(await phone()).toMatchObject({ data: null, ready: { me: true } })
    expect(tv().ready.players).toEqual([{ name: 'Kit', ready: false }, { name: 'Sam', ready: true }])
    expect((await remote()).ready).toEqual({ waiting: ['Kit'] })

    // The last one ready begins it, and only then does a clock run.
    await press(kit)
    expect(tv()).not.toHaveProperty('ready')
    expect(tv().data).not.toBeNull()
    expect(await phone()).not.toHaveProperty('ready')
    expect((await remote()).ready).toBeNull()
    expect(run(id).step).toBe(0)
    if (kind === 'quiz' || kind === 'how-well') {
      expect(Date.parse(run(id).stepEndsAt!)).toBe(Date.now() + 30_000)
      expect((await remote()).round).toMatchObject({ number: 1, total: questions, waiting: expect.any(Array) })
    }
  })

  it.each(KINDS)('$kind begins with Start now, and gets ready again when started over', async ({ kind, settings }) => {
    const id = await create(kind, settings())
    await start(id)
    await press(sam)
    for (let i = 0; i < 2; i++) expect((await act(id, 'start-now')).status).toBe(200)
    expect(run(id).step).toBe(0)
    expect(tv().data).not.toBeNull()

    vi.setSystemTime(Date.now() + 1000)
    await act(id, 'restart')
    expect(tv().ready.players.map((p: any) => p.ready)).toEqual([false, false])
  })

  it.each(KINDS)('$kind ended early while getting ready is over with no scores', async ({ kind, settings }) => {
    const id = await create(kind, settings())
    await start(id)
    await press(sam)
    await act(id, 'end')
    expect(tv()).toMatchObject({ over: true, solved: false, data: { scores: null } })
    expect(tv()).not.toHaveProperty('ready')
    expect(await phone()).toMatchObject({ over: true, data: { scores: null } })
    expect(await remote()).toMatchObject({ ready: null, restorePercent: 0 })
    expect(repo.getSystemSettings().restored).toBeFalsy()
  })

  it('leads from Next and from End and go to the next, but not from going back', async () => {
    const quiz = () => create('quiz', KINDS[0].settings())
    const [a, b] = [await quiz(), await quiz()]
    await send('PUT', ADMIN, { on: true })
    await send('POST', `${ADMIN}/next`)
    expect(tv().ready).toBeDefined()
    await act(a, 'start-now')
    await act(a, 'end-and-next')
    expect(tv().ready).toBeDefined()

    // Left while getting ready, it is still there, with who was ready.
    await press(sam)
    await send('POST', `${ADMIN}/board`)
    await act(b, 'start')
    expect((await remote()).ready).toEqual({ waiting: ['Kit'] })
    expect(run(b).stepEndsAt).toBeNull()

    // Left part way, it goes back to where it was.
    await act(b, 'start-now')
    await send('POST', `${ADMIN}/board`)
    await act(b, 'start')
    expect(tv()).not.toHaveProperty('ready')
    expect(tv().data.question).toBe('SECRETQ')
  })

  it.each(['message', 'roll-call'])('%s starts at once, as before', async (kind) => {
    const id = await create(kind)
    await start(id)
    expect(tv()).not.toHaveProperty('ready')
    expect(tv().data.text).toBe('SECRETTEXT')
    expect((await remote()).ready).toBeNull()
  })
})
