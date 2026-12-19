import { describe, it, expect, beforeAll } from 'vitest'
import { Hono } from 'hono'
import { setupTestDb, createTestSession } from '../test-utils/db'
import { SqliteXmasRepository } from '../repositories/sqlite/xmas.repository'
import { SqliteApiTokenRepository } from '../repositories/sqlite/apiToken.repository'
import { createXmasRouter } from './xmas'
import { createSessionMiddleware } from '../middleware/auth'
import { XMAS_SYSTEM_DEFAULTS } from '../utils/xmasSystem'
import type { AppEnv } from '../types'
import { LOST_TILE } from '../utils/xmasConnections'

const GROUPS = ['a', 'b', 'c', 'd'].map((g) => ({ name: `Secret ${g}`, words: [1, 2, 3, 4].map((n) => `${g}word${n}`) }))
const [A, B, C, D] = GROUPS.map((g) => g.words)

describe('connections routes', () => {
  const { db, userRepo, sessionRepo, socialRepo } = setupTestDb()
  let app: Hono<AppEnv>
  let admin: string
  let sam: string
  let kim: string
  let outsider: string
  let samId: number

  const send = async (cookie: string, method: string, path: string, body?: unknown) => {
    const res = await app.request(path, {
      method,
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
    return { status: res.status, body: (await res.json()) as any }
  }
  const guess = (cookie: string, id: number, words: string[]) =>
    send(cookie, 'POST', `/connections/${id}/guesses`, { words })
  const cookie = (userId: number) => `sid=${createTestSession(sessionRepo, userId)}`
  const input = { releaseDate: '2020-12-10', unlock: 'Look up', groups: GROUPS }

  beforeAll(async () => {
    const owner = userRepo.upsert('owner@example.com', 'x')
    samId = userRepo.createUser('sam@example.com', 'x', 'Sam').id
    const kimId = userRepo.createUser('kim@example.com', 'x', 'Kim').id
    const other = userRepo.createUser('other@example.com', 'x', 'Other').id
    const group = socialRepo.createGroup('Branams', null, owner.id)
    for (const id of [samId, kimId]) {
      db.prepare('INSERT OR IGNORE INTO group_members (group_id, user_id) VALUES (?, ?)').run(group.id, id)
    }
    ;[admin, sam, kim, outsider] = [owner.id, samId, kimId, other].map(cookie)

    app = new Hono<AppEnv>()
    app.use('/*', createSessionMiddleware(sessionRepo))
    app.route('/', createXmasRouter(new SqliteXmasRepository(db), sessionRepo, new SqliteApiTokenRepository(db)))

    await send(admin, 'POST', '/admin/connections', input)
    await send(admin, 'POST', '/admin/connections', { ...input, releaseDate: '2099-01-01' })
    new SqliteXmasRepository(db).saveSystemSettings({ ...XMAS_SYSTEM_DEFAULTS, phase: 'live' })
  })

  it('refuses outsiders, non-admins and repeated words', async () => {
    expect((await send(sam, 'GET', '/admin/connections')).status).toBe(403)
    expect((await send(outsider, 'GET', '/connections')).status).toBe(403)
    const twice = [{ name: 'x', words: A }, ...GROUPS.slice(0, 3)]
    expect((await send(admin, 'POST', '/admin/connections', { ...input, groups: twice })).status).toBe(422)
  })

  it('sends 16 words and nothing about the groups', async () => {
    const list = await send(sam, 'GET', '/connections')
    expect(list.body.puzzles).toEqual([expect.objectContaining({ id: 1, today: false, newPuzzle: true })])
    const { body } = await send(sam, 'GET', '/connections/1')
    expect(body.puzzle.tiles).toHaveLength(16)
    expect(body.puzzle.found).toEqual([])
    expect(JSON.stringify(body)).not.toContain('Secret')
    expect(JSON.stringify(body)).not.toContain('Look up')
    expect((await send(sam, 'GET', '/connections/2')).status).toBe(404)
  })

  it('judges guesses, fails after four mistakes and allows a retry', async () => {
    const right = await guess(sam, 1, A)
    expect(right.body.result).toBe('right')
    expect(right.body.puzzle.found).toEqual([{ level: 0, name: 'Secret a', words: A }])
    expect(right.body.puzzle.tiles).toHaveLength(12)
    expect((await guess(sam, 1, A)).status).toBe(422)
    const near = [B[0], B[1], B[2], C[0]]
    expect((await guess(sam, 1, near)).body.result).toBe('one-away')
    expect((await guess(sam, 1, [...near].reverse())).status).toBe(409)
    expect((await guess(sam, 1, [B[0], B[1], C[0], C[1]])).body.result).toBe('wrong')
    await guess(sam, 1, [B[0], B[2], C[0], C[1]])
    const lost = await guess(sam, 1, [B[0], B[3], C[0], C[1]])
    expect(lost.body.puzzle).toMatchObject({ failed: true, mistakes: 4, clue: null })
    expect(JSON.stringify(lost.body)).not.toContain('Secret b')
    expect((await guess(sam, 1, B)).status).toBe(409)
    const again = await send(sam, 'POST', '/connections/1/retry')
    expect(again.body.puzzle).toMatchObject({ failed: false, mistakes: 0, found: [] })
    expect(again.body.puzzle.tiles).toHaveLength(16)
  })

  it('unlocks on solving, for the solver only before the share date', async () => {
    await send(admin, 'PUT', '/admin/game/settings', { startPercent: 80, shareFrom: '2099-01-01', shareDelayMinutes: 0 })
    for (const words of [A, B, C]) await guess(sam, 1, words)
    const done = await guess(sam, 1, D)
    expect(done.body.puzzle).toMatchObject({ solved: true, clue: 'Look up', solvedBy: ['Sam'] })
    expect((await send(kim, 'GET', '/connections/1')).body.puzzle).toMatchObject({ clue: null, solvedBy: ['Sam'] })
    await send(admin, 'PUT', '/admin/game/settings', { startPercent: 80, shareFrom: '2020-01-01', shareDelayMinutes: 0 })
    expect((await send(kim, 'GET', '/connections/1')).body.puzzle.clue).toBe('Look up')
  })

  it('lets the admin open a puzzle early, and records nothing while viewing as', async () => {
    await send(admin, 'POST', '/admin/connections/2/unlock', { userId: samId, what: 'puzzle' })
    expect((await send(sam, 'GET', '/connections/2')).status).toBe(200)
    expect((await send(admin, 'POST', `/connections/2/guesses?viewAs=${samId}`, { words: A })).status).toBe(403)
  })

  it('tracks per person and keeps guessed groups', async () => {
    const { body } = await send(admin, 'GET', '/admin/connections')
    const first = body.puzzles.find((p: any) => p.id === 1)
    expect(first.players.find((p: any) => p.userId === samId)).toMatchObject({ tries: 2, guesses: 9, mistakes: 4, solved: true })
    const swapped = [GROUPS[1], GROUPS[0], GROUPS[2], GROUPS[3]]
    expect((await send(admin, 'PUT', '/admin/connections/1', { ...input, groups: swapped })).status).toBe(409)
    expect((await send(admin, 'PUT', '/admin/connections/1', { ...input, unlock: 'Look down' })).status).toBe(200)
    const activity = await send(admin, 'GET', '/admin/activity')
    expect(activity.body.players.find((p: any) => p.userId === samId).days[0]).toMatchObject({ games: 1, guesses: 9, solves: 1 })
  })

  it('keeps a broken tile\'s word from the player until its group is found', async () => {
    const hidden = B[0]
    const lost = LOST_TILE
    const broken = { ...input, brokenWord: hidden.toUpperCase() }
    expect((await send(admin, 'POST', '/admin/connections', { ...broken, brokenWord: 'nope' })).status).toBe(422)
    const made = await send(admin, 'POST', '/admin/connections', broken)
    // Listed by release date, so the new grid is the one with the highest id.
    const byId = [...made.body.puzzles].sort((a: any, b: any) => a.id - b.id)
    const id = byId.at(-1).id
    // Stored as the group spells it, and returned to the admin only.
    expect(byId.at(-1).brokenWord).toBe(hidden)
    expect(byId[0].brokenWord).toBeNull()

    const clean = (body: unknown) => expect(JSON.stringify(body).toLowerCase()).not.toContain(hidden)
    const opened = await send(sam, 'GET', `/connections/${id}`)
    expect(opened.body.puzzle.tiles).toHaveLength(16)
    expect(opened.body.puzzle.tiles).toContain(lost)
    expect(opened.body.puzzle.lostTile).toBe(lost)
    clean(opened.body)

    // The word itself is not a tile.
    expect((await guess(sam, id, B)).status).toBe(422)
    const wrong = await guess(sam, id, [lost, A[0], C[0], D[0]])
    expect(wrong.body.result).toBe('wrong')
    clean(wrong.body)
    const near = await guess(sam, id, [lost, B[1], B[2], C[0]])
    expect(near.body.result).toBe('one-away')
    clean(near.body)
    const again = await guess(sam, id, [C[0], B[2], B[1], lost])
    expect(again.status).toBe(409)
    clean(again.body)
    const other = await guess(sam, id, A)
    expect(other.body.puzzle.lostTile).toBe(lost)
    clean(other.body)
    clean((await send(sam, 'GET', '/connections')).body)
    clean((await send(admin, 'GET', `/connections/${id}?viewAs=${samId}`)).body)

    // A trial shows it the same way.
    const trial = await send(admin, 'POST', `/admin/connections/${id}/trial`, { guesses: [[lost, A[0], C[0], D[0]]] })
    expect(trial.body.puzzle.lostTile).toBe(lost)
    clean(trial.body)

    const found = await guess(sam, id, [lost, B[1], B[2], B[3]])
    expect(found.body.result).toBe('right')
    expect(found.body.puzzle.found[1]).toEqual({ level: 1, name: 'Secret b', words: B })
    expect(found.body.puzzle.lostTile).toBeNull()
    expect(found.body.puzzle.tiles).not.toContain(lost)

    // Leaving it out turns it off, even once players have guessed.
    const off = await send(admin, 'PUT', `/admin/connections/${id}`, input)
    expect(off.body.puzzles.find((p: any) => p.id === id).brokenWord).toBeNull()
  })

  it('marks easier mode on that player\'s own board only, set by the admin', async () => {
    const easier = async (who: string) => (await send(who, 'GET', '/connections/1')).body.puzzle.easier
    expect((await send(sam, 'GET', '/admin/easier')).status).toBe(403)
    expect((await send(sam, 'PUT', `/admin/easier/${samId}`, { easier: true })).status).toBe(403)
    expect((await send(admin, 'PUT', '/admin/easier/999', { easier: true })).status).toBe(404)
    expect(await easier(sam)).toBe(false)

    const on = await send(admin, 'PUT', `/admin/easier/${samId}`, { easier: true })
    expect(on.body.players).toEqual([
      expect.objectContaining({ name: 'Kim', easier: false }),
      { name: 'Sam', userId: samId, easier: true },
    ])
    expect(await easier(sam)).toBe(true)
    expect(await easier(kim)).toBe(false)
    expect((await send(admin, 'GET', `/connections/1?viewAs=${samId}`)).body.puzzle.easier).toBe(true)
    expect(JSON.stringify((await send(kim, 'GET', '/connections/1')).body)).not.toContain('"easier":true')

    await send(admin, 'PUT', `/admin/easier/${samId}`, { easier: false })
    expect(await easier(sam)).toBe(false)
  })

  it('takes no stand-in on a grid without a broken tile', async () => {
    expect((await guess(kim, 1, [LOST_TILE, A[1], A[2], A[3]])).status).toBe(422)
  })

  it('names grids by release day, numbering several on one day in id order', async () => {
    const before = (await send(admin, 'GET', '/admin/connections')).body.puzzles.map((p: any) => p.id)
    // A second grid on the same day as puzzle 1 (2020-12-10).
    const after = (await send(admin, 'POST', '/admin/connections', input)).body.puzzles.map((p: any) => p.id)
    const second = after.find((id: number) => !before.includes(id))
    const list = await send(sam, 'GET', '/connections')
    const names = Object.fromEntries(list.body.puzzles.map((p: any) => [p.id, p.name]))
    const sameDay = list.body.puzzles.filter((p: any) => p.name.startsWith('Thu, Dec 10')).map((p: any) => p.id)
    expect(sameDay).toContain(1)
    expect(sameDay).toContain(second)
    // Numbered in id order, and the list's order agrees with the numbers.
    expect(sameDay).toEqual([...sameDay].sort((a, b) => a - b))
    expect(sameDay.map((id: number) => names[id])).toEqual(sameDay.map((_: number, i: number) => `Thu, Dec 10 (${i + 1})`))
    expect((await send(sam, 'GET', `/connections/${second}`)).body.puzzle.name).toBe(names[second])
    expect((await send(sam, 'GET', '/connections/1')).body.puzzle.name).toBe(names[1])
  })
})
