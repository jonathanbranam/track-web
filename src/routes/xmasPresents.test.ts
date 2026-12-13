import { describe, it, expect, beforeAll, beforeEach } from 'vitest'
import { Hono } from 'hono'
import { setupTestDb, createTestSession } from '../test-utils/db'
import { SqliteXmasRepository } from '../repositories/sqlite/xmas.repository'
import { SqliteApiTokenRepository } from '../repositories/sqlite/apiToken.repository'
import { createXmasRouter } from './xmas'
import { createSessionMiddleware } from '../middleware/auth'
import type { XmasGift } from '../repositories/interfaces'
import type { AppEnv } from '../types'

describe('present opening', () => {
  const { db, userRepo, sessionRepo, socialRepo } = setupTestDb()
  const repo = new SqliteXmasRepository(db)
  let app: Hono<AppEnv>
  let admin: string
  let sam: string
  let kim: string
  let stranger: string
  let samId: number

  // first <- middle (retired) <- last is a chain; a and b are opened together.
  let first: XmasGift, middle: XmasGift, last: XmasGift, a: XmasGift, b: XmasGift, gone: XmasGift

  const send = async (cookie: string, method: string, path: string, body?: unknown) => {
    const res = await app.request(path, {
      method,
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
    return { status: res.status, body: (await res.json()) as any }
  }
  const setPhase = async (phase: string) => expect((await send(admin, 'PUT', '/admin/phase', { phase })).status).toBe(200)
  const box = (gift: XmasGift, cookie = sam) => send(cookie, 'GET', `/presents/box/${gift.boxId}`)
  const open = (gift: XmasGift, wholeSet?: boolean, cookie = sam) =>
    send(cookie, 'POST', `/presents/box/${gift.boxId}/open`, { wholeSet })
  const openedBy = (gift: XmasGift) => repo.getGift(gift.id)!.openedBy
  const label = (g: XmasGift) => ({ boxId: g.boxId.toUpperCase(), paper: g.paper, size: g.size, recipient: g.recipient })

  beforeAll(() => {
    const owner = userRepo.upsert('owner@example.com', 'x')
    samId = userRepo.createUser('sam@example.com', 'x', 'Sam').id
    const kimId = userRepo.createUser('kim@example.com', 'x', 'Kim').id
    const strangerId = userRepo.createUser('out@example.com', 'x', 'Out').id
    const group = socialRepo.createGroup('Branams', null, owner.id)
    for (const id of [samId, kimId]) {
      db.prepare('INSERT OR IGNORE INTO group_members (group_id, user_id) VALUES (?, ?)').run(group.id, id)
    }
    ;[admin, sam, kim, stranger] = [owner.id, samId, kimId, strangerId].map((id) => `sid=${createTestSession(sessionRepo, id)}`)

    app = new Hono<AppEnv>()
    app.use('/*', createSessionMiddleware(sessionRepo))
    app.route('/', createXmasRouter(repo, sessionRepo, new SqliteApiTokenRepository(db)))

    const tags = repo.createTags(6)
    const make = (i: number, recipient: string, paper: string | null, openAfter?: number) => {
      const made = repo.createGift(tags[i], recipient, 'SECRET note', paper, { size: 'M', openAfter, notes: 'SECRET more' })
      if (!made.ok) throw new Error(made.error)
      return made.gift
    }
    first = make(0, 'Sam', 'gold stars')
    middle = make(1, 'Sam', 'snow', first.id)
    last = make(2, 'Kim', null, middle.id)
    a = make(3, 'Sam', 'plaid')
    b = make(4, 'Kim', 'holly')
    gone = make(5, 'Kim', 'bells')
    repo.setGiftRetired(middle.id, true)
    repo.setGiftRetired(gone.id, true)
    repo.updateGift(a.id, { openWith: [b.id] })
    ;[first, middle, last, a, b, gone] = [first, middle, last, a, b, gone].map((g) => repo.getGift(g.id)!)
  })

  beforeEach(async () => {
    db.prepare('UPDATE xmas_gifts SET opened_at = NULL, opened_by = NULL').run()
    await setPhase('opening')
  })

  it.each(['prelaunch', 'live'])('tells players nothing in %s', async (phase) => {
    await setPhase(phase)
    const missing = { status: 404, body: { error: 'No such present' } }
    for (const cookie of [sam, admin]) {
      expect(await box(first, cookie)).toEqual(missing)
      expect(await send(cookie, 'GET', '/presents/box/zzzz')).toEqual(missing)
      expect(await send(cookie, 'GET', `/presents/tag/${first.publicId}`)).toEqual(missing)
    }
    expect(await send(admin, 'GET', `/presents/box/${first.boxId}?viewAs=${samId}`)).toEqual(missing)
    expect(await open(first)).toEqual(missing)
    expect(openedBy(first)).toBeNull()

    // A scan and My gifts answer with times and paper only, as before.
    const scan = await send(sam, 'POST', '/scans', { publicId: a.publicId })
    expect(Object.keys(scan.body.gift).sort()).toEqual(['firstScannedAt', 'lastScannedAt'])
    const mine = (await send(sam, 'GET', '/scans')).body.gifts[0]
    expect(Object.keys(mine).sort()).toEqual(['firstScannedAt', 'lastScannedAt', 'paper', 'ref'])
  })

  it('is switched by hand, and turns the games off for players', async () => {
    expect((await send(sam, 'GET', '/phase')).body).toEqual({ live: false, opening: true })
    for (const path of ['/words', '/connections', '/game']) expect((await send(sam, 'GET', path)).status, path).toBe(403)
    await setPhase('live')
    expect((await send(sam, 'GET', '/phase')).body).toEqual({ live: true, opening: false })
  })

  it('shows box ID, paper, size and recipient by box ID or tag, and nothing else', async () => {
    const want = { present: { ...label(first), opened: false, openFirst: [], openWith: [] } }
    expect((await send(sam, 'GET', `/presents/box/${first.boxId.toUpperCase()}`)).body).toEqual(want)
    expect((await send(kim, 'GET', `/presents/tag/${first.publicId}`)).body).toEqual(want)
    expect((await send(admin, 'GET', `/presents/tag/${first.publicId}`)).body).toEqual(want)
    expect(JSON.stringify(want)).not.toContain('SECRET')
    expect((await box(gone)).status).toBe(404)
    expect((await send(sam, 'GET', `/presents/tag/${gone.publicId}`)).status).toBe(410)
    expect((await box(first, stranger)).status).toBe(403)
    expect((await open(first, false, stranger)).status).toBe(403)
  })

  it('warns of the nearest earlier present still unopened, passing over retired ones', async () => {
    expect((await box(last)).body.present.openFirst).toEqual([label(first)])
    await open(first)
    expect((await box(last)).body.present.openFirst).toEqual([])
  })

  it('warns but does not block, and keeps the first mark', async () => {
    const res = await open(last)
    expect(res.body).toMatchObject({ recorded: true, present: { opened: true, openFirst: [], openWith: [] } })
    expect(openedBy(last)).toBe(samId)
    await open(last, false, kim)
    expect(openedBy(last)).toBe(samId)
  })

  it('opens a whole open-together set, or only the one', async () => {
    expect((await box(a)).body.present.openWith).toEqual([label(b)])
    await open(a)
    expect([openedBy(a), openedBy(b)]).toEqual([samId, null])
    expect((await box(b)).body.present.openWith).toEqual([])

    db.prepare('UPDATE xmas_gifts SET opened_at = NULL, opened_by = NULL').run()
    await open(a, true)
    expect([openedBy(a), openedBy(b)]).toEqual([samId, samId])
  })

  it('records nothing while the admin views as a player', async () => {
    const res = await send(admin, 'POST', `/presents/box/${a.boxId}/open?viewAs=${samId}`, { wholeSet: true })
    expect(res.body).toMatchObject({ recorded: false, present: { opened: false } })
    expect([openedBy(a), openedBy(b)]).toEqual([null, null])
  })

  describe('lists and counts', () => {
    const list = (cookie = sam, query = '') => send(cookie, 'GET', `/presents${query}`)
    const perPerson = async () => (await send(admin, 'GET', '/admin/opening')).body
    const person = async (name: string | null) => (await perPerson()).people.find((p: any) => p.name === name)
    const status = (gift: XmasGift, value: 'not_purchased' | 'in_hand' | 'wrapped' | 'under_tree') =>
      repo.updateGift(gift.id, { status: value })
    const boxes = (res: { body: any }) => res.body.mine.map((p: any) => p.boxId)

    beforeEach(() => {
      for (const gift of [first, middle, last, b, gone]) status(gift, 'under_tree')
      status(a, 'wrapped')
    })

    it.each(['prelaunch', 'live'])('lists and counts nothing for players in %s', async (phase) => {
      await setPhase(phase)
      const nothing = { status: 200, body: { mine: [], remaining: null } }
      expect(await list(sam)).toEqual(nothing)
      expect(await list(admin)).toEqual(nothing)
      expect(await list(admin, `?viewAs=${samId}`)).toEqual(nothing)
      await send(sam, 'POST', '/scans', { publicId: first.publicId })
      const { ref } = (await send(sam, 'GET', '/scans')).body.gifts[0]
      expect((await send(sam, 'GET', `/presents/scan/${ref}`)).status).toBe(404)
    })

    it('lists my own unopened presents and counts the family', async () => {
      const mine = await list()
      expect(mine.body).toEqual({ mine: expect.arrayContaining([label(first), label(a)]), remaining: 4 })
      expect(mine.body.mine).toHaveLength(2)
      expect(JSON.stringify(mine.body)).not.toContain('SECRET')
      expect(boxes(await list(admin, `?viewAs=${samId}`))).toEqual(boxes(mine))
      expect((await list(stranger)).status).toBe(403)

      await open(first)
      expect((await list()).body).toMatchObject({ mine: [label(a)], remaining: 3 })
    })

    it('leaves out ideas not yet wrapped up, and retired ones', async () => {
      status(first, 'not_purchased')
      status(a, 'in_hand')
      expect((await list()).body).toEqual({ mine: [], remaining: 2 })
    })

    it('opens a gift on My gifts as its present', async () => {
      await send(sam, 'POST', '/scans', { publicId: b.publicId })
      const { ref } = (await send(sam, 'GET', '/scans')).body.gifts.find((g: any) => g.paper === 'holly')
      expect((await send(sam, 'GET', `/presents/scan/${ref}`)).body.present).toMatchObject(label(b))
      expect((await send(kim, 'GET', `/presents/scan/${ref}`)).status).toBe(404)
    })

    it('gives the admin the counts and next in order for each person', async () => {
      expect((await send(sam, 'GET', '/admin/opening')).status).toBe(403)
      const all = await perPerson()
      expect(all.remaining).toBe(4)
      expect(all.people.map((p: any) => p.name)).toEqual(expect.arrayContaining(['Sam', 'Kim', 'Dad', 'Beckett', 'Lola']))
      expect(await person('Lola')).toEqual({ name: 'Lola', remaining: 0, next: null })
      // first comes before last (past the retired middle); a and b are in no order.
      expect(await person('Sam')).toEqual({ name: 'Sam', remaining: 2, next: { ...label(first), waitsFor: null } })
      expect(await person('Kim')).toEqual({ name: 'Kim', remaining: 2, next: { ...label(last), waitsFor: label(first) } })

      await open(first)
      expect((await person('Sam')).next).toBeNull()
      expect((await person('Kim')).next).toEqual({ ...label(last), waitsFor: null })
    })

    it('counts a gift with no recipient, under no name', async () => {
      const made = repo.createGift(null, null, 'SECRET', 'dots', { status: 'wrapped' })
      if (!made.ok) throw new Error(made.error)
      expect((await list()).body.remaining).toBe(5)
      expect(await person(null)).toEqual({ name: null, remaining: 1, next: null })
      repo.deleteGift(made.gift.id)
    })
  })
})
