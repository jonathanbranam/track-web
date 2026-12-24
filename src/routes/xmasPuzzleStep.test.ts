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

describe('a puzzle step', () => {
  let db: Database.Database
  let app: Hono<AppEnv>
  let repo: SqliteXmasRepository
  let admin: string
  let sam: string
  let kit: string
  /** A blank tag in a box. */
  let boxTag: string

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
    ;[boxTag] = repo.createTags(1)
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

  const star = { symbol: 'star', clue: 'STARCLUE', answers: ['Apple Pie', 'PIEWORD'], gives: 'STARGIVES', hints: ['HINTONE', 'HINTTWO'] }
  const bell = () => ({ symbol: 'bell', tag: boxTag, gives: 'BELLGIVES' })
  const tree = { symbol: 'tree', clue: 'TREECLUE', gives: 'TREEGIVES' }

  const post = (puzzles: unknown[], extra: object = {}) =>
    send('POST', GAMES, { kind: 'puzzle', title: 'Room', text: 'Look around', settings: { puzzles }, ...extra })
  const create = async (puzzles: unknown[] = [star], extra: object = {}) => ((await (await post(puzzles, extra)).json()) as any).game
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
  const scan = (tag = boxTag, cookie = sam) => json('POST', '/api/xmas/play/scan', { publicId: tag }, cookie)
  const tv = () => tvFinale(repo) as any
  const remote = () => json('GET', ADMIN)
  const status = async () => (await remote()).games[0].status

  it('refuses bad settings', async () => {
    for (const puzzles of [
      [],
      [{ symbol: 'skull' }],
      [star, star],
      [{ ...star, tag: boxTag }],
      [{ symbol: 'star', answers: ['!!'] }],
      [{ symbol: 'star', answers: [] }],
      [{ symbol: 'star', tag: 'nosuch' }],
      [bell(), { symbol: 'tree', tag: boxTag }],
    ]) {
      expect((await post(puzzles)).status, JSON.stringify(puzzles)).toBe(422)
    }
    expect((await post([star, bell(), tree])).status).toBe(201)
  })

  it('keeps a puzzle tag from being written over or deleted', async () => {
    await create([bell(), tree])
    expect(repo.getTag(boxTag)!.game).toBe(true)
    expect(repo.deleteBlankTags()).toBe(0)
    expect(repo.getTag(boxTag)).not.toBeNull()
  })

  it('carries on after a puzzle someone answered is taken out of the settings', async () => {
    const game = await create([star, tree])
    await start(game.id)
    await answer('star:wrong')
    await send('POST', `${GAMES}/${game.id}/end`)
    await send('PUT', `${GAMES}/${game.id}`, { settings: { puzzles: [tree] } })
    await send('POST', `${GAMES}/${game.id}/restart`)
    await send('POST', `${GAMES}/${game.id}/start-now`)
    await answer('star:wrong')
    // The restart cleared the run, so put an old answer back as an edit of a solved step leaves it.
    repo.finale.addAction(game.id, 5, 1, 'try:star:wrong')
    expect((await view()).puzzles).toHaveLength(1)
    expect(tv().screen).toBe('game')
    expect((await remote()).puzzle.attempts).toEqual([])
  })

  it('is solved by a typed answer, whatever its case and punctuation', async () => {
    const game = await create([star], { restoreSystem: true })
    await start(game.id)
    const solved = await answer('star: apple-PIE! ')
    expect(solved.puzzles[0]).toMatchObject({ solved: true, by: 'Sam', gives: 'STARGIVES' })
    expect(await status()).toBe('solved')
    expect(repo.getSystemSettings().restored).toBe(true)
    expect(tv().data.puzzles[0]).toMatchObject({ solved: true, by: 'Sam', gives: 'STARGIVES' })
  })

  it('takes another spelling', async () => {
    await start((await create()).id)
    expect((await answer('star:pie word')).puzzles[0].solved).toBe(true)
  })

  it('is solved when every puzzle is, each its own way', async () => {
    await start((await create([star, bell(), tree])).id)
    await answer('star:applepie')
    expect(await status()).toBe('running')
    expect(await scan(boxTag, kit)).toMatchObject({ counted: true, result: 'right' })
    expect((await view()).puzzles[1]).toMatchObject({ solved: true, by: 'Kit', gives: 'BELLGIVES' })
    expect(await scan()).toMatchObject({ result: 'repeat' })
    expect(await status()).toBe('running')
    await send('POST', `${GAMES}/1/mark`, { puzzle: 'tree' })
    await send('POST', `${GAMES}/1/mark`, { puzzle: 'tree' })
    expect(tv().data.puzzles[2]).toMatchObject({ solved: true, by: null, gives: 'TREEGIVES' })
    expect(await status()).toBe('solved')
    // Once it is over a scan still says it was counted.
    expect(await scan()).toMatchObject({ result: 'repeat' })
  })

  it('takes no typed answer for a puzzle solved another way', async () => {
    await start((await create([bell(), tree])).id)
    await answer('bell:anything')
    await answer('tree:TREEGIVES')
    expect((await remote()).puzzle.attempts).toEqual([])
  })

  it('makes a phone wait after a wrong answer, and shows the Remote every try', async () => {
    await start((await create([star, tree])).id)
    const wrong = await answer('star:WRONGONE')
    expect(wrong).toMatchObject({ wrong: 'star', waitSeconds: 15 })
    expect(tv().data.jeer).toEqual({ n: 1, line: expect.stringContaining('RUDY') })
    expect(JSON.stringify(tv())).not.toContain('WRONGONE')
    // Refused, not counted, during the wait, even a right one.
    later(3000)
    expect(await answer('star:apple pie')).toMatchObject({ waitSeconds: 12 })
    // Another phone has its own count.
    expect(await answer('star:WRONGTWO', kit)).toMatchObject({ waitSeconds: 15 })
    later(12_000)
    expect(await answer('star:WRONGTHREE')).toMatchObject({ waitSeconds: 30 })
    expect((await remote()).puzzle.attempts.map((a: any) => [a.name, a.answer, a.right])).toEqual([
      ['Sam', 'WRONGTHREE', false],
      ['Kit', 'WRONGTWO', false],
      ['Sam', 'WRONGONE', false],
    ])
    later(30_000)
    expect(tv().data.jeer).toBeNull()
    expect((await answer('star:apple pie')).puzzles[0].solved).toBe(true)
  })

  const two = [star, { symbol: 'candle', answers: ['wax'] }]

  it('waits 15s then 30s across all its puzzles, starting over after 2 idle minutes', async () => {
    await start((await create(two)).id)
    // The same answer again counts, and so does one to another puzzle.
    for (const [value, seconds] of [['star:no', 15], ['star:no', 30], ['candle:no', 30], ['star:nope', 30]] as const) {
      expect(await answer(value)).toMatchObject({ waitSeconds: seconds })
      later(seconds * 1000)
    }
    later(89_000)
    expect(await answer('star:no')).toMatchObject({ waitSeconds: 30 })
    later(120_000)
    expect(await answer('star:no')).toMatchObject({ waitSeconds: 15 })
    later(15_000)
    expect((await answer('candle:wax')).puzzles[1].solved).toBe(true)
  })

  it('makes a player in Easier mode wait 5s every time', async () => {
    await start((await create(two)).id)
    repo.setEasier(2, true)
    for (const value of ['star:no', 'star:no', 'candle:no']) {
      expect(await answer(value)).toMatchObject({ waitSeconds: 5 })
      expect((await answer('star:apple pie')).puzzles[0].solved).toBe(false)
      later(5000)
    }
    // Kit, not in Easier mode, waits the finale's time.
    expect(await answer('star:no', kit)).toMatchObject({ waitSeconds: 15 })
    expect((await answer('star:apple pie')).puzzles[0].solved).toBe(true)
  })

  it('counts one of two who solve it at once', async () => {
    await start((await create([star, tree])).id)
    const shown = await json('GET', '/api/xmas/play', undefined, sam)
    const body = { gameId: shown.gameId, run: shown.run, step: shown.step, value: 'star:apple pie' }
    await Promise.all([sam, kit].map((cookie) => send('POST', '/api/xmas/play', body, cookie)))
    const { puzzle } = await remote()
    expect(puzzle.attempts).toHaveLength(1)
    expect(puzzle.puzzles[0]).toMatchObject({ solved: true, by: puzzle.attempts[0].name })
  })

  const hint = (body: object, id = 1) => send('POST', `${GAMES}/${id}/hint`, body)
  const hinted = async () => (await view()).puzzles[0].hints
  const logged = async () => (await json('GET', '/api/xmas/play', undefined, sam)).log.filter((e: any) => e.kind === 'hint')

  it('sends any hint in any order, once, and words of the Remote\'s own', async () => {
    const game = await create([{ ...star, hints: ['HINTONE', 'HINTTWO', 'HINTTHREE'] }, tree])
    await start(game.id)
    await hint({ puzzle: 'star', hint: 2 })
    later(1000)
    await hint({ puzzle: 'star', hint: 2 })
    await hint({ puzzle: 'star', text: '  Look: under the tree  ' })
    later(1000)
    await hint({ puzzle: 'star', text: 'Look: under the tree' })
    await hint({ puzzle: 'star', text: 'HINTTHREE' })
    await hint({ puzzle: 'star', hint: 7 })
    await hint({ puzzle: 'star', hint: 0 })
    const sent = ['HINTTHREE', 'Look: under the tree', 'HINTONE']
    expect(await hinted()).toEqual(sent)
    expect(tv().data.puzzles[0].hints).toEqual(sent)
    expect((await logged()).map((e: any) => e.text)).toEqual(sent)
    const ids = (await logged()).map((e: any) => e.id)
    expect(new Set(ids).size).toBe(3)
    expect((await remote()).puzzle.puzzles[0].written.map((h: any) => h.sent)).toEqual([true, false, true])
    const family = JSON.stringify([tv(), await json('GET', '/api/xmas/play', undefined, sam), await json('GET', '/api/xmas/terminal')])
    expect(family).not.toContain('HINTTWO')

    // A puzzle with no written hints takes one too, and sent hints stay once it is solved.
    await hint({ puzzle: 'tree', text: 'TREEHINT' })
    expect((await view()).puzzles[1].hints).toEqual(['TREEHINT'])
    await answer('star:apple pie')
    await hint({ puzzle: 'star', hint: 1 })
    await hint({ puzzle: 'star', text: 'TOOLATE' })
    expect(await hinted()).toEqual(sent)
    expect((await logged()).map((e: any) => e.id).slice(0, 3)).toEqual(ids)

    for (const body of [{ puzzle: 'star', text: '   ' }, { puzzle: 'star', text: 'x'.repeat(301) }]) {
      expect((await hint(body)).status).toBe(422)
    }
  })

  it('keeps an old hint of a run under way as the next one not sent', async () => {
    const game = await create([{ ...star, hints: ['HINTONE', 'HINTTWO', 'HINTTHREE'] }])
    await start(game.id)
    repo.finale.addAction(game.id, 0, 1, 'hint:star')
    later(1000)
    await hint({ puzzle: 'star', hint: 2 })
    later(1000)
    repo.finale.addAction(game.id, 2, 1, 'hint:star')
    expect(await hinted()).toEqual(['HINTONE', 'HINTTHREE', 'HINTTWO'])
  })

  it('sends no hint to a locked puzzle', async () => {
    const game = await create([star, { ...tree, hints: ['TREEHINT'], waitsFor: ['star'] }])
    await start(game.id)
    expect((await hint({ puzzle: 'tree', hint: 0 })).status).toBe(200)
    await hint({ puzzle: 'tree', text: 'EARLY' })
    await answer('star:apple pie')
    expect((await view()).puzzles[1].hints).toEqual([])
  })

  it('never sends a player or the TV an answer, a tag, a hint not shown or what is not yet given', async () => {
    await start((await create([star, bell(), tree])).id)
    await answer('star:WRONGONE', kit)
    const sent = JSON.stringify([tv(), await json('GET', '/api/xmas/play', undefined, sam), await json('GET', '/api/xmas/terminal')])
    for (const secret of ['Apple', 'PIEWORD', 'HINTONE', 'HINTTWO', 'STARGIVES', 'BELLGIVES', 'TREEGIVES', boxTag, 'WRONGONE']) {
      expect(sent).not.toContain(secret)
    }
    expect(sent).toContain('STARCLUE')
    expect((await send('POST', `${GAMES}/1/mark`, { puzzle: 'star' }, sam)).status).toBe(403)
  })

  it('is over when the admin finishes it, and starts over clean', async () => {
    const game = await create([star, tree])
    await start(game.id)
    await answer('star:apple pie')
    await send('POST', `${GAMES}/${game.id}/finish`)
    expect(tv().data.puzzles.map((p: any) => [p.solved, p.by, p.gives])).toEqual([
      [true, 'Sam', 'STARGIVES'],
      [true, null, 'TREEGIVES'],
    ])
    await send('POST', `${GAMES}/${game.id}/restart`)
    await send('POST', `${GAMES}/${game.id}/start-now`)
    expect((await view()).puzzles.map((p: any) => p.solved)).toEqual([false, false])
    expect((await remote()).puzzle.attempts).toEqual([])
  })

  it('can be used several times in one list, each on its own', async () => {
    await create([star])
    const second = await create([star])
    await start(1)
    await answer('star:apple pie')
    await send('POST', `${ADMIN}/next`)
    await send('POST', `${GAMES}/${second.id}/start-now`)
    expect(tv()).toMatchObject({ kind: 'puzzle', solved: false })
    expect((await view()).puzzles[0].solved).toBe(false)
    await answer('star:apple pie', kit)
    expect((await remote()).games.map((g: any) => g.status)).toEqual(['solved', 'solved'])
    expect((await view()).puzzles[0].by).toBe('Kit')
    expect(second.id).toBe(2)
  })
})
