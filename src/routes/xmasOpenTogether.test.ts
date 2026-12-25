import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { Hono } from 'hono'
import { setupTestDb, createTestSession } from '../test-utils/db'
import { SqliteXmasRepository } from '../repositories/sqlite/xmas.repository'
import { SqliteApiTokenRepository } from '../repositories/sqlite/apiToken.repository'
import { createXmasRouter } from './xmas'
import { createSessionMiddleware } from '../middleware/auth'
import type { XmasGift } from '../repositories/interfaces'
import type { AppEnv } from '../types'
import { openTogether } from '../utils/xmasOpenTogether'

describe('opening together', () => {
  const { db, userRepo, sessionRepo, socialRepo } = setupTestDb()
  const repo = new SqliteXmasRepository(db)
  let app: Hono<AppEnv>
  let admin: string, sam: string, kim: string, lee: string, stranger: string
  let samId: number
  let gifts: Record<string, XmasGift>

  const send = async (cookie: string, method: string, path: string, body?: unknown) => {
    const res = await app.request(path, {
      method,
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
    return { status: res.status, body: (await res.json()) as any }
  }
  const setPhase = (phase: string) => send(admin, 'PUT', '/admin/phase', { phase })
  const begin = (name = 'sam1', cookie = sam, query = '') => send(cookie, 'POST', `/presents/box/${gifts[name].boxId}/together${query}`)
  const look = async (cookie = sam, query = '') => (await send(cookie, 'GET', `/presents/together${query}`)).body.event
  const press = (id: number, what: string, cookie = sam, query = '') => send(cookie, 'POST', `/presents/together/${id}/${what}${query}`)
  const board = async () => (await send(admin, 'GET', '/admin/terminal/board')).body
  const offered = async (name: string) => (await send(sam, 'GET', `/presents/box/${gifts[name].boxId}`)).body.present.canBegin
  const opened = (name: string) => repo.getGift(gifts[name].id)!.openedAt
  const box = (name: string) => ({ boxId: gifts[name].boxId.toUpperCase(), paper: `${name} paper`, size: 'M' })

  beforeAll(() => {
    vi.useFakeTimers({ toFake: ['Date', 'setTimeout', 'clearTimeout'] })
    vi.setSystemTime(new Date('2026-12-25T14:00:00Z'))
    userRepo.upsert('owner@example.com', 'x')
    const ids = ['Sam', 'Kim', 'Lee', 'Out'].map((n) => userRepo.createUser(`${n}@example.com`, 'x', n).id)
    samId = ids[0]
    const group = socialRepo.createGroup('Branams', null, 1)
    for (const id of ids.slice(0, 3)) socialRepo.addMember(group.id, id)
    ;[admin, sam, kim, lee, stranger] = [1, ...ids].map((id) => `sid=${createTestSession(sessionRepo, id)}`)
    app = new Hono<AppEnv>()
    app.use('/*', createSessionMiddleware(sessionRepo))
    app.route('/', createXmasRouter(repo, sessionRepo, new SqliteApiTokenRepository(db)))

    const make = (name: string, recipient: string | null) => {
      const made = repo.createGift(null, recipient, 'SECRET', `${name} paper`, { size: 'M', notes: 'SECRET' })
      if (!made.ok) throw new Error(made.error)
      return made.gift
    }
    gifts = Object.fromEntries(
      (
        [
          ['sam1', 'Sam'], ['kim1', 'Kim'], ['kim2', 'Kim'], ['dog1', 'Lola'], // two people and a dog
          ['sam2', 'Sam'], ['sam3', 'Sam'], // one person, two gifts
          ['kim3', 'Kim'], ['dog2', 'Beckett'], ['all1', 'Everyone'], ['none1', null], // one person, nobody else
          ['lee1', 'Lee'], ['dad1', 'Dad'], // another pair
          ['alone', 'Sam'],
        ] as const
      ).map(([name, who]) => [name, make(name, who)])
    )
    for (const [first, ...rest] of [['sam1', 'kim1', 'kim2', 'dog1'], ['sam2', 'sam3'], ['kim3', 'dog2', 'all1', 'none1'], ['lee1', 'dad1']]) {
      repo.updateGift(gifts[first].id, { openWith: rest.map((n) => gifts[n].id) })
    }
  })
  afterAll(() => vi.useRealTimers())

  beforeEach(async () => {
    openTogether(repo).cancel()
    repo.finale.setOn(false)
    db.prepare('UPDATE xmas_gifts SET opened_at = NULL, opened_by = NULL').run()
    await setPhase('opening')
  })

  it('is offered for unopened presents of two or more who can press Ready', async () => {
    expect(await offered('sam1')).toBe(true)
    expect(await offered('dog1')).toBe(true)
    expect(await offered('dad1')).toBe(true)
    for (const name of ['sam2', 'kim3', 'dog2', 'alone']) {
      expect(await offered(name), name).toBeUndefined()
      expect((await begin(name)).status, name).toBe(409)
    }
    repo.markOpened([gifts.sam1.id], samId)
    expect(await offered('kim1')).toBeUndefined()
    expect(await look()).toBeNull()
  })

  it('goes from Begin to OPEN, and marks the set opened once', async () => {
    const begun = (await begin()).body.event
    expect(begun.stage).toBe('finding')
    expect(begun.people).toEqual([
      { name: 'Kim', ready: false, mine: false, gifts: expect.arrayContaining([box('kim1'), box('kim2')]) },
      { name: 'Sam', ready: false, mine: true, gifts: [box('sam1')] },
      { name: 'Lola', ready: null, mine: false, gifts: [box('dog1')] },
    ])
    expect(begun.me).toEqual({ ready: false, canStart: true, canCancel: true })
    // Someone else of the family may look, and has nothing to press.
    expect((await look(lee)).me).toEqual({ ready: null, canStart: false, canCancel: false })
    for (const what of ['ready', 'start', 'cancel']) expect((await press(begun.id, what, lee)).status, what).toBe(403)

    expect((await press(begun.id, 'ready')).body.event).toMatchObject({ stage: 'finding', me: { ready: true } })
    expect((await press(begun.id, 'ready', kim)).body.event).toMatchObject({ stage: 'countdown', msLeft: 6000 })
    vi.advanceTimersByTime(4000)
    expect(await look()).toMatchObject({ stage: 'countdown', msLeft: 2000 })
    expect(opened('sam1')).toBeNull()

    const mark = vi.spyOn(repo, 'markOpened')
    // No screen is asking at that moment.
    vi.advanceTimersByTime(2000)
    expect(mark).toHaveBeenCalledTimes(1)
    for (const name of ['sam1', 'kim1', 'kim2', 'dog1']) expect(repo.getGift(gifts[name].id)).toMatchObject({ openedBy: samId })
    expect(opened('lee1')).toBeNull()
    // Several ask at once, and one put back by hand stays put back.
    await send(sam, 'DELETE', `/presents/box/${gifts.kim2.boxId}/open`)
    await Promise.all([look(), look(kim), board()])
    expect(mark).toHaveBeenCalledTimes(1)
    expect(opened('kim2')).toBeNull()
    mark.mockRestore()
    expect((await look()).stage).toBe('open')
    expect((await press(begun.id, 'cancel')).status).toBe(409)
    expect((await begin('lee1')).status).toBe(409)

    vi.advanceTimersByTime(15_000)
    expect(await look()).toBeNull()
    expect(await board()).not.toHaveProperty('together')
  })

  it('starts without someone who has no phone at hand', async () => {
    const { id } = (await begin()).body.event
    expect((await press(id, 'start', kim)).body.event.stage).toBe('countdown')
    vi.advanceTimersByTime(3000)
    // Pressed again, or Ready pressed late: the count goes on as it was.
    expect((await press(id, 'start')).body.event.msLeft).toBe(3000)
    expect((await press(id, 'ready')).body.event.msLeft).toBe(3000)
    vi.advanceTimersByTime(3000)
    expect(opened('kim1')).not.toBeNull()
  })

  it('is cancelled by anyone in it, by who began it and by the admin, with nothing marked', async () => {
    for (const cookie of [kim, admin]) {
      const { id } = (await begin()).body.event
      await press(id, 'start')
      vi.advanceTimersByTime(5900)
      expect((await press(id, 'cancel', cookie)).body.event).toBeNull()
      vi.advanceTimersByTime(60_000)
      expect(opened('sam1')).toBeNull()
      expect((await press(id, 'ready')).status).toBe(409)
    }
    const { id } = (await begin('sam1', lee)).body.event
    expect((await look(lee)).me).toEqual({ ready: null, canStart: true, canCancel: true })
    expect((await press(id, 'cancel', lee)).status).toBe(200)
  })

  it('ends by itself 10 minutes after the last press', async () => {
    const { id } = (await begin()).body.event
    vi.advanceTimersByTime(9 * 60_000)
    await press(id, 'ready')
    vi.advanceTimersByTime(9 * 60_000)
    expect(await look()).not.toBeNull()
    vi.advanceTimersByTime(60_000)
    expect(await look()).toBeNull()
    expect(opened('sam1')).toBeNull()
  })

  it('is one at a time; the same set is joined', async () => {
    const { id } = (await begin()).body.event
    expect(await begin('lee1', lee)).toEqual({ status: 409, body: { error: 'Already opening together: Kim and Sam. Wait until they have finished.' } })
    expect((await begin('kim1', kim)).body.event.id).toBe(id)
    // An old page can't press for a later event.
    await press(id, 'cancel')
    const later = (await begin('lee1', lee)).body.event.id
    expect((await press(id, 'cancel')).status).toBe(409)
    expect((await look(lee)).id).toBe(later)
  })

  it('leaves out what is opened by hand, and ends when nothing is left', async () => {
    const { id } = (await begin()).body.event
    await press(id, 'ready')
    await send(kim, 'POST', `/presents/box/${gifts.kim1.boxId}/open`, {})
    expect((await look()).people.find((p: any) => p.name === 'Kim').gifts).toEqual([box('kim2')])
    await send(kim, 'POST', `/presents/box/${gifts.kim2.boxId}/open`, { wholeSet: true })
    expect(await look()).toBeNull()
  })

  it('is refused outside Present opening and during the finale, which also end it', async () => {
    for (const stop of [() => setPhase('live'), () => setPhase('prelaunch'), async () => repo.finale.setOn(true)]) {
      const { id } = (await begin()).body.event
      await press(id, 'start')
      await stop()
      vi.advanceTimersByTime(10_000)
      expect(opened('sam1')).toBeNull()
      expect((await begin()).status).toBe(404)
      expect(await look()).toBeNull()
      expect(JSON.stringify(await board())).not.toContain('together')
      repo.finale.setOn(false)
      await setPhase('opening')
      expect(await look()).toBeNull()
    }
    // Switched and switched back with nobody looking.
    await begin()
    await setPhase('live')
    await setPhase('opening')
    expect(await look()).toBeNull()
  })

  it('is refused outside the family, and View As changes nothing', async () => {
    expect((await begin('sam1', stranger)).status).toBe(403)
    expect((await send(stranger, 'GET', '/presents/together')).status).toBe(403)
    const as = `?viewAs=${samId}`
    expect((await begin('sam1', admin, as)).status).toBe(403)
    expect(await look()).toBeNull()
    const { id } = (await begin()).body.event
    expect((await look(admin, as)).me).toEqual({ ready: false, canStart: true, canCancel: true })
    for (const what of ['ready', 'start', 'cancel']) expect((await press(id, what, admin, as)).status, what).toBe(403)
    expect(await look()).toMatchObject({ stage: 'finding', me: { ready: false } })
  })

  it("is on the Terminal's board only while it is on, with an allow-list of fields", async () => {
    expect(await board()).not.toHaveProperty('together')
    const { id } = (await begin()).body.event
    await press(id, 'ready')
    const { together, opening } = await board()
    // The Terminal's own screens' figures come with it, for when the event ends.
    expect(opening).toBeDefined()
    expect(together).toEqual({
      id,
      stage: 'finding',
      msLeft: null,
      people: [
        { name: 'Kim', ready: false, gifts: expect.arrayContaining([box('kim1'), box('kim2')]) },
        { name: 'Sam', ready: true, gifts: [box('sam1')] },
        { name: 'Lola', ready: null, gifts: [box('dog1')] },
      ],
    })
    expect(JSON.stringify(together)).not.toContain('SECRET')
    await press(id, 'cancel')
    expect(await board()).not.toHaveProperty('together')
  })
})
