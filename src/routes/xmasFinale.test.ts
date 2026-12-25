import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createHash } from 'crypto'
import { Hono } from 'hono'
import Database from 'better-sqlite3'
import { migrate } from '../db'
import { createTestSession } from '../test-utils/db'
import { SqliteXmasRepository } from '../repositories/sqlite/xmas.repository'
import { SqliteApiTokenRepository } from '../repositories/sqlite/apiToken.repository'
import { SqliteSessionRepository } from '../repositories/sqlite/session.repository'
import { SqliteSocialRepository } from '../repositories/sqlite/social.repository'
import { SqliteUserRepository } from '../repositories/sqlite/user.repository'
import { createXmasRouter, createXmasThemeRouter } from './xmas'
import { createXmasTerminalRouter } from './xmasTerminal'
import { createAuthMiddleware } from '../middleware/auth'
import type { AppEnv } from '../types'
import { inOrderCount } from '../utils/xmasFinaleRounds'

const ADMIN = '/api/xmas/admin/finale'
const GAMES = `${ADMIN}/games`

describe('the finale', () => {
  let db: Database.Database
  let app: Hono<AppEnv>
  let repo: SqliteXmasRepository
  let admin: string
  let sam: string
  let samId: number
  let kitId: number

  // A new app on the same database, as after a server restart.
  const start = () => {
    repo = new SqliteXmasRepository(db)
    const sessions = new SqliteSessionRepository(db)
    const tokens = new SqliteApiTokenRepository(db)
    app = new Hono<AppEnv>()
    app.route('/api/xmas', createXmasThemeRouter(repo))
    app.route('/api/xmas', createXmasTerminalRouter(repo))
    app.use('/api/xmas/*', createAuthMiddleware(tokens, sessions))
    app.route('/api/xmas', createXmasRouter(repo, sessions, tokens))
  }

  beforeEach(() => {
    db = new Database(':memory:')
    db.pragma('foreign_keys = ON')
    migrate(db)
    const users = new SqliteUserRepository(db)
    users.upsert('owner@example.com', 'x')
    ;[samId, kitId] = ['Sam', 'Kit'].map((name) => users.createUser(`${name}@example.com`, 'x', name).id)
    const social = new SqliteSocialRepository(db)
    const group = social.createGroup('Branams', null, 1)
    for (const id of [samId, kitId]) social.addMember(group.id, id)
    const sessions = new SqliteSessionRepository(db)
    admin = `sid=${createTestSession(sessions, 1)}`
    sam = `sid=${createTestSession(sessions, samId)}`
    new SqliteApiTokenRepository(db).create({
      userId: 1, tokenHash: createHash('sha256').update('agent').digest('hex'), label: 'agent', expiresAt: '2099-01-01T00:00:00.000Z',
    })
    start()
  })

  const send = (method: string, path: string, body?: unknown, headers: Record<string, string> = { Cookie: admin }) =>
    app.request(path, {
      method,
      headers: { 'Content-Type': 'application/json', ...headers },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  const json = async (method: string, path: string, body?: unknown) => (await send(method, path, body)).json() as Promise<any>
  const create = async (body: object) => {
    const res = await send('POST', GAMES, body)
    expect(res.status).toBe(201)
    return ((await res.json()) as any).game
  }
  const message = (title = 'Hello', extra: object = {}) => create({ kind: 'message', title, ...extra })
  const question = { text: 'Coffee?', choices: ['Mocha', 'Latte'] }
  const quiz = () => create({ kind: 'quiz', title: 'Quiz', settings: { questions: [{ ...question, correct: 1 }] } })
  const turn = (on: boolean) => json('PUT', ADMIN, { on })
  // A game started here begins at once; getting ready is tested in xmasGetReady.test.ts.
  const act = async (id: number, what: string, body?: unknown) => {
    const res = await send('POST', `${GAMES}/${id}/${what}`, body)
    if (res.ok && (what === 'start' || what === 'restart')) await send('POST', `${GAMES}/${id}/start-now`)
    return res
  }
  const view = () => json('GET', ADMIN)
  const statuses = async () => (await view()).games.map((g: any) => [g.status, g.step])

  it('builds, reads, changes, reorders and deletes games, by session or admin token', async () => {
    const token = { Authorization: 'Bearer agent' }
    const made = await send('POST', GAMES, { kind: 'roll-call', title: 'Here?' }, token)
    expect(made.status).toBe(201)
    const roll = ((await made.json()) as any).game
    expect(roll).toMatchObject({ kind: 'roll-call', text: '', settings: {}, restoreSystem: false, status: 'not-played', run: null })
    const q = await quiz()

    const changed = await send('PUT', `${GAMES}/${roll.id}`, { title: 'Present?', restoreSystem: true }, token)
    expect(((await changed.json()) as any).game).toMatchObject({ title: 'Present?', restoreSystem: true })
    expect((await json('GET', `${GAMES}/${q.id}`)).game.settings.questions).toHaveLength(1)

    expect((await send('PUT', `${GAMES}/order`, { ids: [q.id, roll.id] }, token)).status).toBe(200)
    expect((await json('GET', GAMES)).games.map((g: any) => g.id)).toEqual([q.id, roll.id])
    for (const ids of [[q.id], [q.id, q.id], [q.id, roll.id, 99]]) {
      expect((await send('PUT', `${GAMES}/order`, { ids })).status).toBe(422)
    }

    expect((await send('DELETE', `${GAMES}/${roll.id}`, undefined, token)).status).toBe(200)
    expect((await send('GET', `${GAMES}/${roll.id}`)).status).toBe(404)
    expect((await send('GET', ADMIN, undefined, token)).status).toBe(200)
  })

  it('refuses bad settings with a message naming what is wrong', async () => {
    const q = (extra: object) => ({ kind: 'quiz', title: 'Q', settings: { questions: [{ ...question, ...extra }] } })
    const how = (extra: object) => ({ kind: 'how-well', title: 'H', settings: { questions: [{ ...question, ...extra }] } })
    const eleven = Array.from({ length: 11 }, (_, i) => `c${i}`)
    for (const [body, wrong] of [
      [{ kind: 'bingo', title: 'B' }, 'kind'],
      [{ kind: 'message', title: '' }, 'title'],
      [{ kind: 'message', title: 'M', settings: { colour: 1 } }, 'colour'],
      [{ kind: 'quiz', title: 'Q' }, 'settings.questions'],
      [q({}), 'settings.questions.0.correct'],
      [q({ correct: 2 }), 'not one of the choices'],
      [q({ correct: 0, choices: ['a'] }), 'at least 2'],
      [q({ correct: 0, choices: eleven }), 'at most 10'],
      [q({ correct: 0, choices: ['a', 'A'] }), 'differ'],
      [{ kind: 'quiz', title: 'Q', settings: { questions: [{ text: 'x', items: ['a', 'b'] }] } }, 'at least 3'],
      [{ kind: 'quiz', title: 'Q', settings: { questions: [{ text: 'x', items: [...'abcdefghi'] }] } }, 'at most 8'],
      [{ kind: 'quiz', title: 'Q', settings: { questions: [{ text: 'x', items: ['a', 'A', 'b'] }] } }, 'items must differ'],
      [q({ items: ['a', 'b', 'c'] }), 'settings.questions.0'],
      [how({}), 'settings.questions.0.subject'],
      [how({ subject: 1 }), 'not a family player'],
      [how({ subject: 'Sam' }), 'userId'],
      [{ ...how({ subject: samId }), settings: { questions: [{ ...question, subject: samId }], timeLimitSeconds: 0 } }, 'timeLimitSeconds'],
    ] as const) {
      const res = await send('POST', GAMES, body)
      expect(res.status, wrong).toBe(422)
      expect(((await res.json()) as any).error).toContain(wrong)
    }
    const made = await quiz()
    expect((await send('PUT', `${GAMES}/${made.id}`, { settings: { questions: [] } })).status).toBe(422)
    expect((await send('PUT', `${GAMES}/${made.id}`, { kind: 'message' })).status).toBe(422)
    expect((await json('GET', GAMES)).games).toHaveLength(1)
  })

  it('counts the questions each player is the subject of', async () => {
    const game = await create({
      kind: 'how-well',
      title: 'How well',
      settings: {
        timeLimitSeconds: 60,
        questions: [{ ...question, subject: samId }, { ...question, subject: samId }, { ...question, subject: 'everybody' }],
      },
    })
    expect((await json('GET', `${GAMES}/${game.id}`)).game.subjects).toEqual([
      { userId: kitId, name: 'Kit', questions: 1 },
      { userId: samId, name: 'Sam', questions: 3 },
    ])
  })

  it('starts nothing while the switch is off', async () => {
    const game = await message()
    expect(await view()).toMatchObject({ on: false, currentGameId: null })
    for (const what of ['start', 'start-now', 'restart', 'finish', 'end', 'end-and-next', 'skip', 'unskip', 'skip-ahead']) expect((await act(game.id, what)).status, what).toBe(409)
    expect((await act(game.id, 'advance', { step: 0 })).status).toBe(409)
    expect((await send('POST', `${ADMIN}/next`)).status).toBe(409)
    expect(await statuses()).toEqual([['not-played', null]])
    // Turning it on starts nothing.
    expect(await turn(true)).toMatchObject({ on: true, currentGameId: null })
    expect(await statuses()).toEqual([['not-played', null]])
  })

  it('runs games in any order, each with its own progress, and repeats are harmless', async () => {
    const first = await message('one')
    const second = await message('two')
    await turn(true)
    for (let i = 0; i < 2; i++) expect((await act(second.id, 'start')).status).toBe(200)
    for (let i = 0; i < 2; i++) await act(second.id, 'advance', { step: 0 })
    expect(await statuses()).toEqual([['not-played', null], ['running', 1]])

    // Same kind, its own run; going back resumes the other.
    await act(first.id, 'start')
    expect((await act(second.id, 'advance', { step: 1 })).status).toBe(409)
    await act(second.id, 'start')
    expect(await view()).toMatchObject({ currentGameId: second.id })
    expect(await statuses()).toEqual([['running', 0], ['running', 1]])

    for (let i = 0; i < 2; i++) expect((await act(second.id, 'finish')).status).toBe(200)
    // Finishing starts no other game.
    expect(await view()).toMatchObject({ currentGameId: second.id })
    expect((await act(second.id, 'start')).status).toBe(409)
    expect((await act(second.id, 'advance', { step: 1 })).status).toBe(409)

    for (let i = 0; i < 2; i++) await act(second.id, 'restart')
    expect(await statuses()).toEqual([['running', 0], ['running', 0]])
    for (let i = 0; i < 2; i++) expect((await json('POST', `${ADMIN}/board`)).currentGameId).toBeNull()
    expect(await statuses()).toEqual([['running', 0], ['running', 0]])

    for (let i = 0; i < 2; i++) await json('POST', `${ADMIN}/reset`)
    expect(await view()).toMatchObject({ on: true, currentGameId: null })
    expect(await statuses()).toEqual([['not-played', null], ['not-played', null]])
  })

  it('keeps a running game from being deleted or having its settings changed', async () => {
    const game = await quiz()
    await turn(true)
    await act(game.id, 'start')
    const other = { questions: [{ ...question, correct: 0 }] }
    for (const res of [await send('PUT', `${GAMES}/${game.id}`, { settings: other }), await send('DELETE', `${GAMES}/${game.id}`)]) {
      expect(res.status).toBe(409)
      expect(((await res.json()) as any).error).toContain('running')
    }
    // Still running when the board is shown or the switch is off.
    await turn(false)
    expect((await send('DELETE', `${GAMES}/${game.id}`)).status).toBe(409)
    // The title, and the same settings sent back, are fine.
    expect((await send('PUT', `${GAMES}/${game.id}`, { title: 'New', settings: game.settings })).status).toBe(200)
    await turn(true)
    await act(game.id, 'finish')
    expect((await send('PUT', `${GAMES}/${game.id}`, { settings: other })).status).toBe(200)
    expect((await send('DELETE', `${GAMES}/${game.id}`)).status).toBe(200)
    expect((await view()).currentGameId).toBeNull()
  })

  it('returns to the board when switched off, keeping progress, over a restart', async () => {
    const game = await message()
    await turn(true)
    await act(game.id, 'start')
    await act(game.id, 'advance', { step: 0 })
    start()
    expect(await view()).toMatchObject({ on: true, currentGameId: game.id })
    expect(await statuses()).toEqual([['running', 1]])
    expect(await turn(false)).toMatchObject({ on: false, currentGameId: null })
    start()
    expect(await statuses()).toEqual([['running', 1]])
    await turn(true)
    expect((await view()).currentGameId).toBeNull()
  })

  const next = () => json('POST', `${ADMIN}/next`)
  const four = async () => {
    const games = []
    for (const title of ['a', 'b', 'c', 'd']) games.push(await message(title))
    await turn(true)
    return games.map((g) => g.id as number)
  }
  const names = async () => (await view()).games.map((g: any) => g.status)

  it('plays the prepared order with Next, passing over skipped games', async () => {
    const [a, b, c, d] = await four()
    for (let i = 0; i < 2; i++) expect(await next()).toMatchObject({ currentGameId: a, nextGameId: b })
    for (let i = 0; i < 2; i++) expect((await act(b, 'skip')).status).toBe(200)
    expect((await view()).nextGameId).toBe(c)
    for (let i = 0; i < 2; i++) await act(b, 'unskip')
    expect((await view()).nextGameId).toBe(b)
    await act(b, 'skip')
    expect((await act(a, 'skip')).status).toBe(409)

    await act(a, 'finish')
    for (let i = 0; i < 2; i++) await next()
    expect(await view()).toMatchObject({ currentGameId: c })
    expect(await names()).toEqual(['solved', 'skipped', 'running', 'not-played'])

    for (let i = 0; i < 2; i++) expect((await act(c, 'end-and-next')).status).toBe(200)
    expect(await view()).toMatchObject({ currentGameId: d, nextGameId: null })
    expect(await names()).toEqual(['solved', 'skipped', 'ended-early', 'running'])

    for (let i = 0; i < 2; i++) expect((await act(d, 'end')).status).toBe(200)
    expect(await next()).toMatchObject({ currentGameId: d })
    expect((await act(d, 'finish')).status).toBe(409)
    expect((await act(a, 'end')).status).toBe(409)
    // A skipped game can still be played.
    await act(b, 'start')
    expect(await names()).toEqual(['solved', 'running', 'ended-early', 'ended-early'])
  })

  it('skips ahead and reorders without disturbing the running game', async () => {
    const [a, b, c, d] = await four()
    await act(b, 'start')
    await act(b, 'advance', { step: 0 })
    for (let i = 0; i < 2; i++) expect((await act(d, 'skip-ahead')).status).toBe(200)
    expect(await view()).toMatchObject({ currentGameId: b, nextGameId: d })
    expect(await statuses()).toEqual([['skipped', 0], ['running', 1], ['skipped', 0], ['not-played', null]])

    await send('PUT', `${GAMES}/order`, { ids: [d, c, b, a] })
    expect(await view()).toMatchObject({ currentGameId: b, nextGameId: d })
    expect((await view()).games[2]).toMatchObject({ id: b, status: 'running', step: 1 })
  })

  it('turns on the restore switch only when a marked game is solved', async () => {
    const plain = await message()
    const marked = await message('end', { restoreSystem: true })
    const restored = () => repo.getSystemSettings().restored
    await turn(true)
    await act(plain.id, 'start')
    await act(plain.id, 'finish')
    await act(marked.id, 'skip')
    await act(marked.id, 'start')
    await act(marked.id, 'end')
    await act(marked.id, 'restart')
    await act(marked.id, 'end-and-next')
    expect(restored()).toBe(false)
    await act(marked.id, 'restart')
    await act(marked.id, 'finish')
    expect(restored()).toBe(true)
    // The human turns it off again; a repeated Finish leaves it off.
    await send('PUT', '/api/xmas/admin/restored', { restored: false })
    await act(marked.id, 'finish')
    expect(restored()).toBe(false)
  })

  it('is refused to players, anonymous callers and the TV pass', async () => {
    const game = await message()
    const pass = (await send('POST', '/api/xmas/admin/terminal')).headers
      .getSetCookie().find((h) => h.startsWith('xmas_terminal='))!.split(';')[0]
    for (const [method, path] of [
      ['GET', ADMIN], ['PUT', ADMIN], ['POST', `${ADMIN}/board`], ['POST', `${ADMIN}/reset`],
      ['GET', GAMES], ['POST', GAMES], ['PUT', `${GAMES}/order`],
      ['GET', `${GAMES}/${game.id}`], ['PUT', `${GAMES}/${game.id}`], ['DELETE', `${GAMES}/${game.id}`],
      ['POST', `${ADMIN}/next`],
      ...['start', 'start-now', 'advance', 'restart', 'finish', 'end', 'end-and-next', 'skip', 'unskip', 'skip-ahead'].map((what) => ['POST', `${GAMES}/${game.id}/${what}`]),
    ]) {
      expect((await send(method, path, undefined, { Cookie: sam })).status, `${method} ${path}`).toBe(403)
      expect((await send(method, path, undefined, {})).status, `${method} ${path}`).toBe(401)
      expect((await send(method, path, undefined, { Cookie: pass })).status, `${method} ${path}`).toBe(401)
    }
    expect((await send('GET', '/api/xmas/terminal', undefined, { Cookie: pass })).status).toBe(200)
  })

  const playerSees = async () => {
    const out: string[] = []
    for (const path of ['/phase', '/system', '/scans', '/game', '/leaderboard', '/presents', '/theme', '/play']) {
      const res = await send('GET', `/api/xmas${path}`, undefined, { Cookie: sam })
      out.push(`${res.status} ${await res.text()}`)
    }
    out.push(await (await send('GET', '/api/xmas/admin/terminal/board')).text())
    return out
  }

  it.each(['prelaunch', 'live', 'opening'] as const)('tells players and the TV nothing while off (%s)', async (phase) => {
    repo.saveSystemSettings({ ...repo.getSystemSettings(), phase })
    const before = await playerSees()
    const game = await create({ kind: 'roll-call', title: 'ZEBRA', text: 'OKAPI' })
    await turn(true)
    await act(game.id, 'start')
    await turn(false)
    expect(await playerSees()).toEqual(before)
    expect(before.join()).not.toContain('finale')
    const action = { gameId: game.id, run: 'x', step: 0, value: 'here' }
    for (const body of [action, {}]) expect((await send('POST', '/api/xmas/play', body, { Cookie: sam })).status).toBe(404)
  })

  // ── Playing ──

  const PLAY = '/api/xmas/play'
  const phone = async (cookie = sam) => (await send('GET', PLAY, undefined, { Cookie: cookie })).json() as Promise<any>
  const tv = async () => (await json('GET', '/api/xmas/admin/terminal/board')).finale
  const press = (view: any, cookie = sam) =>
    send('POST', PLAY, { gameId: view.gameId, run: view.run, step: view.step, value: 'here' }, { Cookie: cookie })
  const kit = () => `sid=${createTestSession(new SqliteSessionRepository(db), kitId)}`

  it('shows the TV that it has begun, the game on screen, and the board when asked', async () => {
    const game = await message('Listen', { text: 'first words' })
    await turn(true)
    expect((await json('GET', '/api/xmas/admin/terminal/board')).finale).toMatchObject({ screen: 'begun' })
    expect((await view()).screen).toBe('begun')
    expect(await phone()).toMatchObject({ screen: 'watch' })
    expect((await (await send('GET', '/api/xmas/phase', undefined, { Cookie: sam })).json() as any).finale).toBe(true)

    await act(game.id, 'start')
    expect(await tv()).toMatchObject({ screen: 'game', kind: 'message', title: 'Listen', solved: false, data: { text: 'first words' } })
    // The words can be changed while it is up.
    expect((await send('PUT', `${GAMES}/${game.id}`, { text: 'new words' })).status).toBe(200)
    expect((await tv()).data).toEqual({ text: 'new words' })

    await json('POST', `${ADMIN}/board`)
    const board = await json('GET', '/api/xmas/admin/terminal/board')
    expect(board.finale).toEqual({ screen: 'board' })
    expect(board.players).toHaveLength(2)
    await act(game.id, 'start')
    await act(game.id, 'end')
    // Ended early: it stays up as over, never the status board by itself.
    expect(await tv()).toMatchObject({ screen: 'game', solved: false, over: true, data: { scores: null } })
    expect((await view()).screen).toBe('game')
    await json('POST', `${ADMIN}/reset`)
    expect(await tv()).toMatchObject({ screen: 'begun' })
  })

  it('plays roll call: names light up, repeats and old taps do nothing, a restart keeps it', async () => {
    const game = await create({ kind: 'roll-call', title: 'Here?', restoreSystem: true })
    await turn(true)
    await act(game.id, 'start')
    const first = await phone()
    expect(first).toMatchObject({ screen: 'game', kind: 'roll-call', solved: false, data: { here: false } })
    for (let i = 0; i < 2; i++) expect((await press(first)).status).toBe(200)
    start()
    expect(await phone()).toMatchObject({ data: { here: true } })
    const here = async () => (await tv()).data.players.map((p: any) => [p.name, p.here])
    expect(await here()).toEqual([['Kit', false], ['Sam', true]])

    // Start over clears it; a tap from the earlier run is ignored.
    await new Promise((r) => setTimeout(r, 2))
    await act(game.id, 'restart')
    await press(first)
    expect(await here()).toEqual([['Kit', false], ['Sam', false]])

    const again = await phone()
    await press(again)
    await turn(false)
    expect((await press(again, kit())).status).toBe(404)
    await turn(true)
    await act(game.id, 'start')
    expect(await here()).toEqual([['Kit', false], ['Sam', true]])
    expect(repo.getSystemSettings().restored).toBeFalsy()

    // Everyone in: solved, which restores the system for a marked game.
    await press(again, kit())
    expect(await phone()).toMatchObject({ solved: true })
    expect((await tv()).solved).toBe(true)
    expect(await statuses()).toEqual([['solved', 0]])
    expect(repo.getSystemSettings().restored).toBe(true)
    await json('POST', `${ADMIN}/reset`)
    expect(db.prepare('SELECT COUNT(*) FROM xmas_finale_actions').pluck().get()).toBe(0)
  })

  it('sends no unplayed game to a phone or the TV', async () => {
    const game = await message('Now')
    await create({
      kind: 'quiz', title: 'QUIZTITLE', text: 'OKAPI',
      settings: { questions: [{ text: 'ZEBRAQ', choices: ['EMU', 'YAK'], correct: 0 }] },
    })
    await create({ kind: 'message', title: 'LATER', text: 'SECRETTEXT' })
    await turn(true)
    await act(game.id, 'start')
    const seen = (await playerSees()).join()
    for (const hidden of ['QUIZTITLE', 'OKAPI', 'ZEBRAQ', 'EMU', 'YAK', 'LATER', 'SECRETTEXT']) expect(seen).not.toContain(hidden)
  })

  // ── Choosing an answer ──

  const choose = (view: any, choice: number, cookie = sam) =>
    send('POST', PLAY, { gameId: view.gameId, run: view.run, step: view.step, value: String(choice) }, { Cookie: cookie })
  // Each plays what their own phone shows now.
  const both = async (samChoice: number, kitChoice: number) => {
    await choose(await phone(sam), samChoice, sam)
    await choose(await phone(kit()), kitChoice, kit())
  }
  const advance = async (id: number) => act(id, 'advance', { step: (await view()).games.find((g: any) => g.id === id).step })
  const points = (data: any) => data.scores.map((s: any) => [s.name, s.points])
  const questions = [
    { text: 'Q1', choices: ['a', 'b'], correct: 1 },
    { text: 'Q2', choices: ['c', 'd', 'e'], correct: 2 },
  ]

  it('plays a quiz: the right answer only at the reveal, scores, the leaderboard at the end', async () => {
    const game = await create({ kind: 'quiz', title: 'Quiz', restoreSystem: true, settings: { questions } })
    await turn(true)
    await act(game.id, 'start')

    const first = await phone()
    await choose(first, 5) // not a choice
    await choose(first, 1)
    await choose(first, 0) // the first answer stands
    expect((await view()).round).toMatchObject({ phase: 'answer', number: 1, total: 2, waiting: ['Kit'] })
    for (const seen of [await tv(), await phone(), await phone(kit())]) {
      expect(seen.data).not.toHaveProperty('answer')
      expect(seen.data).not.toHaveProperty('scores')
      expect(JSON.stringify(seen)).not.toContain('correct')
    }
    expect((await tv()).data.players).toEqual([{ name: 'Kit', answered: false }, { name: 'Sam', answered: true }])
    expect((await phone(kit())).data.mine).toBeNull()

    // Everyone has answered: the reveal comes by itself.
    await choose(await phone(kit()), 0, kit())
    expect((await tv()).data).toMatchObject({ phase: 'reveal', answer: 1, answers: [{ name: 'Kit', choice: 0 }, { name: 'Sam', choice: 1 }] })
    expect(points((await tv()).data)).toEqual([['Sam', 1], ['Kit', 0]])
    expect((await phone()).data).toMatchObject({ answer: 1, mine: 1 })

    await advance(game.id)
    await both(2, 2)
    expect(points((await tv()).data)).toEqual([['Sam', 2], ['Kit', 1]])
    expect(repo.getSystemSettings().restored).toBe(false)

    const last = { step: (await view()).games[0].step }
    for (let i = 0; i < 2; i++) expect((await act(game.id, 'advance', last)).status).toBe(200)
    expect(await tv()).toMatchObject({ solved: true, data: { phase: 'final' } })
    expect(points((await phone()).data)).toEqual([['Sam', 2], ['Kit', 1]])
    expect((await statuses())[0][0]).toBe('solved')
    expect(repo.getSystemSettings().restored).toBe(true)
  })

  it('asks how well you know: the pick is hidden until the reveal and the subject cannot guess', async () => {
    const game = await create({
      kind: 'how-well',
      title: 'How well',
      settings: {
        questions: [
          { text: 'One', choices: ['w', 'x', 'y', 'z'], subject: samId },
          { text: 'All', choices: ['m', 'n'], subject: 'everybody' },
        ],
      },
    })
    await turn(true)
    await act(game.id, 'start')

    expect((await phone(kit())).data).toMatchObject({ phase: 'pick', canAnswer: false, subject: 'Sam', total: 3 })
    await choose(await phone(kit()), 0, kit()) // not Kit's to pick
    expect((await tv()).data.players).toEqual([{ name: 'Sam', answered: false }])
    await choose(await phone(), 3)

    // Guessing: the pick is in no answer but the subject's own.
    const guessing = await phone(kit())
    expect(guessing.data).toMatchObject({ phase: 'guess', canAnswer: true, mine: null })
    expect(guessing.data).not.toHaveProperty('answer')
    const onTv = await tv()
    expect(onTv.data).not.toHaveProperty('answer')
    expect(onTv.data).not.toHaveProperty('answers')
    expect(onTv.data.players).toEqual([{ name: 'Kit', answered: false }])
    expect((await phone()).data).toMatchObject({ isSubject: true, canAnswer: false })
    await choose(await phone(), 3) // the subject can't guess
    expect((await phone(kit())).data.phase).toBe('guess')

    await choose(guessing, 3, kit())
    expect((await tv()).data).toMatchObject({ phase: 'reveal', answer: 3, answers: [{ name: 'Kit', choice: 3 }] })
    expect(points((await tv()).data)).toEqual([['Kit', 1], ['Sam', 0]])

    // Everybody: Kit's turn (family order), then Sam's.
    await advance(game.id)
    expect((await tv()).data).toMatchObject({ phase: 'pick', subject: 'Kit', number: 2 })
    await choose(await phone(kit()), 0, kit())
    expect((await tv()).data).not.toHaveProperty('answer')
    await choose(await phone(), 1) // wrong
    await advance(game.id)
    await choose(await phone(), 1)
    await choose(await phone(kit()), 1, kit())
    expect(points((await tv()).data)).toEqual([['Kit', 2], ['Sam', 0]])
    await advance(game.id)
    expect(await tv()).toMatchObject({ solved: true, data: { phase: 'final' } })
  })

  // ── Writing one's own answer ──

  const howWell = async (...asked: object[]) => {
    const game = await create({ kind: 'how-well', title: 'How well', settings: { questions: asked } })
    await turn(true)
    await act(game.id, 'start')
    return game
  }
  const drinks = { text: 'Drink?', choices: ['Mocha', 'Latte', "I'm fine.", 'TEA'] }
  const write = async (text: string, cookie = sam) => {
    const view = await phone(cookie)
    return send('POST', PLAY, { gameId: view.gameId, run: view.run, step: view.step, value: `own:${text}` }, { Cookie: cookie })
  }
  const lower = ['mocha', 'latte', "i'm fine.", 'tea']

  it('takes a written answer in the place of a choice, the same for everyone, and scores it', async () => {
    const game = await howWell({ ...drinks, subject: samId }, { ...drinks, subject: samId })
    const remote = JSON.stringify((await view()).round)

    // While Sam chooses, only Sam has the choices.
    expect((await phone()).data).toMatchObject({ choices: lower, canWrite: true })
    for (const seen of [await tv(), await phone(kit())]) {
      expect(seen.data).toMatchObject({ phase: 'pick', question: 'Drink?', choices: [] })
      expect(seen.data).not.toHaveProperty('canWrite')
      expect(JSON.stringify(seen).toLowerCase()).not.toContain('latte')
    }
    expect(remote).not.toMatch(/mocha/i)

    expect((await write('  Hot   COCOA. ')).status).toBe(200)
    const { choices } = (await phone(kit())).data
    const place = choices.indexOf('hot cocoa')
    expect(choices).toEqual(lower.map((c, i) => (i === place ? 'hot cocoa' : c)))
    start() // as after a restart
    for (let i = 0; i < 3; i++) {
      for (const seen of [await tv(), await phone(), await phone(kit())]) expect(seen.data.choices).toEqual(choices)
    }

    // Before the reveal it all looks as it does for a pick.
    const guessing = [await tv(), await phone(kit()), (await view()).round].map((v: any) => v.data ?? v)
    for (const seen of guessing) {
      for (const key of ['answer', 'answers', 'canWrite', 'scores']) expect(seen).not.toHaveProperty(key)
      expect(JSON.stringify(seen)).not.toMatch(/own:|\d:hot/)
    }
    expect(guessing[1].mine).toBeNull()

    await choose(await phone(kit()), place, kit())
    expect((await tv()).data).toMatchObject({ phase: 'reveal', choices, answer: place, answers: [{ name: 'Kit', choice: place }] })
    expect((await phone()).data).toMatchObject({ isSubject: true, mine: place })
    expect(points((await tv()).data)).toEqual([['Kit', 1], ['Sam', 0]])

    // A picked one is sent under the same names, and a wrong guess scores nothing.
    await advance(game.id)
    await choose(await phone(), 1)
    const picked = [await tv(), await phone(kit()), (await view()).round].map((v: any) => v.data ?? v)
    expect(picked.map((d) => Object.keys(d))).toEqual(guessing.map((d) => Object.keys(d)))
    await choose(await phone(kit()), 0, kit())
    expect(points((await tv()).data)).toEqual([['Kit', 1], ['Sam', 0]])
  })

  it('counts a written answer that is one of the choices as that choice', async () => {
    const game = await howWell({ ...drinks, subject: samId }, { ...drinks, subject: samId })
    for (const [text, place] of [[' LATTE.', 1], ['I\u2019m fine', 2]] as const) {
      await write(text)
      expect((await tv()).data).toMatchObject({ phase: 'guess', choices: lower })
      await advance(game.id)
      expect((await tv()).data.answer).toBe(place)
      await advance(game.id)
    }
  })

  it('refuses a written answer that is empty, too long, from another player, or on a question for everybody or a quiz', async () => {
    const game = await howWell({ ...drinks, subject: samId }, { ...drinks, subject: 'everybody' })
    for (const bad of ['', '  ', ' . ', 'x'.repeat(41)]) await write(bad)
    await write('cocoa', kit())
    expect((await phone()).data).toMatchObject({ phase: 'pick', mine: null })
    await write('x'.repeat(40))
    expect((await phone(kit())).data.choices).toContain('x'.repeat(40))
    await write('cocoa', kit()) // guessing is only picking
    expect((await phone(kit())).data).toMatchObject({ phase: 'guess', mine: null })
    await advance(game.id)
    await advance(game.id)

    const own = await phone(kit())
    expect(own.data).toMatchObject({ phase: 'pick', isSubject: true, choices: lower })
    expect(own.data).not.toHaveProperty('canWrite')
    await write('cocoa', kit())
    expect((await phone(kit())).data.phase).toBe('pick')
    // No answer: no guessing.
    await advance(game.id)
    expect((await tv()).data).toMatchObject({ phase: 'reveal', answer: null, choices: lower })

    const asked = await create({ kind: 'quiz', title: 'Quiz', settings: { questions: [{ ...question, correct: 1 }] } })
    await act(game.id, 'finish')
    await act(asked.id, 'start')
    await write('Latte')
    expect((await phone()).data).toMatchObject({ mine: null, choices: ['Mocha', 'Latte'] })
  })

  it('goes on with a game that was running before answers could be written', async () => {
    const game = await howWell({ ...drinks, subject: samId }, { ...drinks, subject: samId })
    // As stored then: the pick's number, with the guessing begun.
    db.prepare('INSERT INTO xmas_finale_actions (game_id, step, user_id, value, at) VALUES (?, 0, ?, ?, ?)').run(game.id, samId, '3', new Date().toISOString())
    db.prepare('UPDATE xmas_finale_runs SET step = 1 WHERE game_id = ?').run(game.id)
    start()
    expect((await phone(kit())).data).toMatchObject({ phase: 'guess', choices: lower })
    await choose(await phone(kit()), 3, kit())
    expect((await tv()).data).toMatchObject({ phase: 'reveal', answer: 3, choices: lower })
    expect(points((await tv()).data)).toEqual([['Kit', 1], ['Sam', 0]])
    await advance(game.id)
    await write('cocoa')
    expect((await phone(kit())).data.choices).toContain('cocoa')
    // The stored game keeps its own capitals.
    expect((await json('GET', `${GAMES}/${game.id}`)).game.settings.questions[0].choices).toEqual(drinks.choices)
  })

  it('lets the Remote end a round with a player missing, or with no pick', async () => {
    const game = await create({
      kind: 'how-well',
      title: 'How well',
      settings: { questions: [{ ...question, subject: samId }, { ...question, subject: kitId }] },
    })
    await turn(true)
    await act(game.id, 'start')
    // No pick: straight to a reveal with nothing to show, and no points.
    await advance(game.id)
    expect((await tv()).data).toMatchObject({ phase: 'reveal', answer: null, answers: [] })
    await advance(game.id)
    await choose(await phone(kit()), 0, kit())
    await advance(game.id) // Sam never guesses
    expect((await tv()).data).toMatchObject({ phase: 'reveal', answer: 0, answers: [{ name: 'Sam', choice: null }] })
    expect(points((await tv()).data)).toEqual([['Kit', 0], ['Sam', 0]])
  })

  // ── Putting in order ──

  // Named so that no name turns up anywhere else in a response.
  const items = ['uno', 'dos', 'tres', 'quatro', 'cinco']
  const sorting = { text: 'Count up', items }
  // Sends the items in this order, as places in the right one: [0, 1, 2, 4, 3].
  const put = async (places: number[], cookie = sam) => {
    const view = await phone(cookie)
    const value = places.map((p) => view.data.items.indexOf(items[p])).join(',')
    return send('POST', PLAY, { gameId: view.gameId, run: view.run, step: view.step, value }, { Cookie: cookie })
  }

  it('scores an order by the longest run of items in order relative to each other', () => {
    expect([[0, 1, 2, 3, 4], [0, 1, 4, 2, 3], [1, 0, 2, 3, 4], [4, 3, 2, 1, 0]].map(inOrderCount)).toEqual([5, 4, 4, 0])
  })

  it('plays a quiz of both kinds of question, with partial points and none for no order sent', async () => {
    const game = await create({ kind: 'quiz', title: 'Mixed', settings: { questions: [sorting, questions[0], sorting] } })
    await turn(true)
    await act(game.id, 'start')

    const asked = await phone()
    expect([...asked.data.items].sort()).toEqual([...items].sort())
    for (const bad of ['0', '0,1,2,3', '0,0,1,2,3', '0,1,2,3,5']) {
      await send('POST', PLAY, { gameId: asked.gameId, run: asked.run, step: asked.step, value: bad }, { Cookie: sam })
    }
    expect((await phone()).data.mine).toBeNull()
    await put([0, 1, 4, 2, 3])
    await put([0, 1, 2, 3, 4]) // the first one stands
    expect((await phone()).data.mine).toEqual(['uno', 'dos', 'cinco', 'tres', 'quatro'])

    // Nothing before the reveal holds the right order or says how anyone did.
    for (const seen of [await tv(), await phone(), await phone(kit())]) {
      for (const key of ['right', 'answer', 'fullyRight', 'inOrder', 'points', 'scores']) expect(seen.data).not.toHaveProperty(key)
      expect(seen.data.items).not.toEqual(items)
    }

    await put([4, 3, 2, 1, 0], kit())
    expect((await tv()).data).toMatchObject({ phase: 'reveal', right: items, fullyRight: 0 })
    expect(points((await tv()).data)).toEqual([['Sam', 0.8], ['Kit', 0]])
    expect((await phone()).data).toMatchObject({ right: items, inOrder: 4, points: 0.8 })
    expect((await phone(kit())).data).toMatchObject({ inOrder: 0, points: 0 })

    await advance(game.id)
    await both(1, 0)
    expect(points((await tv()).data)).toEqual([['Sam', 1.8], ['Kit', 0]])

    // The Remote ends the round with only Kit's order in.
    await advance(game.id)
    await put([0, 1, 2, 3, 4], kit())
    await advance(game.id)
    expect((await tv()).data).toMatchObject({ phase: 'reveal', fullyRight: 1 })
    expect((await phone()).data).toMatchObject({ mine: null, points: 0 })
    expect(points((await tv()).data)).toEqual([['Sam', 1.8], ['Kit', 1]])
  })

  it('never gives a screen the items already in the right order', async () => {
    const up = items.slice(0, 3)
    const game = await create({ kind: 'quiz', title: 'Order', settings: { questions: Array(30).fill({ text: 'Up', items: up }) } })
    await turn(true)
    await act(game.id, 'start')
    for (let i = 0; i < 30; i++) {
      for (const seen of [await tv(), await phone(), await phone(kit())]) expect(seen.data.items).not.toEqual(up)
      await advance(game.id)
      await advance(game.id)
    }
  })

  it('counts no unrevealed order when a quiz is finished or ended early', async () => {
    const game = await create({ kind: 'quiz', title: 'Order', settings: { questions: [sorting] } })
    await turn(true)
    await act(game.id, 'start')
    await put([0, 1, 2, 3, 4])
    await act(game.id, 'finish')
    expect(points((await tv()).data)).toEqual([['Kit', 0], ['Sam', 0]])

    await new Promise((r) => setTimeout(r, 2))
    await act(game.id, 'restart')
    await put([0, 1, 2, 3, 4])
    await act(game.id, 'end')
    for (const seen of [await tv(), await phone()]) expect(seen.data).toEqual({ scores: null })
  })

  it('keeps unrevealed answers out of the scores when finished early', async () => {
    const game = await create({ kind: 'quiz', title: 'Quiz', settings: { questions } })
    await turn(true)
    await act(game.id, 'start')
    await choose(await phone(), 1)
    await act(game.id, 'finish')
    expect(points((await tv()).data)).toEqual([['Kit', 0], ['Sam', 0]])
  })

  it('ends a timed round, counting a slightly late answer and not a later one; time can be added', async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    try {
      const at = (seconds: number) => vi.setSystemTime(new Date(Date.UTC(2026, 11, 24, 20, 0, seconds)))
      at(0)
      const game = await create({ kind: 'quiz', title: 'Quiz', settings: { questions, timeLimitSeconds: 10 } })
      await turn(true)
      await act(game.id, 'start')
      const first = await phone()
      expect(first.data.secondsLeft).toBe(10)

      const { endsAt } = (await view()).round
      for (let i = 0; i < 2; i++) await act(game.id, 'add-time', { step: 0, endsAt })
      expect((await phone()).data.secondsLeft).toBe(40)

      at(41) // within the grace
      await choose(first, 1)
      expect((await phone()).data).toMatchObject({ phase: 'answer', mine: 1 })
      at(42)
      await choose(first, 0, kit())
      expect((await tv()).data).toMatchObject({ phase: 'reveal', answers: [{ name: 'Kit', choice: null }, { name: 'Sam', choice: 1 }] })
      // The reveal waits for the human.
      at(59)
      expect((await tv()).data.phase).toBe('reveal')
    } finally {
      vi.useRealTimers()
    }
  })

  it('keeps two quizzes in one list apart, and a restart of one clears it', async () => {
    const [a, b] = [await create({ kind: 'quiz', title: 'A', settings: { questions } }), await create({ kind: 'quiz', title: 'B', settings: { questions } })]
    await turn(true)
    await act(a.id, 'start')
    await both(1, 1)
    await act(a.id, 'finish')
    await act(b.id, 'start')
    expect((await phone()).data).toMatchObject({ phase: 'answer', mine: null })
    await both(0, 0)
    expect(points((await tv()).data)).toEqual([['Kit', 0], ['Sam', 0]])
    await act(a.id, 'restart')
    expect((await phone()).data).toMatchObject({ phase: 'answer', mine: null })
  })

  it('answers an unchanged poll with 304, and gives the pass the same view', async () => {
    const game = await message()
    await turn(true)
    await act(game.id, 'start')
    const first = await send('GET', PLAY, undefined, { Cookie: sam })
    const same = await send('GET', PLAY, undefined, { Cookie: sam, 'If-None-Match': first.headers.get('ETag')! })
    expect(same.status).toBe(304)
    const pass = (await send('POST', '/api/xmas/admin/terminal')).headers
      .getSetCookie().find((h) => h.startsWith('xmas_terminal='))!.split(';')[0]
    const screen = (await (await send('GET', '/api/xmas/terminal', undefined, { Cookie: pass })).json()) as any
    expect(screen.finale).toMatchObject({ screen: 'game', title: 'Hello' })
    expect((await send('GET', PLAY, undefined, { Cookie: pass })).status).toBe(401)
    expect((await send('POST', PLAY, {}, { Cookie: pass })).status).toBe(401)
  })
})
