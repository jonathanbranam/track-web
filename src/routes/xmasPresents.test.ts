import { describe, it, expect, beforeAll, beforeEach, afterEach } from 'vitest'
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
    db.prepare('UPDATE xmas_gifts SET opened_at = NULL, opened_by = NULL, unlocked_at = NULL').run()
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
    expect(Object.keys(mine).sort()).toEqual(['firstScannedAt', 'lastScannedAt', 'opened', 'paper', 'ref'])
  })

  it('is switched by hand, and keeps the games open to players', async () => {
    expect((await send(sam, 'GET', '/phase')).body).toEqual({ live: false, playing: true, opening: true })
    for (const path of ['/words', '/connections', '/game']) expect((await send(sam, 'GET', path)).status, path).toBe(200)
    await setPhase('live')
    expect((await send(sam, 'GET', '/phase')).body).toEqual({ live: true, playing: true, opening: false })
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

  describe('marking unopened', () => {
    const unopen = (gift: XmasGift, cookie = sam, query = '') => send(cookie, 'DELETE', `/presents/box/${gift.boxId}/open${query}`)

    it.each([
      ['the one who opened it', () => sam],
      ['another family member', () => kim],
    ])('is put back by %s', async (_, cookie) => {
      await open(last)
      const res = await unopen(last, cookie())
      expect(res.body).toEqual({ present: { ...label(last), opened: false, openFirst: [label(first)], openWith: [] }, recorded: true })
      expect(repo.getGift(last.id)).toMatchObject({ openedAt: null, openedBy: null })
    })

    it('puts back only this one of a set', async () => {
      await open(a, true)
      expect((await unopen(a)).body.present.opened).toBe(false)
      expect(openedBy(a)).toBeNull()
      expect(openedBy(b)).toBe(samId)
    })

    it('leaves one not opened as it is', async () => {
      expect((await unopen(first)).body).toMatchObject({ recorded: true, present: { opened: false } })
    })

    it('is refused when locked, or outside the family', async () => {
      await open(first)
      expect((await unopen(first, stranger)).status).toBe(403)
      await setPhase('live')
      expect(await unopen(first)).toEqual({ status: 404, body: { error: 'No such present' } })
      expect(openedBy(first)).toBe(samId)
    })

    it('records nothing while the admin views as a player', async () => {
      await open(first)
      const res = await unopen(first, admin, `?viewAs=${samId}`)
      expect(res.body).toMatchObject({ recorded: false, present: { opened: true } })
      expect(openedBy(first)).toBe(samId)
    })
  })

  it('records nothing while the admin views as a player', async () => {
    const res = await send(admin, 'POST', `/presents/box/${a.boxId}/open?viewAs=${samId}`, { wholeSet: true })
    expect(res.body).toMatchObject({ recorded: false, present: { opened: false } })
    expect([openedBy(a), openedBy(b)]).toEqual([null, null])
  })

  describe.each(['prelaunch', 'live'])('unlocked early, in %s', (phase) => {
    const unlock = async (...gifts: XmasGift[]) => {
      for (const gift of gifts) {
        expect((await send(admin, 'POST', `/admin/gifts/${gift.id}/unlocked`)).status).toBe(200)
      }
    }
    const list = (cookie: string) => send(cookie, 'GET', '/presents')
    const missing = { status: 404, body: { error: 'No such present' } }

    beforeEach(() => setPhase(phase))

    it('shows the present to its recipient and nobody else', async () => {
      await unlock(first)
      expect((await list(sam)).body).toEqual({ mine: [label(first)], remaining: null })
      expect((await box(first)).body.present).toMatchObject(label(first))
      expect((await send(sam, 'GET', `/presents/tag/${first.publicId}`)).body.present).toMatchObject(label(first))

      for (const cookie of [kim, admin]) {
        expect((await list(cookie)).body).toEqual({ mine: [], remaining: null })
        expect(await box(first, cookie)).toEqual(missing)
        expect(await send(cookie, 'GET', `/presents/tag/${first.publicId}`)).toEqual(missing)
        expect(await open(first, false, cookie)).toEqual(missing)
      }
      expect((await box(a)).status).toBe(404)
      expect(openedBy(first)).toBeNull()

      expect((await open(first)).body.recorded).toBe(true)
      expect(openedBy(first)).toBe(samId)
      expect((await list(sam)).body.mine).toEqual([])
    })

    it('opens a gift on My gifts as its present, for its recipient only', async () => {
      await send(sam, 'POST', '/scans', { publicId: first.publicId })
      await send(kim, 'POST', '/scans', { publicId: first.publicId })
      await unlock(first)
      const ref = async (cookie: string) => {
        const { gifts } = (await send(cookie, 'GET', '/scans')).body
        return gifts.find((g: any) => g.paper === 'gold stars').ref
      }
      expect((await send(sam, 'GET', `/presents/scan/${await ref(sam)}`)).body.present).toMatchObject(label(first))
      expect((await send(kim, 'GET', `/presents/scan/${await ref(kim)}`)).status).toBe(404)
    })

    it('is locked again by the admin, who alone may unlock', async () => {
      expect((await send(sam, 'POST', `/admin/gifts/${first.id}/unlocked`)).status).toBe(403)
      await unlock(first)
      expect((await send(sam, 'DELETE', `/admin/gifts/${first.id}/unlocked`)).status).toBe(403)
      const locked = await send(admin, 'DELETE', `/admin/gifts/${first.id}/unlocked`)
      expect(locked.body.gift.unlockedAt).toBeNull()
      expect(await box(first)).toEqual(missing)
      expect((await list(sam)).body.mine).toEqual([])
    })

    it('records nothing while the admin views as the recipient', async () => {
      await unlock(first)
      const res = await send(admin, 'POST', `/presents/box/${first.boxId}/open?viewAs=${samId}`, {})
      expect(res.body).toMatchObject({ recorded: false })
      expect(openedBy(first)).toBeNull()
    })

    it('lists one unlocked before it was wrapped, and hides a retired one', async () => {
      await unlock(first, middle)
      expect((await list(sam)).body.mine).toEqual([label(first)])
      expect((await box(middle)).status).toBe(404)
    })

    it('warns of a locked present without saying anything about it', async () => {
      await unlock(last, a)
      expect((await box(last, kim)).body.present.openFirst).toEqual([null])
      const res = await box(a)
      expect(res.body.present.openWith).toEqual([null])
      for (const hidden of [b, first]) {
        const text = JSON.stringify([(await box(last, kim)).body, res.body])
        expect(text.toLowerCase()).not.toContain(hidden.boxId.toLowerCase())
      }
      expect(JSON.stringify(res.body)).not.toContain('holly')
      expect(JSON.stringify(res.body)).not.toContain('Kim')

      // Opening "the set" marks only what is unlocked for the viewer.
      const opened = await open(a, true)
      expect(opened.body.present.openFirst).toEqual([])
      expect([openedBy(a), openedBy(b)]).toEqual([samId, null])
    })

    it('lets any family member see and open an Everyone present', async () => {
      const made = repo.createGift(null, 'everyone', 'SECRET', 'dots', { status: 'wrapped' })
      if (!made.ok) throw new Error(made.error)
      const gift = made.gift
      expect(gift.recipient).toBe('Everyone')
      for (const cookie of [sam, kim, admin]) expect(await box(gift, cookie)).toEqual(missing)
      await unlock(gift)
      for (const cookie of [sam, kim, admin]) expect((await list(cookie)).body.mine).toEqual([label(gift)])
      expect((await box(gift, stranger)).status).toBe(403)
      expect((await open(gift, false, kim)).body.recorded).toBe(true)
      expect((await list(sam)).body.mine).toEqual([])
      repo.deleteGift(gift.id)
    })

    it('keeps a present with no recipient from players', async () => {
      const made = repo.createGift(null, null, 'SECRET', 'dots', { status: 'wrapped' })
      if (!made.ok) throw new Error(made.error)
      await unlock(made.gift)
      for (const cookie of [sam, admin]) expect(await box(made.gift, cookie)).toEqual(missing)
      repo.deleteGift(made.gift.id)
    })
  })

  it('counts an Everyone present once, in its own row, and lists it for each in the opening phase', async () => {
    const before = (await send(sam, 'GET', '/presents')).body.remaining
    const made = repo.createGift(null, 'Everyone', 'SECRET', 'dots', { status: 'wrapped' })
    if (!made.ok) throw new Error(made.error)
    for (const cookie of [sam, kim]) {
      expect((await send(cookie, 'GET', '/presents')).body).toMatchObject({ mine: expect.arrayContaining([label(made.gift)]), remaining: before + 1 })
    }
    const all = (await send(admin, 'GET', '/admin/opening')).body
    expect(all.remaining).toBe(before + 1)
    expect(all.people.find((p: any) => p.name === 'Everyone')).toEqual({ name: 'Everyone', remaining: 1, next: null })
    repo.deleteGift(made.gift.id)
  })

  it('takes Everyone from the import and the gift routes', async () => {
    const created = await send(admin, 'POST', '/admin/gifts', { recipient: 'Everyone' })
    expect(created.body.gift.recipient).toBe('Everyone')
    const changed = await send(admin, 'PATCH', `/admin/gifts/${created.body.gift.id}`, { recipient: 'everyone' })
    expect(changed.body.gift.recipient).toBe('Everyone')
    const imported = await send(admin, 'POST', '/admin/gifts/import', { gifts: [{ name: 'Clue box', recipient: 'EVERYONE' }] })
    expect(imported.body.gifts[0].recipient).toBe('Everyone')
    for (const gift of [created.body.gift, imported.body.gifts[0]]) repo.deleteGift(gift.id)
  })

  it('lets the admin mark a present opened in any phase, keeping the first mark', async () => {
    for (const phase of ['prelaunch', 'live', 'opening']) {
      await setPhase(phase)
      db.prepare('UPDATE xmas_gifts SET opened_at = NULL, opened_by = NULL').run()
      expect((await send(sam, 'POST', `/admin/gifts/${first.id}/opened`)).status).toBe(403)
      const res = await send(admin, 'POST', `/admin/gifts/${first.id}/opened`)
      expect(res.body.gift.openedAt).not.toBeNull()
    }
    await open(a)
    await send(admin, 'POST', `/admin/gifts/${a.id}/opened`)
    expect(openedBy(a)).toBe(samId)
    expect((await send(admin, 'POST', '/admin/gifts/999999/opened')).status).toBe(404)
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
      expect(mine.body).toEqual({
        mine: [
          { ...label(first), order: { group: 1, number: 1 } },
          { ...label(a), together: [{ name: 'Kim', count: 1 }, { name: 'Sam', count: 1 }] },
        ],
        remaining: 4,
        others: expect.any(Array),
        turns: { now: expect.any(String), mine: expect.any(Object) },
      })
      expect(mine.body.mine).toHaveLength(2)
      expect(JSON.stringify(mine.body)).not.toContain('SECRET')
      expect(boxes(await list(admin, `?viewAs=${samId}`))).toEqual(boxes(mine))
      expect((await list(stranger)).status).toBe(403)

      await open(first)
      expect((await list()).body).toMatchObject({ mine: [label(a)], remaining: 3 })
    })

    describe('other people\'s lists', () => {
      let added: XmasGift[] = []
      const make = (recipient: string | null, paper: string) => {
        const made = repo.createGift(null, recipient, 'SECRET', paper, { status: 'wrapped' })
        if (!made.ok) throw new Error(made.error)
        added.push(made.gift)
        return made.gift
      }
      const others = async (cookie = sam, query = '') => (await list(cookie, query)).body.others
      const counts = async (cookie = sam) =>
        Object.fromEntries((await others(cookie)).map((o: any) => [o.name, o.presents.length]))

      afterEach(() => {
        for (const gift of added) repo.deleteGift(gift.id)
        added = []
      })

      it('gives each other person their presents, marked as their own list is', async () => {
        const own = (await list(kim)).body.mine
        expect(own).toHaveLength(2)
        expect((await others()).find((o: any) => o.name === 'Kim')).toEqual({ name: 'Kim', presents: own })
        expect(await counts()).toEqual({ Kim: 2 })
        expect(await counts(kim)).toEqual({ Sam: 2 })
        expect(await counts(admin)).toEqual({ Sam: 2, Kim: 2 })
        expect(await others(admin, `?viewAs=${samId}`)).toEqual(await others())
        expect(JSON.stringify(await others())).not.toContain('SECRET')
      })

      it('has dogs, Everyone and no recipient, the last at the end, and nobody with none left', async () => {
        make(null, 'none')
        make('Rex', 'bones')
        const all = make('Everyone', 'ddd')
        expect(await counts()).toEqual({ Kim: 2, Rex: 1, Everyone: 1, null: 1 })
        expect((await others()).at(-1).name).toBeNull()
        // Everyone's is on one's own list too, and not on another person's.
        expect((await list(sam)).body.mine.map((p: any) => p.boxId)).toContain(label(all).boxId)

        await open(b)
        await open(last)
        expect(await counts()).toEqual({ Rex: 1, Everyone: 1, null: 1 })
      })

      it.each(['prelaunch', 'live'])('says nothing of them in %s, with presents unlocked early', async (phase) => {
        await setPhase(phase)
        for (const gift of [first, b]) await send(admin, 'POST', `/admin/gifts/${gift.id}/unlocked`)
        expect((await list(sam)).body).toEqual({ mine: [label(first)], remaining: null })
        expect((await list(admin, `?viewAs=${samId}`)).body).toEqual({ mine: [label(first)], remaining: null })
      })
    })

    describe('order and open-together marks', () => {
      let added: XmasGift[] = []
      const make = (recipient: string, paper: string, openAfter?: number) => {
        const made = repo.createGift(null, recipient, 'SECRET', paper, { openAfter, status: 'wrapped' })
        if (!made.ok) throw new Error(made.error)
        added.push(made.gift)
        return made.gift
      }
      const mine = async (cookie = sam, query = '') => (await list(cookie, query)).body.mine
      const marks = async (cookie = sam) => (await mine(cookie)).map((p: any) => [p.paper, p.order?.group, p.order?.number])

      afterEach(() => {
        for (const gift of added.reverse()) repo.deleteGift(gift.id)
        added = []
        repo.updateGift(a.id, { openWith: [b.id] })
      })

      it('numbers the whole chain and lists each together, lowest first, ahead of the rest', async () => {
        // first (Sam) <- middle (retired) <- last (Kim) <- two of Sam's, side by side.
        make('Sam', 'aaa', last.id)
        make('Sam', 'zzz', last.id)
        const start = make('Kim', 'bbb')
        make('Sam', 'yyy', start.id)

        expect(await marks()).toEqual([
          ['yyy', 1, 2],
          ['gold stars', 2, 1],
          ['aaa', 2, 3],
          ['zzz', 2, 3],
          ['plaid', undefined, undefined],
        ])

        await open(first)
        expect(await marks()).toEqual([
          ['yyy', 1, 2],
          ['aaa', 2, 3],
          ['zzz', 2, 3],
          ['plaid', undefined, undefined],
        ])
        expect(await mine(admin, `?viewAs=${samId}`)).toEqual(await mine())
      })

      it('counts an open-together set by name, unopened ones only, until one is left', async () => {
        const second = make('Kim', 'ccc')
        const third = make('Everyone', 'ddd')
        repo.updateGift(a.id, { openWith: [b.id, second.id, third.id] })
        const set = async () => (await mine()).find((p: any) => p.paper === 'plaid').together

        expect(await set()).toEqual([
          { name: 'Kim', count: 2 },
          { name: 'Everyone', count: 1 },
          { name: 'Sam', count: 1 },
        ])
        await open(second)
        expect((await set())[0]).toEqual({ name: 'Everyone', count: 1 })
        await open(third)
        await open(b)
        expect(await set()).toBeUndefined()
      })

      it.each(['prelaunch', 'live'])('gives no mark that would tell of a locked present in %s', async (phase) => {
        await setPhase(phase)
        for (const gift of [first, a]) await send(admin, 'POST', `/admin/gifts/${gift.id}/unlocked`)
        expect(await mine()).toEqual([label(first), label(a)])
        expect(await mine(admin, `?viewAs=${samId}`)).toEqual(await mine())
      })
    })

    it('leaves out ideas not yet wrapped up, and retired ones', async () => {
      status(first, 'not_purchased')
      status(a, 'in_hand')
      expect((await list()).body).toMatchObject({ mine: [], remaining: 2, others: expect.any(Array) })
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
