import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest'
import { Hono } from 'hono'
import { setupTestDb, createTestSession } from '../test-utils/db'
import { SqliteXmasRepository } from '../repositories/sqlite/xmas.repository'
import { SqliteApiTokenRepository } from '../repositories/sqlite/apiToken.repository'
import { createXmasRouter } from './xmas'
import { createSessionMiddleware } from '../middleware/auth'
import { XMAS_SYSTEM_DEFAULTS } from '../utils/xmasSystem'
import type { AppEnv } from '../types'

const GROUPS = ['a', 'b', 'c', 'd'].map((g) => ({ name: `Name ${g}`, words: [1, 2, 3, 4].map((n) => `${g}word${n}`) }))

describe('clue list', () => {
  const { db, userRepo, sessionRepo, socialRepo } = setupTestDb()
  const repo = () => new SqliteXmasRepository(db)
  let app: Hono<AppEnv>
  let admin: string
  let sam: string
  let kim: string
  let samId: number
  let kimId: number
  let gift: { publicId: string; boxId: string }
  let placeTag: string
  const ids: Record<string, number> = {}

  const send = async (cookie: string, method: string, path: string, body?: unknown) => {
    const res = await app.request(path, {
      method,
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
    return { status: res.status, body: (await res.json()) as any }
  }
  const ok = async (cookie: string, method: string, path: string, body?: unknown) => {
    const res = await send(cookie, method, path, body)
    expect(res.status, `${method} ${path}: ${JSON.stringify(res.body)}`).toBeLessThan(300)
    return res.body
  }
  const cookie = (userId: number) => `sid=${createTestSession(sessionRepo, userId)}`
  const received = async (who: string) => (await ok(who, 'GET', '/game')).received as any[]
  const labels = async (who: string) => (await received(who)).map((c) => c.label)
  const entry = async (who: string, label: string) => (await received(who)).find((c) => c.label === label)
  const at = (time: string) => vi.setSystemTime(new Date(time))
  const addClue = async (body: { label: string } & Record<string, unknown>) => {
    const res = await ok(admin, 'POST', '/admin/game/clues', body)
    ids[body.label] = res.clues.at(-1).id
  }

  beforeAll(async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    at('2026-12-15T12:00:00Z')
    const owner = userRepo.upsert('owner@example.com', 'x')
    samId = userRepo.createUser('sam@example.com', 'x', 'Sam').id
    kimId = userRepo.createUser('kim@example.com', 'x', 'Kim').id
    const group = socialRepo.createGroup('Branams', null, owner.id)
    for (const id of [samId, kimId]) {
      db.prepare('INSERT OR IGNORE INTO group_members (group_id, user_id) VALUES (?, ?)').run(group.id, id)
    }
    ;[admin, sam, kim] = [owner.id, samId, kimId].map(cookie)

    app = new Hono<AppEnv>()
    app.use('/*', createSessionMiddleware(sessionRepo))
    app.route('/', createXmasRouter(repo(), sessionRepo, new SqliteApiTokenRepository(db)))
    repo().saveSystemSettings({ ...XMAS_SYSTEM_DEFAULTS, phase: 'live' })

    const tag = repo().createTags(1)[0]
    const made = repo().createGift(tag, 'Kim', 'SECRET robot', 'gold stars', { status: 'under_tree' })
    if (!made.ok) throw new Error('no gift')
    gift = { publicId: tag, boxId: made.gift.boxId }
    placeTag = repo().createTags(1)[0]

    await ok(admin, 'PUT', '/admin/words/2026-12-13', { word: 'holly', unlock: 'Under the stairs' })
    await ok(admin, 'PUT', '/admin/words/2026-12-14', { word: 'ivy' })
    await ok(admin, 'POST', '/admin/connections', { releaseDate: '2026-12-12', unlock: 'Look up', groups: GROUPS })
    await addClue({ kind: 'gift', label: 'gift', boxId: gift.boxId, text: 'Gift text' })
    await addClue({ kind: 'place', label: 'place', tagId: placeTag, text: 'Place text' })
    await addClue({ kind: 'step', label: 'step', prompt: 'Which tree?', answer: 'Spruce', text: 'Step text' })
    await addClue({ kind: 'timed', label: 'timed', releaseAt: '2026-12-15T06:00', text: 'Timed text' })
  })

  afterAll(() => {
    vi.useRealTimers()
  })

  it('lists every source a player has received, newest first', async () => {
    expect(await labels(sam)).toEqual(['From ELF, Dec 15'])
    await ok(sam, 'POST', '/words/2026-12-13/guesses', { guess: 'holly' })
    await ok(sam, 'POST', '/words/2026-12-14/guesses', { guess: 'ivy' })
    for (const g of GROUPS) await ok(sam, 'POST', '/connections/1/guesses', { words: g.words })
    await ok(sam, 'POST', '/scans', { publicId: gift.publicId })
    await ok(sam, 'POST', '/scans', { publicId: placeTag })
    await ok(sam, 'POST', `/game/clues/${ids.step}/answer`, { answer: 'spruce' })

    expect((await labels(sam)).sort()).toEqual([
      'From Connections, Dec 12',
      'From ELF, Dec 15',
      'From a hidden clue',
      'From an answer you typed',
      'From gift 1',
      'From the password, Dec 13',
      'From the password, Dec 14',
    ])
    const times = (await received(sam)).map((c) => c.receivedAt)
    expect(times).toEqual([...times].sort().reverse())
    expect(await entry(sam, 'From the password, Dec 13')).toMatchObject({
      answer: 'HOLLY',
      text: 'Under the stairs',
      link: '/words/2026-12-13',
      receivedAt: expect.stringMatching(/^\d{4}-\d\d-\d\dT.*Z$/),
      used: false,
    })
    // A solve with no unlock is a clue by its answer alone.
    expect(await entry(sam, 'From the password, Dec 14')).toMatchObject({ answer: 'IVY', text: null, isNew: false })
    const grid = await entry(sam, 'From Connections, Dec 12')
    expect(grid.answer).toContain('Name a: aword1, aword2, aword3, aword4')
    expect(grid.text).toBe('Look up')
    expect(await entry(sam, 'From gift 1')).toMatchObject({ text: 'Gift text', answer: null, link: '/found/1' })
    expect(await entry(sam, 'From an answer you typed')).toMatchObject({ prompt: 'Which tree?', answer: 'Spruce', text: 'Step text' })
    expect(await entry(sam, 'From ELF, Dec 15')).toMatchObject({ text: 'Timed text', receivedAt: '2026-12-15T11:00:00.000Z' })
    // No gift details.
    expect(JSON.stringify(await received(sam))).not.toContain('SECRET')
  })

  it('gives only the unlock text for a clue not solved by the player', async () => {
    await ok(admin, 'POST', '/admin/words/2026-12-13/unlock', { userId: kimId, what: 'clue' })
    await ok(admin, 'POST', '/admin/connections/1/unlock', { userId: kimId, what: 'clue' })
    await ok(admin, 'POST', `/admin/game/clues/${ids.step}/unlock`, { userId: kimId })
    expect(await entry(kim, 'From the password, Dec 13')).toMatchObject({ answer: null, text: 'Under the stairs', isNew: true })
    expect(await entry(kim, 'From Connections, Dec 12')).toMatchObject({ answer: null, text: 'Look up' })
    expect(await entry(kim, 'From a puzzle step')).toMatchObject({ prompt: null, answer: null, text: 'Step text' })
    // Nothing to show for a puzzle with no unlock.
    expect(await entry(kim, 'From the password, Dec 14')).toBeUndefined()
    const sent = JSON.stringify(await received(kim))
    for (const secret of ['HOLLY', 'aword1', 'Spruce']) expect(sent).not.toContain(secret)
  })

  it('shares a solve after the share date without the answer', async () => {
    expect(await entry(kim, 'From a gift')).toBeUndefined()
    at('2026-12-24T12:00:00Z')
    expect(await entry(kim, 'From a gift')).toMatchObject({ text: 'Gift text', answer: null, link: null })
    expect(await entry(kim, 'From the password, Dec 13')).toMatchObject({ answer: null })
    at('2026-12-15T13:00:00Z')
  })

  it('marks a clue used for the whole family, clearing NEW, and undoes it', async () => {
    const newFlags = async () => ({
      list: (await entry(kim, 'From the password, Dec 13')).isNew,
      words: (await ok(kim, 'GET', '/words')).puzzles.find((p: any) => p.date === '2026-12-13').newClue,
      grids: (await ok(kim, 'GET', '/connections')).puzzles[0].newClue,
      hunt: (await ok(kim, 'GET', '/game')).clues.find((c: any) => c.id === ids.timed).isNew,
    })
    const all = { list: true, words: true, grids: true, hunt: true }
    const none = { list: false, words: false, grids: false, hunt: false }
    expect(await newFlags()).toEqual(all)

    const mark = async (used: boolean) => {
      await ok(admin, 'PUT', '/admin/words/2026-12-13/used', { used })
      await ok(admin, 'PUT', '/admin/connections/1/used', { used })
      await ok(admin, 'PUT', `/admin/game/clues/${ids.timed}/used`, { used })
    }
    await mark(true)
    expect(await newFlags()).toEqual(none)
    for (const who of [sam, kim]) {
      expect((await received(who)).filter((c) => c.used).map((c) => c.label).sort()).toEqual([
        'From Connections, Dec 12',
        'From ELF, Dec 15',
        'From the password, Dec 13',
      ])
    }
    // Used clues keep their full text, and their answer for who solved them.
    expect(await entry(sam, 'From the password, Dec 13')).toMatchObject({ answer: 'HOLLY', text: 'Under the stairs' })
    expect((await ok(admin, 'GET', '/admin/words')).words[0].used).toBe(true)
    // Editing the puzzle keeps the mark.
    await ok(admin, 'PUT', '/admin/words/2026-12-13', { word: 'holly', unlock: 'Under the stairs' })
    expect((await entry(sam, 'From the password, Dec 13')).used).toBe(true)

    await mark(false)
    expect((await received(sam)).some((c) => c.used)).toBe(false)
    expect(await newFlags()).toEqual(all)
  })

  it('clears NEW once the list has been read', async () => {
    await ok(kim, 'POST', '/game/seen')
    expect((await received(kim)).some((c) => c.isNew)).toBe(false)
    expect((await ok(kim, 'GET', '/words')).puzzles.some((p: any) => p.newClue)).toBe(false)
  })

  it('keeps the used routes to the admin and known clues', async () => {
    expect((await send(sam, 'PUT', '/admin/words/2026-12-13/used', { used: true })).status).toBe(403)
    expect((await send(admin, 'PUT', '/admin/words/2026-01-01/used', { used: true })).status).toBe(404)
    expect((await send(admin, 'PUT', '/admin/connections/99/used', { used: true })).status).toBe(404)
    expect((await send(admin, 'PUT', '/admin/game/clues/99/used', { used: true })).status).toBe(404)
  })
})
