import { describe, it, expect, beforeAll, beforeEach, afterAll, afterEach, vi } from 'vitest'
import { Hono } from 'hono'
import { createHash } from 'crypto'
import { setupTestDb, createTestSession } from '../test-utils/db'
import { SqliteXmasRepository } from '../repositories/sqlite/xmas.repository'
import { SqliteApiTokenRepository } from '../repositories/sqlite/apiToken.repository'
import { createXmasRouter } from './xmas'
import { createAuthMiddleware } from '../middleware/auth'
import type { AppEnv } from '../types'

const HISTORY = [
  'xmas_word_guesses',
  'xmas_word_seen',
  'xmas_conn_guesses',
  'xmas_conn_seen',
  'xmas_snowflake_finds',
  'xmas_snowflake_seen',
  'xmas_clue_finds',
  'xmas_clue_attempts',
  'xmas_tag_opens',
  'xmas_mystery_solves',
]
const TODAY = '2026-12-15'
const LATER = '2026-12-24'

describe('xmas development mark solved', () => {
  const { db, userRepo, sessionRepo, socialRepo } = setupTestDb()
  const repo = new SqliteXmasRepository(db)
  let app: Hono<AppEnv>
  let samId: number
  let kimId: number
  let sam: string
  let kim: string
  let admin: string
  let grid: number
  let futureGrid: number
  let step: number
  let starPuzzle: number
  let star: string
  let mystery: number

  const request = (method: string, path: string, headers: Record<string, string>, body?: unknown) =>
    app.request(`/api/xmas${path}`, {
      method,
      headers: { 'Content-Type': 'application/json', ...headers },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  const send = async (cookie: string, method: string, path: string, body?: unknown) => {
    const res = await request(method, path, { Cookie: cookie }, body)
    expect(res.status, `${method} ${path}`).toBeLessThan(300)
    return (await res.json()) as any
  }
  const solve = (item: unknown, who = samId, token = 'tok-admin') =>
    request('POST', '/admin/dev/solve', { Authorization: `Bearer ${token}` }, { who, item })
  const solved = async (item: unknown, who = samId) => {
    const res = await solve(item, who)
    expect(res.status, JSON.stringify(item)).toBe(200)
    return ((await res.json()) as { changed: boolean }).changed
  }
  const snapshot = () => Object.fromEntries(HISTORY.map((t) => [t, db.prepare(`SELECT * FROM ${t}`).all()]))
  const labels = async (who: string) => (await send(who, 'GET', '/game')).received.map((c: any) => c.label).sort()
  const starOpens = async () => (await send(sam, 'POST', `/clue-tags/${star}`)).result

  beforeAll(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(`${TODAY}T17:00:00Z`))
    const owner = userRepo.upsert('owner@example.com', 'x')
    samId = userRepo.createUser('sam@example.com', 'x', 'Sam').id
    kimId = userRepo.createUser('kim@example.com', 'x', 'Kim').id
    const group = socialRepo.createGroup('Branams', null, owner.id)
    for (const id of [samId, kimId]) {
      db.prepare('INSERT OR IGNORE INTO group_members (group_id, user_id) VALUES (?, ?)').run(group.id, id)
    }
    ;[admin, sam, kim] = [owner.id, samId, kimId].map((id) => `sid=${createTestSession(sessionRepo, id)}`)
    const tokenRepo = new SqliteApiTokenRepository(db)
    const expiresAt = new Date(Date.now() + 30 * 86_400_000).toISOString()
    for (const [userId, raw] of [[owner.id, 'tok-admin'], [samId, 'tok-sam']] as const) {
      tokenRepo.create({ userId, tokenHash: createHash('sha256').update(raw).digest('hex'), label: raw, expiresAt })
    }
    app = new Hono<AppEnv>()
    app.use('/api/xmas/*', createAuthMiddleware(tokenRepo, sessionRepo))
    app.route('/api/xmas', createXmasRouter(repo, sessionRepo, tokenRepo))
    repo.saveSystemSettings({ ...repo.getSystemSettings(), phase: 'live' })

    for (const date of [TODAY, LATER]) {
      repo.words.saveWord({ date, word: 'snowy', unlock: 'word clue', rudyLies: false })
      repo.connections.savePuzzle(null, {
        releaseDate: date,
        needsStart: false,
        unlock: 'grid clue',
        retryMinutes: 60,
        groups: ['a', 'b', 'c', 'd'].map((g) => ({ name: g, words: [1, 2, 3, 4].map((n) => `${g}${n}`) })),
        brokenWord: 'a1',
      })
      repo.snowflakes.savePuzzle({
        date,
        letters: 'sleight',
        centre: 'l',
        words: ['sleigh', 'light'],
        clues: ['sleigh'],
        goal: null,
        accepted: ['light', 'sell'],
        unlock: 'snow clue',
      })
    }
    ;[grid, futureGrid] = repo.connections.listPuzzles().map((p) => p.id)
    repo.snowflakes.savePuzzle({
      date: '2026-12-14',
      letters: 'sleight',
      centre: 'l',
      words: [],
      clues: [],
      goal: 12,
      accepted: ['sell', 'tile', 'sleight', 'light'],
      unlock: null,
    })
    step = repo.game.saveClue(null, {
      kind: 'step',
      label: 'riddle',
      text: 'step clue',
      prompt: 'what?',
      answer: 'star',
      releaseAt: null,
      needsStart: false,
      requiresId: null,
      giftId: null,
      publicId: null,
      opensGiftId: null,
      texts: [],
    }) as number
    star = repo.createClueTag()
    starPuzzle = repo.tags.savePuzzle(null, {
      name: 'the star',
      launchAt: '2026-12-01T00:00',
      tooEarly: null,
      opensAfter: { type: 'connections', id: grid },
      opensAfterLost: false,
      ordered: false,
      tags: [{ publicId: star, label: 'star', name: '', from: '', correct: true, message: 'star clue', used: false }],
    })
    mystery = repo.mysteries.save(null, {
      name: 'find the star',
      note: '',
      solution: { type: 'tag', id: starPuzzle },
      clues: [],
      opening: { always: false, at: null, after: null },
    })
  })

  beforeEach(() => {
    vi.stubEnv('NODE_ENV', 'development')
    vi.setSystemTime(new Date(`${TODAY}T17:00:00Z`))
    for (const table of HISTORY) db.prepare(`DELETE FROM ${table}`).run()
  })
  afterEach(() => vi.unstubAllEnvs())
  afterAll(() => vi.useRealTimers())

  // ── Each game, from not started, partly played and failed ──

  const wordGuess = (guess: string) => send(sam, 'POST', `/words/${TODAY}/guesses`, { guess })
  it.each([
    ['not started', 0],
    ['partly played', 2],
    ['failed', 6],
  ])('solves a password: %s', async (_, wrong) => {
    repo.words.setCustomWords(['sleet'])
    for (let i = 0; i < wrong; i++) await wordGuess('sleet')
    expect(await solved({ word: TODAY })).toBe(true)
    const { puzzle } = await send(sam, 'GET', `/words/${TODAY}`)
    expect(puzzle).toMatchObject({ solved: true, clue: 'word clue', solvedBy: ['Sam'] })
    expect(await labels(sam)).toEqual(['From the password, Dec 15'])
    const [clue] = (await send(sam, 'GET', '/game')).received
    expect(clue).toMatchObject({ answer: 'SNOWY', isNew: false })
    expect((await send(sam, 'GET', '/boards')).words.players[0]).toMatchObject({ name: 'Sam', solved: 1 })
  })

  const gridGuess = (words: string[]) => send(sam, 'POST', `/connections/${grid}/guesses`, { words })
  it.each([
    ['not started', 0, 0],
    ['partly played', 1, 2],
    ['failed', 1, 4],
  ])('solves a Connections grid: %s', async (_, right, wrong) => {
    if (right) await gridGuess(['b1', 'b2', 'b3', 'b4'])
    for (const n of [1, 2, 3, 4].slice(0, wrong)) await gridGuess(['c1', 'c2', 'c3', `d${n}`])
    expect(await solved({ grid })).toBe(true)
    const { puzzle } = await send(sam, 'GET', `/connections/${grid}`)
    expect(puzzle).toMatchObject({ solved: true, failed: false, clue: 'grid clue', solvedBy: ['Sam'] })
    expect(puzzle.found).toHaveLength(4)
    expect((await send(sam, 'GET', '/boards')).connections.players[0]).toMatchObject({ name: 'Sam', solved: 1 })
  })

  it.each([
    ['not started', []],
    ['partly played', ['light', 'sell']],
  ])('solves a Snowflake with bonus words: %s', async (_, words) => {
    for (const word of words) await send(sam, 'POST', `/snowflakes/${TODAY}/guesses`, { word })
    expect(await solved({ snowflake: TODAY })).toBe(true)
    const { puzzle } = await send(sam, 'GET', `/snowflakes/${TODAY}`)
    expect(puzzle).toMatchObject({ solved: true, unlock: 'snow clue' })
    expect(puzzle.bonusWords.sort()).toEqual(['light', 'sleigh'])
    expect((await send(sam, 'GET', '/boards')).snowflakes.players[0]).toMatchObject({ name: 'Sam', solved: 1 })
  })

  it.each([
    ['not started', []],
    ['partly played', ['sell']],
  ])('solves a Snowflake with a points goal: %s', async (_, words) => {
    for (const word of words) await send(sam, 'POST', '/snowflakes/2026-12-14/guesses', { word })
    expect(await solved({ snowflake: '2026-12-14' })).toBe(true)
    const { puzzle } = await send(sam, 'GET', '/snowflakes/2026-12-14')
    expect(puzzle.solved).toBe(true)
  })

  it('refuses a Snowflake whose words cannot reach its goal', async () => {
    const puzzle = repo.snowflakes.getPuzzle('2026-12-14')!
    repo.snowflakes.savePuzzle({ ...puzzle, goal: 999 })
    const before = snapshot()
    expect((await solve({ snowflake: '2026-12-14' })).status).toBe(422)
    expect(snapshot()).toEqual(before)
    repo.snowflakes.savePuzzle(puzzle)
  })

  it('marks the calendar day done', async () => {
    for (const item of [{ word: TODAY }, { grid }, { snowflake: TODAY }]) await solved(item)
    const { items } = await send(sam, 'GET', `/calendar/${TODAY}`)
    expect(items.map((i: any) => i.status)).toEqual(['done', 'done', 'done'])
  })

  it('solves a hunt step', async () => {
    expect(await solved({ step })).toBe(true)
    expect(await labels(sam)).toEqual(['From an answer you typed'])
    expect(await labels(kim)).toEqual([])
    expect(await solved({ step })).toBe(false)
  })

  // ── What follows from a solve ──

  it('opens the star tag puzzle once its grid is marked, and solves the story puzzle with its tag', async () => {
    expect(await starOpens()).toBe('early')
    await solved({ grid })
    expect(await starOpens()).toBe('right')
    db.prepare('DELETE FROM xmas_tag_opens').run()
    db.prepare('DELETE FROM xmas_mystery_solves').run()
    expect(await solved({ tag: starPuzzle })).toBe(true)
    expect(await labels(sam)).toContain('From a hidden clue')
    expect((await send(sam, 'GET', `/solved/${mystery}`)).name).toBe('find the star')
  })

  it('changes nothing when already solved', async () => {
    const items = [{ word: TODAY }, { grid }, { snowflake: TODAY }, { tag: starPuzzle }, { step }]
    for (const item of items) expect(await solved(item)).toBe(true)
    const before = snapshot()
    for (const item of items) expect(await solved(item)).toBe(false)
    expect(snapshot()).toEqual(before)
  })

  it('is undone by the development reset', async () => {
    const before = snapshot()
    for (const item of [{ word: TODAY }, { grid }, { snowflake: TODAY }, { tag: starPuzzle }, { step }]) await solved(item)
    await send(admin, 'POST', '/admin/dev/reset', { who: samId, what: 'all' })
    expect(snapshot()).toEqual(before)
    expect(await starOpens()).toBe('early')
  })

  // ── A game not out yet ──

  const future = () => [{ word: LATER }, { grid: futureGrid }, { snowflake: LATER }]

  // On and after the share date, one solve is otherwise the whole family's.
  it.each([TODAY, '2026-12-23'])('shows nothing of a future game before its date (today %s)', async (today) => {
    vi.setSystemTime(new Date(`${today}T17:00:00Z`))
    const pages = async (who: string) => ({
      clues: await labels(who),
      words: await send(who, 'GET', '/words'),
      connections: await send(who, 'GET', '/connections'),
      snowflakes: await send(who, 'GET', '/snowflakes'),
      boards: await send(who, 'GET', '/boards'),
      calendar: await send(who, 'GET', '/calendar'),
    })
    const before = [await pages(sam), await pages(kim)]
    for (const item of future()) expect(await solved(item)).toBe(true)
    expect([await pages(sam), await pages(kim)]).toEqual(before)
    for (const path of [`/words/${LATER}`, `/connections/${futureGrid}`, `/snowflakes/${LATER}`]) {
      expect((await request('GET', path, { Cookie: sam })).status, path).toBe(404)
    }
  })

  it('shows a future game as solved once its date comes', async () => {
    for (const item of future()) await solved(item)
    vi.setSystemTime(new Date(`${LATER}T17:00:00Z`))
    expect(await labels(sam)).toEqual(
      expect.arrayContaining(['From Connections, Dec 24', 'From the password, Dec 24', 'From Snowflake, Dec 24'])
    )
  })

  // ── Refusals ──

  it.each([
    [404, { who: 999, item: { word: TODAY } }],
    [404, { who: 1, item: { word: TODAY } }],
    [404, { item: { word: '2026-12-01' } }],
    [404, { item: { grid: 999 } }],
    [404, { item: { snowflake: '2026-12-01' } }],
    [404, { item: { tag: 999 } }],
    [404, { item: { step: 999 } }],
    [422, { item: { gift: 'ab' } }],
    [422, { item: { word: TODAY, grid: 1 } }],
    [422, {}],
  ])('refuses with %i and records nothing: %j', async (status, body) => {
    const before = snapshot()
    const res = await request('POST', '/admin/dev/solve', { Authorization: 'Bearer tok-admin' }, { who: samId, ...body })
    expect(res.status).toBe(status)
    expect(snapshot()).toEqual(before)
  })

  it.each([undefined, 'production', 'test'])('is not there when NODE_ENV is %s', async (value) => {
    vi.stubEnv('NODE_ENV', value as string)
    const before = snapshot()
    expect((await solve({ word: TODAY })).status).toBe(404)
    expect((await request('POST', '/admin/dev/solve', { Cookie: admin }, {})).status).toBe(404)
    expect(snapshot()).toEqual(before)
  })

  it('takes the admin session, and refuses anyone else', async () => {
    const body = { who: samId, item: { word: TODAY } }
    expect((await request('POST', '/admin/dev/solve', { Cookie: sam }, body)).status).toBe(403)
    expect((await solve({ word: TODAY }, samId, 'tok-sam')).status).toBe(403)
    expect((await request('POST', '/admin/dev/solve', { Cookie: admin }, body)).status).toBe(200)
  })
})
