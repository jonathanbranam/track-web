import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest'
import { Hono } from 'hono'
import { setupTestDb, createTestSession } from '../test-utils/db'
import { SqliteXmasRepository } from '../repositories/sqlite/xmas.repository'
import { SqliteApiTokenRepository } from '../repositories/sqlite/apiToken.repository'
import { createXmasRouter } from './xmas'
import { createSessionMiddleware } from '../middleware/auth'
import { isReleased, isShared, normalizeAnswer, XMAS_GAME_DEFAULTS } from '../utils/xmasGame'
import { XMAS_SYSTEM_DEFAULTS } from '../utils/xmasSystem'
import type { AppEnv } from '../types'

describe('game rules', () => {
  it('compares answers loosely, keeping sharps', () => {
    expect(normalizeAnswer(' E, D-d C# ')).toBe('eddc#')
  })

  it('reads release times as Eastern', () => {
    expect(isReleased('2026-12-20T09:00', new Date('2026-12-20T13:59:00Z'))).toBe(false)
    expect(isReleased('2026-12-20T09:00', new Date('2026-12-20T14:00:00Z'))).toBe(true)
  })

  it('shares from the share date, after the delay', () => {
    const at = (now: string, solved: string) => isShared([solved], XMAS_GAME_DEFAULTS, new Date(now))
    expect(at('2026-12-22T20:00:00Z', '2026-12-20T00:00:00Z')).toBe(false)
    expect(at('2026-12-23T11:06:00Z', '2026-12-20T00:00:00Z')).toBe(false)
    expect(at('2026-12-23T11:07:00Z', '2026-12-20T00:00:00Z')).toBe(true)
    expect(at('2026-12-24T12:06:00Z', '2026-12-24T12:00:00Z')).toBe(false)
  })
})

describe('game routes', () => {
  const { db, userRepo, sessionRepo, socialRepo } = setupTestDb()
  const repo = () => new SqliteXmasRepository(db)
  let app: Hono<AppEnv>
  let admin: string
  let sam: string
  let kim: string
  let samId: number
  let kimId: number
  const gifts: { publicId: string; boxId: string }[] = []
  let placeTag: string

  const send = async (cookie: string, method: string, path: string, body?: unknown) => {
    const res = await app.request(path, {
      method,
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
    return { status: res.status, body: (await res.json()) as any }
  }
  const cookie = (userId: number) => `sid=${createTestSession(sessionRepo, userId)}`
  const scan = (who: string, publicId: string) => send(who, 'POST', '/scans', { publicId })
  const game = async (who: string) => (await send(who, 'GET', '/game')).body
  const texts = async (who: string) => (await game(who)).clues.map((q: any) => q.text)
  const addClue = async (body: object) => {
    const res = await send(admin, 'POST', '/admin/game/clues', body)
    expect(res.status).toBe(200)
    return res.body.clues.at(-1).id as number
  }

  beforeAll(async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2026-12-15T12:00:00Z'))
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

    for (const [i, publicId] of repo().createTags(2).entries()) {
      const made = repo().createGift(publicId, 'Kim', 'SECRET robot', ['gold stars', 'red stripes'][i], { status: 'under_tree' })
      if (made.ok) gifts.push({ publicId, boxId: made.gift.boxId })
    }
    placeTag = repo().createTags(1)[0]
    repo().saveSystemSettings({ ...XMAS_SYSTEM_DEFAULTS, phase: 'live' })
  })

  afterAll(() => {
    vi.useRealTimers()
  })

  it('keeps players out of the admin routes', async () => {
    expect((await send(sam, 'GET', '/admin/game')).status).toBe(403)
    expect((await send(sam, 'POST', '/admin/game/failsafe', { boxId: gifts[0].boxId })).status).toBe(403)
  })

  it('gives each scanner their own clue, with no gift details', async () => {
    await addClue({
      kind: 'gift',
      label: 'first',
      text: 'common',
      boxId: gifts[0].boxId,
      opensBoxId: gifts[1].boxId,
      texts: [{ userId: samId, text: 'for sam' }],
    })
    expect(await texts(sam)).toEqual([])
    expect((await scan(sam, gifts[0].publicId)).body.unlocked).toBe(true)
    expect(await texts(sam)).toEqual(['for sam'])
    expect(await texts(kim)).toEqual([])

    const seen = await game(sam)
    expect(seen.progress).toMatchObject({ found: 1, total: 2, started: false })
    expect(seen.clues[0].openBox).toBe('red stripes')
    const json = JSON.stringify(seen).toLowerCase()
    for (const secret of ['SECRET', 'gold stars']) {
      expect(json).not.toContain(secret.toLowerCase())
    }
    // Gift IDs are 4 random characters (tw-vs6v): one can be a substring of an
    // ordinary word like "name" or "text", so compare whole string values, not text.
    const values: string[] = []
    const walk = (v: unknown): void => {
      if (typeof v === 'string') values.push(v.toLowerCase())
      else if (v && typeof v === 'object') Object.values(v).forEach(walk)
    }
    walk(seen)
    for (const id of gifts.flatMap((g) => [g.publicId, g.boxId])) {
      expect(values).not.toContain(id.toLowerCase())
      expect(values.filter((v) => v.includes(`/${id.toLowerCase()}`))).toEqual([])
    }
    expect(seen.leaderboard.players[0]).toEqual({ name: 'Sam', scans: 1, firsts: 1 })
  })

  it('records a place tag, which is no gift and not a blank tag', async () => {
    await addClue({ kind: 'place', label: 'stocking', text: 'in the stocking', tagId: placeTag, releaseAt: '2026-12-16T09:00' })
    expect(repo().createGift(placeTag, null, null).ok).toBe(false)
    expect((await scan(kim, placeTag)).body).toEqual({ place: true, unlocked: false })
    expect(await texts(kim)).toEqual([])
    vi.setSystemTime(new Date('2026-12-16T14:00:00Z'))
    expect(await texts(kim)).toEqual(['in the stocking'])
    vi.setSystemTime(new Date('2026-12-15T12:00:00Z'))
  })

  it('opens a typed step once the puzzle starts, and counts attempts', async () => {
    const id = await addClue({ kind: 'step', label: 'piano', answer: 'E D C#', text: 'played', needsStart: true })
    const answer = (value: string) => send(sam, 'POST', `/game/clues/${id}/answer`, { answer: value })
    expect((await answer('edc#')).status).toBe(404)
    await scan(sam, gifts[1].publicId)
    expect((await game(sam)).progress.started).toBe(true)
    expect((await answer('edc')).body.correct).toBe(false)
    vi.setSystemTime(Date.now() + 15_000) // past the wait
    expect((await answer('edc#')).body.correct).toBe(true)
    expect(await texts(sam)).toContain('played')
    expect(await texts(kim)).not.toContain('played')
    const status = (await send(admin, 'GET', '/admin/game')).body.clues.at(-1).status
    expect(status.find((s: any) => s.userId === samId)).toMatchObject({ unlocked: true, attempts: 2 })
  })

  it('shares solves with the family from the share date', async () => {
    vi.setSystemTime(new Date('2026-12-23T12:00:00Z'))
    // Kim gets Sam's finds, each in Kim's own words.
    const late = cookie(kimId)
    expect(await texts(late)).toEqual(['common', 'in the stocking', 'played'])
    vi.setSystemTime(new Date('2026-12-15T12:00:00Z'))
  })

  it('shares a password clue from the share date', async () => {
    await send(admin, 'PUT', '/admin/words/2020-12-10', { word: 'snowy', unlock: 'look up' })
    await send(sam, 'POST', '/words/2020-12-10/guesses', { guess: 'snowy' })
    const clue = async () => (await send(cookie(kimId), 'GET', '/words/2020-12-10')).body.puzzle.clue
    expect(await clue()).toBe(null)
    vi.setSystemTime(new Date('2026-12-23T12:00:00Z'))
    expect(await clue()).toBe('look up')
    vi.setSystemTime(new Date('2026-12-15T12:00:00Z'))
  })

  it('unlocks a present by box ID when its tag fails', async () => {
    await send(admin, 'PUT', '/admin/game/settings', XMAS_GAME_DEFAULTS)
    const res = await send(admin, 'POST', '/admin/game/failsafe', { boxId: gifts[0].boxId.toUpperCase() })
    expect(res.body.unlockedClue).toBe('first')
    expect(await texts(kim)).toContain('common')
  })

  it('counts only gifts under the tree, as the admin Gifts list does', async () => {
    const before = await game(sam)
    const [wrappedTag, retiredTag] = repo().createTags(2)
    const made = (publicId: string | null, status: 'wrapped' | 'under_tree') => {
      const res = repo().createGift(publicId, 'Kim', 'extra', null, { status })
      if (!res.ok) throw new Error('gift not created')
      return res.gift
    }
    made(wrappedTag, 'wrapped')
    made(null, 'under_tree') // no tag yet, still under the tree
    const retired = made(retiredTag, 'under_tree')
    expect((await scan(sam, wrappedTag)).status).toBe(201)
    expect((await scan(sam, retiredTag)).status).toBe(201)
    expect((await send(admin, 'POST', `/admin/gifts/${retired.id}/retire`)).status).toBe(200)

    const listed = (await send(admin, 'GET', '/admin/gifts')).body.gifts
    const underTree = listed.filter((g: any) => g.status === 'under_tree' && !g.retired).length
    const after = await game(sam)
    expect(after.progress.total).toBe(underTree)
    expect(after.progress.total).toBe(before.progress.total + 1)

    // The scan of the wrapped gift is stored, and counted nowhere.
    expect(db.prepare('SELECT COUNT(*) FROM xmas_scans s JOIN xmas_gifts g ON g.id = s.gift_id WHERE g.public_id = ?').pluck().get(wrappedTag)).toBe(1)
    expect(after.progress.found).toBe(before.progress.found)
    expect(after.leaderboard).toEqual(before.leaderboard)
    const open = (await send(sam, 'GET', '/leaderboard')).body.players
    expect(open.find((p: any) => p.name === 'Sam').scans).toBe(before.leaderboard.players.find((p: any) => p.name === 'Sam').scans)
  })

  it('counts an opened present as registered by everybody, and by scans again when un-marked', async () => {
    const [scanned, unscanned] = repo().createTags(2)
    const make = (publicId: string, note: string) => {
      const res = repo().createGift(publicId, 'Kim', note, null, { status: 'under_tree' })
      if (!res.ok) throw new Error('gift not created')
      return res.gift.id
    }
    const ids = [make(scanned, 'opened one'), make(unscanned, 'tossed one')]
    expect((await scan(sam, scanned)).status).toBe(201)
    const player = async (who: string, name: string) => (await game(who)).leaderboard.players.find((p: any) => p.name === name)
    const mine = async (who: string) => (await send(who, 'GET', '/scans')).body
    const boards = async () => (await send(sam, 'GET', '/boards')).body.overall.map((p: any) => [p.name, p.gifts])
    const tv = async () => (await send(admin, 'GET', '/admin/terminal/board')).body
    const before = { sam: await game(sam), kim: await game(kim), mine: await mine(sam), boards: await boards() }

    for (const id of ids) expect((await send(admin, 'POST', `/admin/gifts/${id}/opened`)).status).toBe(200)

    for (const [who, name, was] of [[sam, 'Sam', before.sam], [kim, 'Kim', before.kim]] as const) {
      const now = await game(who)
      // Sam had scanned one of the two, Kim neither.
      const gained = name === 'Sam' ? 1 : 2
      expect(now.progress.total).toBe(was.progress.total)
      expect(now.progress.yours).toBe(was.progress.yours + gained)
      expect(now.progress.found).toBe(was.progress.found + 1)
      expect((await player(who, name)).scans).toBe(now.progress.yours)
      expect(now.leaderboard.familyScans).toBe(now.leaderboard.players.reduce((n: number, p: any) => n + p.scans, 0))
      expect((await send(who, 'GET', '/leaderboard')).body.players.find((p: any) => p.name === name).scans).toBe(now.progress.yours)
      const board = await tv()
      expect(board.players.find((p: any) => p.name === name).gifts).toBe(now.progress.yours)
      expect(board.games.progress.found).toBe(now.progress.found)
      const percent = Math.floor((100 * now.progress.yours) / now.progress.total)
      expect((await boards()).find(([n]: [string]) => n === name)![1]).toBe(percent)
      expect(board.games.leaderboard.find((p: any) => p.name === name).gifts).toBe(percent)
    }

    // Only the first scanner of the scanned one is first; the unscanned one has none.
    const firsts = (await game(sam)).leaderboard.firsts
    expect(firsts).toHaveLength(before.sam.leaderboard.firsts.length)
    expect((await player(sam, 'Sam')).firsts).toBe(before.sam.leaderboard.players.find((p: any) => p.name === 'Sam').firsts)

    // My gifts: the scanned one stays, numbered and marked; the other is only counted.
    const list = await mine(sam)
    expect(list.gifts).toHaveLength(before.mine.gifts.length)
    expect(list.gifts.filter((g: any) => g.opened)).toHaveLength(1)
    expect(list.openedOthers).toBe(1)
    expect((await send(sam, 'GET', `/scans/${list.gifts.find((g: any) => g.opened).ref}`)).status).toBe(200)
    expect((await mine(kim)).openedOthers).toBe(2)
    expect(db.prepare('SELECT COUNT(*) FROM xmas_scans WHERE gift_id IN (?, ?)').pluck().get(...ids)).toBe(1)

    // A retired one does not count, opened or not.
    db.prepare("UPDATE xmas_gifts SET retired_at = '2026-12-15T00:00:00.000Z' WHERE id = ?").run(ids[1])
    expect((await game(kim)).progress.total).toBe(before.kim.progress.total - 1)
    expect((await mine(kim)).openedOthers).toBe(1)
    db.prepare('UPDATE xmas_gifts SET retired_at = NULL WHERE id = ?').run(ids[1])

    for (const id of ids) expect((await send(admin, 'DELETE', `/admin/gifts/${id}/opened`)).status).toBe(200)
    expect((await game(sam)).progress).toEqual(before.sam.progress)
    expect((await game(kim)).progress).toEqual(before.kim.progress)
    expect(await mine(sam)).toEqual(before.mine)
    expect(await boards()).toEqual(before.boards)
  })

  it("counts a player's own scans apart from the family's, as the leaderboard does", async () => {
    const [mine, wrapped] = repo().createTags(2)
    const make = (publicId: string | null, status: 'wrapped' | 'under_tree') => {
      const res = repo().createGift(publicId, 'Kim', 'extra', null, { status })
      if (!res.ok) throw new Error('gift not created')
      return res.gift
    }
    make(mine, 'under_tree')
    make(wrapped, 'wrapped')
    const unlocked = make(null, 'under_tree')
    const before = { sam: (await game(sam)).progress, kim: (await game(kim)).progress }

    await scan(sam, mine)
    await scan(sam, wrapped)
    expect((await send(admin, 'POST', '/admin/game/failsafe', { boxId: unlocked.boxId })).status).toBe(200)

    const after = { sam: await game(sam), kim: await game(kim) }
    expect(after.sam.progress.found).toBe(before.sam.found + 2)
    expect(after.sam.progress.yours).toBe(before.sam.yours + 1)
    expect(after.kim.progress.yours).toBe(before.kim.yours)
    expect((await send(admin, 'GET', `/game?viewAs=${samId}`)).body.progress.yours).toBe(after.sam.progress.yours)

    const open = (await send(sam, 'GET', '/leaderboard')).body.players
    for (const [name, mineNow] of [['Sam', after.sam.progress.yours], ['Kim', after.kim.progress.yours]] as const) {
      expect(after.sam.leaderboard.players.find((p: any) => p.name === name).scans).toBe(mineNow)
      expect(open.find((p: any) => p.name === name).scans).toBe(mineNow)
    }
  })

  it('refuses steps that require each other', async () => {
    const one = await addClue({ kind: 'step', label: 'one', answer: 'a' })
    const two = await addClue({ kind: 'step', label: 'two', answer: 'b', requiresId: one })
    const res = await send(admin, 'PUT', `/admin/game/clues/${one}`, { kind: 'step', label: 'one', answer: 'a', requiresId: two })
    expect(res.status).toBe(422)
  })

  it('logs typed answers for the admin and shows each player only their own', async () => {
    const id = await addClue({ kind: 'step', label: 'matrix', answer: 'Neo' })
    const answer = (who: string, value: string) => send(who, 'POST', `/game/clues/${id}/answer`, { answer: value })
    await answer(kim, 'zion')
    await answer(sam, 'Trinity')
    vi.setSystemTime(Date.now() + 15_000) // past the wait
    await answer(sam, 'neo')
    const tried = async (who: string) => (await game(who)).clues.find((q: any) => q.id === id).tried
    expect(await tried(kim)).toEqual(['zion'])
    // Own only, as typed, still listed after the solve.
    expect(await tried(sam)).toEqual(['Trinity', 'neo'])
    const received = (await game(sam)).received.find((r: any) => r.source === 'hunt' && r.id === id)
    expect(received.tried).toEqual(['Trinity', 'neo'])
    expect(JSON.stringify(await game(kim))).not.toContain('Trinity')

    expect((await send(sam, 'GET', '/admin/game/answers')).status).toBe(403)
    const all = (await send(admin, 'GET', '/admin/game/answers')).body.answers.filter((a: any) => a.clueId === id)
    expect(all.map((a: any) => [a.name, a.answer, a.right])).toEqual([
      ['Sam', 'neo', true],
      ['Sam', 'Trinity', false],
      ['Kim', 'zion', false],
    ])
    const one = await send(admin, 'GET', `/admin/game/answers?clueId=${id}&userId=${kimId}`)
    expect(one.body.answers).toHaveLength(1)
  })
})
