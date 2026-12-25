import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest'
import { Hono } from 'hono'
import { setupTestDb, createTestSession } from '../test-utils/db'
import { SqliteXmasRepository } from '../repositories/sqlite/xmas.repository'
import { SqliteApiTokenRepository } from '../repositories/sqlite/apiToken.repository'
import { createXmasRouter } from './xmas'
import { createSessionMiddleware } from '../middleware/auth'
import { XMAS_SYSTEM_DEFAULTS, type XmasPhase } from '../utils/xmasSystem'
import type { AppEnv } from '../types'

const groups = (prefix: string) =>
  [0, 1, 2, 3].map((g) => ({ name: `${prefix}group${g}`, words: [0, 1, 2, 3].map((w) => `${prefix}${g}${w}`) }))

describe('advent calendar', () => {
  const { db, userRepo, sessionRepo, socialRepo } = setupTestDb()
  const repo = new SqliteXmasRepository(db)
  let app: Hono<AppEnv>
  let admin: string
  let sam: string
  let outsider: string
  let samId: number
  let grid: number
  let gatedGrid: number
  let clue: number

  const send = async (cookie: string, method: string, path: string, body?: unknown) => {
    const res = await app.request(path, {
      method,
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
    return { status: res.status, body: (await res.json()) as any }
  }
  const states = async (cookie = sam, query = '') =>
    Object.fromEntries(
      (await send(cookie, 'GET', `/calendar${query}`)).body.days.map((d: any) => [d.date.slice(5), d.state])
    )
  const items = async (date: string) => (await send(sam, 'GET', `/calendar/${date}`)).body.items
  const phase = (phase: XmasPhase) => repo.saveSystemSettings({ ...XMAS_SYSTEM_DEFAULTS, phase })
  const puzzle = (releaseDate: string, prefix: string, needsStart = false) =>
    repo.connections.savePuzzle(null, {
      releaseDate,
      needsStart,
      unlock: `${prefix}unlock`,
      retryMinutes: 0,
      groups: groups(prefix),
      brokenWord: null,
    })
  const timed = (label: string, releaseAt: string) =>
    repo.game.saveClue(null, {
      kind: 'timed',
      label,
      text: `${label}text`,
      prompt: null,
      answer: null,
      releaseAt,
      needsStart: false,
      requiresId: null,
      giftId: null,
      publicId: null,
      opensGiftId: null,
      texts: [],
    }) as number

  beforeAll(async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    // 9 AM Eastern on December 16.
    vi.setSystemTime(new Date('2026-12-16T14:00:00Z'))
    const owner = userRepo.upsert('owner@example.com', 'x')
    samId = userRepo.createUser('sam@example.com', 'x', 'Sam').id
    const other = userRepo.createUser('other@example.com', 'x', 'Other').id
    const group = socialRepo.createGroup('Branams', null, owner.id)
    db.prepare('INSERT OR IGNORE INTO group_members (group_id, user_id) VALUES (?, ?)').run(group.id, samId)
    ;[admin, sam, outsider] = [owner.id, samId, other].map((id) => `sid=${createTestSession(sessionRepo, id)}`)

    app = new Hono<AppEnv>()
    app.use('/*', createSessionMiddleware(sessionRepo))
    app.route('/', createXmasRouter(repo, sessionRepo, new SqliteApiTokenRepository(db)))

    for (const [date, word] of [['2026-12-13', 'snowy'], ['2026-12-14', 'holly'], ['2026-12-18', 'candy']]) {
      repo.words.saveWord({ date, word, unlock: `${word}unlock`, rudyLies: false })
    }
    puzzle('2026-12-14', 'aa')
    puzzle('2026-12-19', 'bb')
    // Out today, but waiting for enough presents to be found.
    puzzle('2026-12-16', 'cc', true)
    ;[grid, gatedGrid] = ['aagroup0', 'ccgroup0'].map((name) => repo.connections.listPuzzles().find((p) => p.groups[0].name === name)!.id)
    clue = timed('mitten', '2026-12-15T08:00')
    timed('sleigh', '2026-12-16T18:00')
    timed('reindeer', '2026-12-20T08:00')
    phase('live')
  })
  afterAll(() => vi.useRealTimers())

  it('lists every day to Christmas, the future ones locked', async () => {
    const { body } = await send(sam, 'GET', '/calendar')
    expect(body).toMatchObject({ today: '2026-12-16', end: '2026-12-25', daysLeft: 9 })
    expect(body.days).toHaveLength(13)
    expect(await states()).toMatchObject({
      '12-13': 'untouched',
      '12-14': 'untouched',
      '12-15': 'untouched',
      '12-16': 'empty',
      '12-17': 'future',
      '12-18': 'future',
      '12-25': 'future',
    })
    for (const day of body.days.filter((d: any) => d.date > body.today)) {
      expect(day).toEqual({ date: day.date, state: 'future' })
    }
  })

  it('lists what was released on a day, and only that', async () => {
    expect(await items('2026-12-14')).toEqual([
      { kind: 'word', status: 'new' },
      { kind: 'connections', id: grid, part: null, status: 'new' },
    ])
    expect(await items('2026-12-15')).toEqual([{ kind: 'clue', status: 'new' }])
    // The grid waiting for presents and the clue due this evening are not out.
    expect(await items('2026-12-16')).toEqual([])
  })

  it('counts a day started, then done once everything on it is solved', async () => {
    const wordId = repo.words.getWord('2026-12-14')!.id
    repo.words.addGuess(wordId, samId, 'books')
    expect((await states())['12-14']).toBe('partial')
    expect((await items('2026-12-14'))[0].status).toBe('started')
    // A lost word or grid is not finished.
    for (let i = 0; i < 5; i++) repo.words.addGuess(wordId, samId, 'books')
    for (let i = 0; i < 4; i++) repo.connections.addGuess(grid, samId, ['aa00', 'aa10', 'aa20', 'aa30'], null)
    expect((await items('2026-12-14')).map((i: any) => i.status)).toEqual(['started', 'started'])
    expect((await states())['12-14']).toBe('partial')

    // Solved on a retry, it is.
    repo.words.addRetry(wordId, samId)
    expect((await items('2026-12-14'))[0].status).toBe('started')
    repo.words.addGuess(wordId, samId, 'holly')
    expect((await items('2026-12-14'))[0].status).toBe('done')
    expect((await states())['12-14']).toBe('partial')
    repo.connections.addGuess(grid, samId, null, null)
    for (let g = 0; g < 4; g++) repo.connections.addGuess(grid, samId, [0, 1, 2, 3].map((w) => `aa${g}${w}`), g)
    expect((await states())['12-14']).toBe('done')

    repo.words.addGuess(repo.words.getWord('2026-12-13')!.id, samId, 'snowy')
    expect((await states())['12-13']).toBe('done')
  })

  it('counts a time unlock done once read', async () => {
    repo.game.markSeen(samId, [{ clueId: clue, state: 'unlocked' }])
    expect(await items('2026-12-15')).toEqual([{ kind: 'clue', status: 'done' }])
    expect((await states())['12-15']).toBe('done')
  })

  it('says nothing about words, groups, clues or future days', async () => {
    // Even a puzzle the admin opened early stays off the calendar.
    repo.words.grant(repo.words.getWord('2026-12-18')!.id, [samId], 'puzzle')
    const bodies = [await send(sam, 'GET', '/calendar')]
    for (const date of ['2026-12-13', '2026-12-14', '2026-12-15', '2026-12-16']) {
      bodies.push(await send(sam, 'GET', `/calendar/${date}`))
    }
    const text = JSON.stringify(bodies)
    for (const secret of ['snowy', 'holly', 'candy', 'books', 'aagroup', 'aa00', 'unlock"', 'mitten', 'sleigh', 'reindeer', 'text']) {
      expect(text).not.toContain(secret)
    }
    for (const date of ['2026-12-17', '2026-12-18', '2026-12-25', '2026-12-12', '2026-12-26', 'nonsense']) {
      expect(await send(sam, 'GET', `/calendar/${date}`)).toEqual({ status: 404, body: { error: 'No such day' } })
    }
  })

  it('turns the day over at 6 AM Eastern, like the Daily Word', async () => {
    vi.setSystemTime(new Date('2026-12-17T10:59:00Z'))
    expect((await states())['12-17']).toBe('future')
    // The evening clue is out by now.
    expect(await items('2026-12-16')).toEqual([{ kind: 'clue', status: 'new' }])
    vi.setSystemTime(new Date('2026-12-17T11:00:00Z'))
    expect((await states())['12-17']).toBe('empty')
    vi.setSystemTime(new Date('2026-12-16T14:00:00Z'))
  })

  it('shows the waiting grid once enough presents are found', async () => {
    repo.game.markStarted()
    expect(await items('2026-12-16')).toEqual([{ kind: 'connections', id: gatedGrid, part: null, status: 'new' }])
  })

  it('answers the admin viewing as a player with that player, recording nothing', async () => {
    expect((await states(admin, `?viewAs=${samId}`))['12-14']).toBe('done')
    expect((await send(admin, 'GET', `/calendar/2026-12-15?viewAs=${samId}`)).body.items).toHaveLength(1)
    expect((await send(admin, 'GET', '/calendar')).status).toBe(403)
    expect((await send(outsider, 'GET', '/calendar')).status).toBe(403)
    expect((await send(outsider, 'GET', '/calendar/2026-12-14')).status).toBe(403)
  })

  it('is closed before launch, and open in present opening', async () => {
    for (const [name, status] of [['prelaunch', 403], ['opening', 200]] as const) {
      phase(name)
      expect((await send(sam, 'GET', '/calendar')).status).toBe(status)
      expect((await send(sam, 'GET', '/calendar/2026-12-14')).status).toBe(status)
      expect((await send(admin, 'GET', `/calendar?viewAs=${samId}`)).status).toBe(status)
    }
    phase('live')
  })

  it('lets only the admin set the first day', async () => {
    expect((await send(admin, 'GET', '/admin/calendar')).body).toEqual({ start: '2026-12-13' })
    expect((await send(sam, 'GET', '/admin/calendar')).status).toBe(403)
    expect((await send(sam, 'PUT', '/admin/calendar', { start: '2026-12-01' })).status).toBe(403)
    for (const start of ['2026-12-26', '2026-10-31', '2026-11-31', 'soon']) {
      expect((await send(admin, 'PUT', '/admin/calendar', { start })).status).toBe(422)
    }
    expect((await send(admin, 'PUT', '/admin/calendar', { start: '2026-12-15' })).body).toEqual({ start: '2026-12-15' })
    expect(Object.keys(await states())[0]).toBe('12-15')
    expect((await send(sam, 'GET', '/calendar/2026-12-14')).status).toBe(404)
  })
})
