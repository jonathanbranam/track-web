import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest'
import { Hono } from 'hono'
import { setupTestDb, createTestSession } from '../test-utils/db'
import { SqliteXmasRepository } from '../repositories/sqlite/xmas.repository'
import { SqliteApiTokenRepository } from '../repositories/sqlite/apiToken.repository'
import { createXmasRouter } from './xmas'
import { terminalBoard } from './xmasTerminal'
import { createXmasGame } from './xmasGame'
import { createAuthMiddleware } from '../middleware/auth'
import { XMAS_SYSTEM_DEFAULTS } from '../utils/xmasSystem'
import { tooClose } from '../utils/xmasIds'
import { TOO_EARLY } from '../utils/xmasTags'
import { hashSessionToken, mintSessionToken } from '../utils/session'
import type { AppEnv } from '../types'

// 2026-12-19 6:00 AM Eastern is 11:00 UTC.
const LAUNCH = '2026-12-19T06:00'
const BEFORE = '2026-12-19T10:59:59Z'
const AT = '2026-12-19T11:00:00Z'
const AFTER = '2026-12-19T15:00:00Z'

describe('clue tags and tag puzzles', () => {
  const { db, userRepo, sessionRepo, socialRepo } = setupTestDb()
  const repo = () => new SqliteXmasRepository(db)
  let app: Hono<AppEnv>
  let admin: Record<string, string>
  let token: Record<string, string>
  let sam: Record<string, string>
  let kim: Record<string, string>
  let samId: number
  let puzzleId: number
  const ids: string[] = []
  let right: string
  let wrong: string
  let spare: string

  const send = async (who: Record<string, string>, method: string, path: string, body?: unknown) => {
    const res = await app.request(path, {
      method,
      headers: { 'Content-Type': 'application/json', ...who },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
    return { status: res.status, body: (await res.json()) as any }
  }
  const ok = async (who: Record<string, string>, method: string, path: string, body?: unknown) => {
    const res = await send(who, method, path, body)
    expect(res.status, `${method} ${path}: ${JSON.stringify(res.body)}`).toBeLessThan(300)
    return res.body
  }
  const open = (who: Record<string, string>, id: string, query = '') => send(who, 'POST', `/clue-tags/${id}${query}`)
  const at = (time: string) => vi.setSystemTime(new Date(time))
  const settings = (changes: object) => repo().saveSystemSettings({ ...XMAS_SYSTEM_DEFAULTS, phase: 'live', ...changes })
  const received = async (who: Record<string, string>) => (await ok(who, 'GET', '/game')).received as any[]
  const board = () => terminalBoard(repo(), createXmasGame(repo())).games!
  const puzzleBody = () => ({
    name: 'SECRET five stars',
    launchAt: LAUNCH,
    tags: [
      { publicId: right, label: 'SECRETLABEL swirl', correct: true, message: 'Well done, friend.' },
      { publicId: wrong, label: 'SECRETLABEL plain', correct: false, message: 'Ha ha ha.' },
    ],
  })

  beforeAll(async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    at(BEFORE)
    const owner = userRepo.upsert('owner@example.com', 'x')
    samId = userRepo.createUser('sam@example.com', 'x', 'Sam').id
    const kimId = userRepo.createUser('kim@example.com', 'x', 'Kim').id
    const group = socialRepo.createGroup('Branams', null, owner.id)
    for (const id of [samId, kimId]) {
      db.prepare('INSERT OR IGNORE INTO group_members (group_id, user_id) VALUES (?, ?)').run(group.id, id)
    }
    ;[admin, sam, kim] = [owner.id, samId, kimId].map((id) => ({ Cookie: `sid=${createTestSession(sessionRepo, id)}` }))
    const tokenRepo = new SqliteApiTokenRepository(db)
    const raw = mintSessionToken()
    tokenRepo.create({ userId: owner.id, tokenHash: hashSessionToken(raw), label: 'xmas', expiresAt: '2027-01-01T00:00:00.000Z' })
    token = { Authorization: `Bearer ${raw}` }

    app = new Hono<AppEnv>()
    app.use('/*', createAuthMiddleware(tokenRepo, sessionRepo))
    app.route('/', createXmasRouter(repo(), sessionRepo, tokenRepo))
    settings({})

    // The whole setup, with an API token.
    for (let i = 0; i < 3; i++) ids.push((await ok(token, 'POST', '/admin/clue-tags')).publicId)
    ;[right, wrong, spare] = ids
    puzzleId = (await ok(token, 'POST', '/admin/tag-puzzles', puzzleBody())).id
    await ok(token, 'PUT', `/admin/tag-puzzles/${puzzleId}`, puzzleBody())
    await ok(token, 'POST', `/admin/clue-tags/${right}/written`)
  })
  afterAll(() => vi.useRealTimers())

  it('keeps IDs distinct across gift tags, boxes and clue tags', async () => {
    const gifts = repo().createTags(20)
    for (const tag of gifts.slice(0, 5)) repo().createGift(tag, 'Kim', null)
    for (let i = 0; i < 20; i++) repo().createClueTag()
    const all = db
      .prepare('SELECT public_id FROM xmas_tags UNION ALL SELECT box_id FROM xmas_gifts UNION ALL SELECT public_id FROM xmas_clue_tags')
      .pluck()
      .all() as string[]
    for (const [i, a] of all.entries()) for (const b of all.slice(i + 1)) expect(tooClose(a, b), `${a} ${b}`).toBe(false)

    // One kind never answers as the other.
    expect((await open(sam, gifts[0])).status).toBe(404)
    expect((await send(sam, 'POST', '/scans', { publicId: spare })).status).toBe(404)
    expect((await send(admin, 'GET', `/admin/tags/${spare}`)).status).toBe(404)
    expect((await send(admin, 'POST', '/admin/gifts', { publicId: spare })).status).toBe(404)
    expect((await open(sam, 'zzzz')).status).toBe(404)
  })

  it('says only too early before the launch time, when the games are off, and for a tag in no puzzle', async () => {
    const early = { result: 'early', message: TOO_EARLY }
    at(BEFORE)
    for (const id of [right, wrong, spare]) expect((await open(sam, id)).body).toEqual(early)
    at(AFTER)
    expect((await open(sam, spare)).body).toEqual(early)
    settings({ phase: 'prelaunch' })
    expect((await open(sam, right)).body).toEqual(early)
    settings({})
    expect(await received(sam)).toEqual([])
    expect(board().clues.found).toBe(0)

    await ok(token, 'PUT', `/admin/tag-puzzles/${puzzleId}`, { ...puzzleBody(), tooEarly: 'Patience.' })
    at(BEFORE)
    expect((await open(sam, wrong)).body).toEqual({ result: 'early', message: 'Patience.' })
    await ok(token, 'PUT', `/admin/tag-puzzles/${puzzleId}`, puzzleBody())
  })

  it('answers wrong and right from the launch time, telling nothing about other tags', async () => {
    at(AT)
    const no = await open(sam, wrong)
    expect(no.body).toEqual({ result: 'wrong', speaker: 'RUDY', message: 'Ha ha ha.' })
    await open(sam, wrong)
    expect(await received(sam)).toEqual([])
    expect(board().clues).toMatchObject({ found: 0, latest: null, shared: [] })

    // View As and the admin record nothing.
    expect((await open(admin, right, `?viewAs=${samId}`)).body.result).toBe('right')
    expect((await open(admin, right)).body.result).toBe('right')
    expect(await received(sam)).toEqual([])

    const yes = await open(sam, right.toUpperCase())
    expect(yes.body).toEqual({ result: 'right', speaker: 'ELF', message: 'Well done, friend.' })
    for (const body of [no.body, yes.body]) {
      const text = JSON.stringify(body)
      for (const secret of ['SECRET', right, wrong, spare]) expect(text).not.toContain(secret)
    }
  })

  it('lists a right one only for the player who opened it, and never a wrong one', async () => {
    at(AFTER)
    const mine = await received(sam)
    expect(mine).toMatchObject([{ source: 'tag', label: 'Hidden clue', text: 'Well done, friend.', isNew: true, link: null }])
    expect(await received(kim)).toEqual([])
    for (const who of [sam, kim]) {
      const all = JSON.stringify(await ok(who, 'GET', '/game'))
      for (const secret of ['SECRET', 'Ha ha ha', right, wrong]) expect(all).not.toContain(secret)
    }
    await ok(sam, 'POST', '/game/seen')
    expect((await received(sam))[0].isNew).toBe(false)
    // The TV counts it and names nobody; the others do not have it, so no text.
    expect(board().clues).toEqual({ found: 1, latest: { name: null }, shared: [] })
  })

  it('shares a right one from the share date, and still never a wrong one', async () => {
    at('2026-12-23T12:00:00Z')
    expect((await received(kim)).map((c) => c.text)).toEqual(['Well done, friend.'])
    expect(JSON.stringify(await ok(kim, 'GET', '/game'))).not.toContain('Ha ha ha')
    expect(board().clues).toMatchObject({ found: 1, latest: { name: null } })
  })

  it('logs who opened each tag and when, for the admin only', async () => {
    const [puzzle] = (await ok(token, 'GET', '/admin/tag-puzzles')).puzzles
    const [swirl, plain] = puzzle.tags
    expect(swirl.opens.map((o: any) => [o.userName, o.outcome])).toEqual([['Sam', 'early'], ['Sam', 'early'], ['Sam', 'right']])
    expect(plain.opens.map((o: any) => o.outcome)).toEqual(['early', 'early', 'wrong', 'wrong'])
    expect(swirl.url).toBe(`https://xmas.branam.us/c/${right}`)
    for (const path of ['/admin/tag-puzzles', '/admin/clue-tags']) expect((await send(sam, 'GET', path)).status).toBe(403)
  })

  it('serves unwritten clue tags in order, and refuses a tag used elsewhere', async () => {
    expect((await ok(token, 'POST', '/admin/clue-tags/next-unwritten')).publicId).toBe(wrong)
    const second = { ...puzzleBody(), name: 'Other', tags: [puzzleBody().tags[0]] }
    expect((await send(token, 'POST', '/admin/tag-puzzles', second)).status).toBe(409)
    expect((await send(token, 'POST', '/admin/tag-puzzles', { ...second, tags: [{ publicId: 'zzzz', correct: true }] })).status).toBe(422)
  })

  it('takes a clue away when its tag is made wrong, and drops a removed tag\'s log', async () => {
    const [swirl, plain] = puzzleBody().tags
    await ok(token, 'PUT', `/admin/tag-puzzles/${puzzleId}`, { ...puzzleBody(), tags: [{ ...swirl, correct: false }, plain] })
    expect(await received(sam)).toEqual([])
    await ok(token, 'DELETE', `/admin/tag-puzzles/${puzzleId}`)
    expect(repo().tags.listOpens().filter((o) => o.publicId === right)).toEqual([])
    expect(repo().tags.getTag(right)).not.toBeNull()
  })
})
