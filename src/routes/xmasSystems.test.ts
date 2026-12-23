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

describe("the finale's systems", () => {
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

  const game = async (kind: string, title: string, settings: object, extra: object = {}) =>
    send('POST', GAMES, { kind, title, settings, ...extra })
  const id = async (res: Response) => ((await res.json()) as any).game.id as number
  const puzzles = [
    { symbol: 'star', answers: ['pie'], system: 'POWER', gives: 'POWERGIVES' },
    { symbol: 'bell', answers: ['cake'], system: 'LAMPS', gives: 'LAMPSGIVES', clue: 'LAMPCLUE', hints: ['LAMPHINT'], waitsFor: ['star'] },
  ]
  const room = () => game('puzzle', 'Room', { puzzles, closing: 'TRUNK 1234\nBIN 5678' }, { restoreSystem: true })
  const memory = () => game('message', 'Memory', { system: 'MEMORY', gives: 'MEMGIVES' })
  const player = async (cookie = sam) => json('GET', '/api/xmas/play', undefined, cookie)
  const rows = (list: any[]) => list.map((r) => [r.name, r.ok ? 'ok' : r.locked ? 'locked' : 'fault', r.gives])

  it('refuses names and waits that could never work', async () => {
    for (const settings of [
      { puzzles: [{ symbol: 'star', waitsFor: ['star'] }] },
      { puzzles: [{ symbol: 'star', waitsFor: ['tree'] }] },
      { puzzles: [{ symbol: 'star', waitsFor: ['bell'] }, { symbol: 'bell', waitsFor: ['star'] }] },
      { puzzles: [{ symbol: 'star' }], system: 'POWER' },
    ]) {
      expect((await game('puzzle', 'x', settings)).status, JSON.stringify(settings)).toBe(422)
    }
    expect((await game('message', 'x', { gives: 'no system' })).status).toBe(422)
    expect((await game('message', 'x', { system: '' })).status).toBe(422)
    expect((await game('message', 'x', { other: 1 })).status).toBe(422)
  })

  it('lists the systems in order, keeping what is not due from the TV and phones', async () => {
    const roomId = await id(await room())
    await memory()
    await start(roomId)
    expect(rows(tv().restore.systems)).toEqual([['POWER', 'fault', null], ['LAMPS', 'locked', null], ['MEMORY', 'fault', null]])
    const sent = JSON.stringify([tv(), await player()])
    for (const secret of ['POWERGIVES', 'LAMPSGIVES', 'MEMGIVES', 'LAMPCLUE', 'LAMPHINT', 'TRUNK', 'cake']) expect(sent).not.toContain(secret)

    // Not open yet: no answer and no hint.
    await answer('bell:cake')
    await send('POST', `${GAMES}/${roomId}/hint`, { puzzle: 'bell', shown: 0 })
    expect((await view()).puzzles[1]).toMatchObject({ locked: true, solved: false, clue: '', hints: [] })
    expect((await remote()).puzzle.puzzles[1]).toMatchObject({ system: 'LAMPS', waiting: ['star'], nextHint: null })

    await answer('star:pie')
    expect(rows(tv().restore.systems)).toEqual([['POWER', 'ok', 'POWERGIVES'], ['LAMPS', 'fault', null], ['MEMORY', 'fault', null]])
    expect((await view()).puzzles[1]).toMatchObject({ typed: true, clue: 'LAMPCLUE' })
    expect(JSON.stringify([tv(), await player()])).not.toContain('TRUNK')
  })

  it("has a game of its own at fault from the start, and counts no scan for it early", async () => {
    const [first, second] = repo.createTags(2)
    const roomId = await id(await game('puzzle', 'Room', { puzzles }))
    const items = [{ tag: first, label: 'EYE' }, { tag: second, label: 'NOSE' }]
    const memoryId = await id(await game('scan-order', 'Modules', { items, system: 'MEMORY' }, { restoreSystem: true }))
    const state = async () => [rows(tv().restore.systems).at(-1)![1], rows((await player()).restore.systems).at(-1)![1], tv().restore.percent]
    const last = async () => (await player()).restore.systems.at(-1).last
    await start(roomId)
    expect(await state()).toEqual(['fault', 'fault', 0])
    expect(await last()).toBe(true)
    // Nothing begins it early: not its tags, and not an action sent for it.
    for (const publicId of [first, second]) expect(await json('POST', '/api/xmas/play/scan', { publicId }, sam)).toEqual({ counted: false })
    await json('POST', '/api/xmas/play', { gameId: memoryId, run: 'x', step: 0, value: first }, sam)
    expect(repo.finale.getGame(memoryId)!.run).toBeNull()
    await send('POST', `${GAMES}/${roomId}/mark`, { puzzle: 'star' })
    await send('POST', `${GAMES}/${roomId}/mark`, { puzzle: 'bell' })
    // Everything else is repaired, though its game has not started yet.
    expect(await last()).toBeUndefined()
    await send('POST', `${GAMES}/${memoryId}/start`)
    await send('POST', `${GAMES}/${memoryId}/start-now`)
    expect(await state()).toEqual(['fault', 'fault', 66])
    expect(await last()).toBeUndefined()
    for (const publicId of [first, second]) await json('POST', '/api/xmas/play/scan', { publicId }, sam)
    expect(await state()).toEqual(['ok', 'ok', 100])
  })

  it('shows the closing message once restored, and keeps what was given while another game is on', async () => {
    const roomId = await id(await room())
    const memoryId = await id(await memory())
    await start(roomId)
    await send('POST', `${GAMES}/${roomId}/mark`, { puzzle: 'star' })
    await send('POST', `${GAMES}/${memoryId}/start`)
    expect(rows((await player()).restore.systems)[0]).toEqual(['POWER', 'ok', 'POWERGIVES'])
    await send('POST', `${GAMES}/${roomId}/start`)
    await send('POST', `${GAMES}/${roomId}/mark`, { puzzle: 'bell' })
    for (const restore of [tv().restore, (await player()).restore]) {
      expect(restore.percent).toBe(100)
      expect(restore.closing).toBe('TRUNK 1234\nBIN 5678')
    }
    await send('POST', `${ADMIN}/reset`)
    expect(JSON.stringify([tv(), await player()])).not.toContain('TRUNK')
  })

  it('counts each repaired system, and a game without one as a unit', async () => {
    const roomId = await id(await room())
    await memory()
    await game('message', 'Plain', {})
    await game('message', 'Fun', {}, { counts: false })
    await start(roomId)
    await send('POST', `${GAMES}/${roomId}/mark`, { puzzle: 'star' })
    // POWER of POWER, LAMPS, MEMORY and the plain game.
    expect(tv().restore.percent).toBe(25)
    await send('POST', `${GAMES}/${roomId}/mark`, { puzzle: 'bell' })
    expect(tv().restore.percent).toBe(100)
  })

  it('always restores and shows the code when the restoring game is solved', async () => {
    await memory()
    const lastId = await id(await game('puzzle', 'Last', { puzzles: [{ symbol: 'tree', system: 'DISPLAY' }], closing: 'TRUNK 1234' }, { restoreSystem: true }))
    await start(lastId)
    await send('POST', `${GAMES}/${lastId}/mark`, { puzzle: 'tree' })
    // Never restored over a fault (tw-vjvj): every system is listed OK.
    expect(rows(tv().restore.systems)[0]).toEqual(['MEMORY', 'ok', ''])
    for (const restore of [tv().restore, (await player()).restore]) {
      expect(restore.percent).toBe(100)
      expect(restore.closing).toBe('TRUNK 1234')
    }
  })

  it('takes nothing for a puzzle that is not open yet, and the same tag or answer works later', async () => {
    const [publicId] = repo.createTags(1)
    const roomId = await id(
      await game('puzzle', 'Room', {
        puzzles: [
          { symbol: 'star', answers: ['pie'] },
          { symbol: 'bell', answers: ['cake'], waitsFor: ['star'] },
          { symbol: 'tree', tag: publicId, waitsFor: ['star'] },
        ],
      })
    )
    await start(roomId)
    const scan = () => json('POST', '/api/xmas/play/scan', { publicId }, sam)

    expect(await scan()).toMatchObject({ counted: true, result: 'locked' })
    await answer('bell:cake')
    await answer('bell:nope')
    expect(await view()).toMatchObject({ wrong: null, waitSeconds: 0 })
    expect((await view()).puzzles.map((p: any) => p.solved)).toEqual([false, false, false])
    expect((await remote()).puzzle.attempts).toEqual([])

    await answer('star:pie')
    await answer('bell:cake')
    expect(await scan()).toMatchObject({ counted: true, result: 'right' })
    expect((await view()).puzzles.map((p: any) => p.solved)).toEqual([true, true, true])
  })

  it('leaves a finale without system names as it was', async () => {
    const plain = await id(await game('puzzle', 'Plain', { puzzles: [{ symbol: 'star' }] }))
    await start(plain)
    expect(tv().restore).not.toHaveProperty('systems')
    expect(tv().restore).not.toHaveProperty('closing')
    expect((await player()).restore).toEqual({ percent: 0, band: 0 })
  })
})
