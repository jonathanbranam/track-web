import { describe, it, expect, beforeAll, vi } from 'vitest'
import { Hono } from 'hono'
import { setupTestDb, createTestSession } from '../test-utils/db'
import { SqliteXmasRepository } from '../repositories/sqlite/xmas.repository'
import { SqliteApiTokenRepository } from '../repositories/sqlite/apiToken.repository'
import { createXmasRouter } from './xmas'
import { createSessionMiddleware } from '../middleware/auth'
import { generateXmasId, tooClose, XMAS_ID_ALPHABET } from '../utils/xmasIds'
import type { AppEnv } from '../types'

interface AdminGift {
  id: number
  status: string
  notes: string | null
  publicId: string
  boxId: string
  recipient: string | null
  note: string | null
  paper: string | null
  retired: boolean
  url: string
  scans: { userId: number; userName: string; scannedAt: string }[]
}

describe('xmas IDs', () => {
  it('uses no look-alike characters', () => {
    expect(XMAS_ID_ALPHABET).not.toMatch(/[01ilo25679qu]/)
  })

  it('treats one differing position as too close', () => {
    expect(tooClose('abcd', 'abcd')).toBe(true)
    expect(tooClose('abcd', 'abce')).toBe(true)
    expect(tooClose('abcd', 'abee')).toBe(false)
  })

  it('picks again until the ID differs from all others in two positions', () => {
    // Draws "aaaa" (equal), "aaab" (one off), then "aabb".
    const draws = [0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 1]
    expect(generateXmasId(['aaaa'], () => draws.shift()!)).toBe('aabb')
  })
})

describe('xmas routes', () => {
  const { db, userRepo, sessionRepo, socialRepo } = setupTestDb()
  let app: Hono<AppEnv>
  let admin: string
  let player: string
  let playerId: number
  let publicIds: string[]
  let gift: AdminGift

  const send = (cookie: string, method: string, path: string, body?: unknown) =>
    app.request(path, {
      method,
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: body === undefined ? undefined : JSON.stringify(body),
    })

  beforeAll(() => {
    const owner = userRepo.upsert('owner@example.com', 'x')
    const user = userRepo.createUser('player@example.com', 'x', 'Sam')
    expect(owner.id).toBe(1)
    playerId = user.id
    admin = `sid=${createTestSession(sessionRepo, owner.id)}`
    player = `sid=${createTestSession(sessionRepo, user.id)}`

    app = new Hono<AppEnv>()
    app.use('/*', createSessionMiddleware(sessionRepo))
    app.route('/', createXmasRouter(new SqliteXmasRepository(db), sessionRepo, new SqliteApiTokenRepository(db)))
  })

  it('requires auth', async () => {
    expect((await app.request('/scans')).status).toBe(401)
    expect((await app.request('/admin/gifts')).status).toBe(401)
  })

  it('keeps players out of every admin route', async () => {
    const calls: [string, string, unknown?][] = [
      ['GET', '/admin/players'],
      ['GET', '/admin/system'],
      ['PUT', '/admin/system', {}],
      ['PUT', '/admin/restored', { restored: true }],
      ['GET', '/admin/system/preview/3'],
      ['GET', '/admin/tags'],
      ['POST', '/admin/tags', {}],
      ['GET', '/admin/tags/abcd'],
      ['DELETE', '/admin/tags/abcd'],
      ['POST', '/admin/tags/delete-blank'],
      ['POST', '/admin/tags/next-unwritten'],
      ['POST', '/admin/tags/abcd/written'],
      ['GET', '/admin/arm'],
      ['DELETE', '/admin/arm'],
      ['POST', '/admin/gifts/1/arm', {}],
      ['POST', '/admin/gifts/1/tag', { publicId: 'abcd' }],
      ['POST', '/admin/tags/abcd/retire'],
      ['POST', '/admin/tags/abcd/unretire'],
      ['POST', '/admin/gifts/1/retire'],
      ['POST', '/admin/gifts/1/unretire'],
      ['GET', '/admin/gifts'],
      ['GET', '/admin/papers'],
      ['POST', '/admin/gifts', { publicId: 'abcd' }],
      ['GET', '/admin/gifts/box/abcd'],
      ['GET', '/admin/gifts/1'],
      ['DELETE', '/admin/gifts/1'],
      ['POST', '/admin/gifts/import', { gifts: [{ name: 'x' }] }],
      ['PATCH', '/admin/gifts/1', {}],
    ]
    for (const [method, path, body] of calls) {
      expect((await send(player, method, path, body)).status, `${method} ${path}`).toBe(403)
    }
  })

  it('generates a batch of 80 well-separated public IDs with tag URLs', async () => {
    const res = await send(admin, 'POST', '/admin/tags', {})
    expect(res.status).toBe(201)
    const { tags } = (await res.json()) as { tags: { publicId: string; url: string }[] }
    expect(tags).toHaveLength(80)
    publicIds = tags.map((t) => t.publicId)
    for (const t of tags) expect(t.url).toBe(`https://xmas.branam.us/g/${t.publicId}`)
    publicIds.forEach((a, i) => {
      for (const b of publicIds.slice(i + 1)) expect(tooClose(a, b)).toBe(false)
    })
    const listed = (await (await send(admin, 'GET', '/admin/tags')).json()) as { tags: unknown[] }
    expect(listed.tags).toHaveLength(80)
  })

  it('assigns a blank tag to a new gift once', async () => {
    const blank = await send(admin, 'GET', `/admin/tags/${publicIds[0].toUpperCase()}`)
    expect(await blank.json()).toEqual({ publicId: publicIds[0], retired: false, gift: null })

    const res = await send(admin, 'POST', '/admin/gifts', { publicId: publicIds[0], note: 'blue sweater' })
    expect(res.status).toBe(201)
    gift = ((await res.json()) as { gift: AdminGift }).gift
    expect(gift.boxId).toMatch(/^[A-Z348]{4}$/)
    expect(gift.recipient).toBeNull()
    expect(gift.note).toBe('blue sweater')
    for (const id of publicIds) expect(tooClose(gift.boxId.toLowerCase(), id)).toBe(false)

    expect((await send(admin, 'POST', '/admin/gifts', { publicId: publicIds[0] })).status).toBe(409)
    expect((await send(admin, 'POST', '/admin/gifts', { publicId: 'nope!' })).status).toBe(404)
  })

  it('reassigns without touching what was not sent', async () => {
    const res = await send(admin, 'PATCH', `/admin/gifts/${gift.id}`, { recipient: 'Zeal' })
    expect(res.status).toBe(200)
    const body = (await res.json()) as { gift: AdminGift }
    expect(body.gift).toMatchObject({ recipient: 'Zeal', note: 'blue sweater', boxId: gift.boxId })
    expect((await send(admin, 'PATCH', '/admin/gifts/9999', { recipient: 'Sam' })).status).toBe(404)
  })

  it('looks up by box ID in any case, and not by a public ID', async () => {
    for (const boxId of [gift.boxId, gift.boxId.toLowerCase()]) {
      const res = await send(admin, 'GET', `/admin/gifts/box/${boxId}`)
      expect(((await res.json()) as { gift: AdminGift }).gift.id).toBe(gift.id)
    }
    expect((await send(admin, 'GET', `/admin/gifts/box/${publicIds[0]}`)).status).toBe(404)
  })

  it('records scans and never tells a player recipient, note or box ID', async () => {
    const first = await send(player, 'POST', '/scans', { publicId: publicIds[0].toUpperCase() })
    expect(first.status).toBe(201)
    await send(player, 'POST', '/scans', { publicId: publicIds[0] })

    const list = await send(player, 'GET', '/scans')
    for (const body of [await first.json(), await list.json()] as { gift?: object; gifts?: object[] }[]) {
      const entry = body.gift ?? body.gifts![0]
      const more = body.gift ? [] : ['opened', 'paper', 'ref']
      expect(Object.keys(entry).sort()).toEqual(['firstScannedAt', 'lastScannedAt', ...more])
    }

    const all = (await (await send(admin, 'GET', '/admin/gifts')).json()) as { gifts: AdminGift[] }
    expect(all.gifts).toHaveLength(1)
    expect(all.gifts[0].scans.map((s) => [s.userId, s.userName])).toEqual([
      [playerId, 'Sam'],
    ])
  })

  it('stores one scan per player per gift per project day, keeping the earliest', async () => {
    const total = () => db.prepare('SELECT COUNT(*) FROM xmas_scans').pluck().get() as number
    const start = total()
    const count = () => total() - start
    vi.useFakeTimers({ toFake: ['Date'] })
    try {
      // Far future, so scans the other tests make at the real time never share these days.
      // 2099-12-10 05:30 ET and 06:30 ET are different xmas days (boundary 6 AM ET).
      vi.setSystemTime(new Date('2099-12-10T10:30:00Z')) // 5:30 AM ET, day 12-09
      const later = `sid=${createTestSession(sessionRepo, playerId)}` // the usual one has expired by then
      expect((await send(later, 'POST', '/scans', { publicId: publicIds[0] })).status).toBe(201)
      vi.setSystemTime(new Date('2099-12-10T10:50:00Z')) // 5:50 AM ET, same day
      const repeat = await send(later, 'POST', '/scans', { publicId: publicIds[0] })
      expect(repeat.status).toBe(201)
      expect(count()).toBe(1)
      const body = (await repeat.json()) as { gift: { firstScannedAt: string; lastScannedAt: string } }
      expect(body.gift.lastScannedAt).toBe('2099-12-10T10:30:00.000Z')
      vi.setSystemTime(new Date('2099-12-10T11:30:00Z')) // 6:30 AM ET, next day
      await send(later, 'POST', '/scans', { publicId: publicIds[0] })
      expect(count()).toBe(2)
      // Another gift the same day is its own scan.
      await send(later, 'POST', '/scans', { publicId: publicIds[1] })
    } finally {
      vi.useRealTimers()
      // Leave no scan dated in the future for the tests that follow.
      db.prepare("DELETE FROM xmas_scans WHERE scanned_at >= '2099-12-10'").run()
    }
  })

  it('opens only a gift on the caller\'s list, recording nothing', async () => {
    const mine = async () =>
      ((await (await send(player, 'GET', '/scans')).json()) as { gifts: { ref: number; paper: string | null }[] }).gifts
    const scans = () => db.prepare('SELECT COUNT(*) FROM xmas_scans').pluck().get()
    const before = await mine()
    const count = scans()
    const opened = await send(player, 'GET', `/scans/${before[0].ref}`)
    expect(opened.status).toBe(200)
    expect(await opened.json()).toEqual({})
    expect(scans()).toBe(count)
    expect(await mine()).toEqual(before)
    // Another user's gift, and nonsense, are not found.
    expect((await send(admin, 'GET', `/scans/${before[0].ref}`)).status).toBe(404)
    expect((await send(player, 'GET', '/scans/999999')).status).toBe(404)
    expect((await send(player, 'GET', '/scans/abc')).status).toBe(404)
    expect((await app.request(`/scans/${before[0].ref}`)).status).toBe(401)
  })

  it("lists only the caller's own scans", async () => {
    const mine = (await (await send(admin, 'GET', '/scans')).json()) as { gifts: unknown[] }
    expect(mine.gifts).toEqual([])
  })

  it('404s a scan of a blank or unknown tag', async () => {
    expect((await send(player, 'POST', '/scans', { publicId: publicIds[1] })).status).toBe(404)
    expect((await send(player, 'POST', '/scans', { publicId: gift.boxId })).status).toBe(404)
  })

  it('saves what a gift is and its paper with no recipient, and the recipient later', async () => {
    const created = await send(admin, 'POST', '/admin/gifts', {
      publicId: publicIds[2],
      note: ' Lego Castle ',
      paper: '  White snowflakes ',
    })
    expect(created.status).toBe(201)
    const { gift: made } = (await created.json()) as { gift: AdminGift }
    expect(made).toMatchObject({ recipient: null, note: 'Lego Castle', paper: 'white snowflakes' })

    const later = await send(admin, 'PATCH', `/admin/gifts/${made.id}`, { recipient: 'Judah' })
    expect(((await later.json()) as { gift: AdminGift }).gift).toMatchObject({
      recipient: 'Judah',
      note: 'Lego Castle',
      paper: 'white snowflakes',
    })

    const cleared = await send(admin, 'PATCH', `/admin/gifts/${made.id}`, { recipient: null })
    expect(((await cleared.json()) as { gift: AdminGift }).gift.recipient).toBeNull()
  })

  it('offers the canonical papers, merged with used ones, once each, all lowercase', async () => {
    const papers = async () => ((await (await send(admin, 'GET', '/admin/papers')).json()) as { papers: string[] }).papers
    const patch = async (id: number, paper: string) =>
      ((await (await send(admin, 'PATCH', `/admin/gifts/${id}`, { paper })).json()) as { gift: AdminGift }).gift
    const canonical = [
      'brown pines', 'colored snowflakes', 'gold snowflakes', 'green grid', 'green trees',
      'mario santa', 'pastel trees', 'red snowflakes', 'snowman',
    ]
    // An earlier test's gift uses 'white snowflakes'; the canonical papers are there regardless.
    expect(await papers()).toEqual([...canonical, 'white snowflakes'].sort())

    const second = await send(admin, 'POST', '/admin/gifts', { publicId: publicIds[3], paper: '  WHITE   Snowflakes ' })
    const { gift: other } = (await second.json()) as { gift: AdminGift }
    expect(other.paper).toBe('white snowflakes')
    expect(await papers()).toEqual([...canonical, 'white snowflakes'].sort())

    // A canonical paper in another case is not listed twice.
    expect((await patch(other.id, 'Red Snowflakes')).paper).toBe('red snowflakes')
    expect(await papers()).toEqual([...canonical, 'white snowflakes'].sort())
    expect((await patch(other.id, '  ')).paper).toBeNull()
  })

  it('tells a player the paper only on their list', async () => {
    const res = await send(player, 'POST', '/scans', { publicId: publicIds[2] })
    expect(res.status).toBe(201)
    const list = await send(player, 'GET', '/scans')
    expect(await res.text()).not.toMatch(/paper|snowflakes|Lego|recipient/i)
    const body = await list.text()
    expect(body).toContain('"paper":"white snowflakes"')
    expect(body).not.toMatch(/Lego|recipient/i)
  })

  it('says when there is no family group', async () => {
    socialRepo.createGroup('Neighbors', null, 1)
    const res = await send(admin, 'GET', '/admin/players')
    expect(await res.json()).toEqual({ groupFound: false, players: [], recipients: ['Dad', 'Beckett', 'Lola', 'Everyone'] })
    expect((await send(admin, 'GET', `/scans?viewAs=${playerId}`)).status).toBe(404)
  })

  it('lists the Branams group without the admin, whatever the case of its name', async () => {
    const named = userRepo.createUser('zeal@example.com', 'x', ' Zeal ')
    const unnamed = userRepo.createUser('esther@example.com', 'x', null)
    const outsider = userRepo.createUser('outsider@example.com', 'x', 'Outsider')
    const group = socialRepo.createGroup('bRaNaMs', null, 1)
    for (const id of [1, playerId, named.id, unnamed.id]) socialRepo.addMember(group.id, id)
    // A later group of the same name made by someone else does not take over.
    const copy = socialRepo.createGroup('Branams', null, outsider.id)
    socialRepo.addMember(copy.id, outsider.id)

    const res = await send(admin, 'GET', '/admin/players')
    expect(await res.json()).toEqual({
      groupFound: true,
      recipients: expect.any(Array),
      players: [
        { name: 'esther', userId: unnamed.id },
        { name: 'Sam', userId: playerId },
        { name: 'Zeal', userId: named.id },
      ],
    })
    expect((await send(admin, 'GET', `/scans?viewAs=${outsider.id}`)).status).toBe(404)
  })

  it('accepts a group named Branam', () => {
    const repo = new SqliteXmasRepository(db)
    db.prepare("DELETE FROM group_members").run()
    db.prepare("DELETE FROM groups").run()
    const group = socialRepo.createGroup('Branam', null, 1)
    socialRepo.addMember(group.id, playerId)
    expect(repo.listFamily()).toEqual([{ name: 'Sam', userId: playerId }])
  })

  it('shows the admin a player\'s pages without recording a scan', async () => {
    const repo = new SqliteXmasRepository(db)
    const scanCount = () => repo.listGifts().flatMap((g) => g.scans).length
    const before = scanCount()

    const list = await send(admin, 'GET', `/scans?viewAs=${playerId}`)
    expect(await list.json()).toEqual({ gifts: repo.listScanned(playerId), openedOthers: 0 })
    const [first] = repo.listScanned(playerId)
    const count = scanCount()
    expect((await send(admin, 'GET', `/scans/${first.ref}?viewAs=${playerId}`)).status).toBe(200)
    expect((await send(admin, 'GET', `/scans/${first.ref}`)).status).toBe(404)
    expect(scanCount()).toBe(count)
    expect(repo.listScanned(playerId).length).toBeGreaterThan(0)

    const scan = await send(admin, 'POST', `/scans?viewAs=${playerId}`, { publicId: publicIds[0] })
    expect(scan.status).toBe(200)
    expect(await scan.json()).toEqual({ recorded: false })
    const blank = await send(admin, 'POST', `/scans?viewAs=${playerId}`, { publicId: publicIds[1] })
    expect(blank.status).toBe(404)

    for (const viewAs of ['1', '9999', 'Sam', '']) {
      expect((await send(admin, 'GET', `/scans?viewAs=${viewAs}`)).status).toBe(404)
      expect((await send(admin, 'POST', `/scans?viewAs=${viewAs}`, { publicId: publicIds[0] })).status).toBe(400)
    }
    expect(scanCount()).toBe(before)
  })

  it('ignores viewAs from anyone but the admin', async () => {
    const other = userRepo.createUser('judah@example.com', 'x', ' judah ')
    const cookie = `sid=${createTestSession(sessionRepo, other.id)}`
    const repo = new SqliteXmasRepository(db)

    const list = await send(cookie, 'GET', `/scans?viewAs=${playerId}`)
    expect(await list.json()).toEqual({ gifts: [], openedOthers: 0 })

    const scan = await send(cookie, 'POST', `/scans?viewAs=${playerId}`, { publicId: publicIds[0] })
    expect(scan.status).toBe(201)
    expect(repo.listScanned(other.id)).toHaveLength(1)
  })

  const tags = async () =>
    ((await (await send(admin, 'GET', '/admin/tags')).json()) as {
      tags: { publicId: string; assigned: boolean; retired: boolean }[]
    }).tags
  const newTags = async (count: number) =>
    ((await (await send(admin, 'POST', '/admin/tags', { count })).json()) as { tags: { publicId: string }[] })
      .tags.map((t) => t.publicId)
  const newGift = async (publicId: string) =>
    ((await (await send(admin, 'POST', '/admin/gifts', { publicId })).json()) as { gift: AdminGift }).gift
  const rows = (table: string, column: string, value: string | number) =>
    db.prepare(`SELECT COUNT(*) FROM ${table} WHERE ${column} = ?`).pluck().get(value)

  it('deletes a tag with its gift and scans, leaving the ID unknown', async () => {
    const [id] = await newTags(1)
    const doomed = await newGift(id)
    expect((await send(player, 'POST', '/scans', { publicId: id })).status).toBe(201)

    expect((await send(player, 'DELETE', `/admin/tags/${id}`)).status).toBe(403)
    expect((await send(admin, 'DELETE', `/admin/tags/${id.toUpperCase()}`)).status).toBe(200)

    expect(rows('xmas_tags', 'public_id', id)).toBe(0)
    expect(rows('xmas_gifts', 'id', doomed.id)).toBe(0)
    expect(rows('xmas_scans', 'gift_id', doomed.id)).toBe(0)
    expect((await send(admin, 'GET', `/admin/tags/${id}`)).status).toBe(404)
    expect((await send(player, 'POST', '/scans', { publicId: id })).status).toBe(404)
    expect((await send(admin, 'DELETE', `/admin/tags/${id}`)).status).toBe(404)
  })

  it('retires a blank tag, and un-retires it', async () => {
    const [id] = await newTags(1)
    expect((await send(admin, 'POST', '/admin/tags/nope/retire')).status).toBe(404)

    expect((await send(admin, 'POST', `/admin/tags/${id.toUpperCase()}/retire`)).status).toBe(200)
    expect((await tags()).find((t) => t.publicId === id)).toMatchObject({ assigned: false, retired: true })
    expect(await (await send(admin, 'GET', `/admin/tags/${id}`)).json()).toMatchObject({ retired: true, gift: null })
    expect((await send(admin, 'POST', '/admin/gifts', { publicId: id })).status).toBe(409)
    expect((await send(player, 'POST', '/scans', { publicId: id })).status).toBe(410)

    expect((await send(admin, 'POST', `/admin/tags/${id}/unretire`)).status).toBe(200)
    expect((await send(player, 'POST', '/scans', { publicId: id })).status).toBe(404)
    expect((await send(admin, 'POST', '/admin/gifts', { publicId: id })).status).toBe(201)
  })

  it('retires a present, keeping its record, and un-retires it exactly', async () => {
    const [id] = await newTags(1)
    const created = await newGift(id)
    await send(admin, 'PATCH', `/admin/gifts/${created.id}`, { recipient: 'Sam', note: 'kite', paper: 'stars' })
    expect((await send(player, 'POST', '/scans', { publicId: id })).status).toBe(201)

    const gifts = async () =>
      ((await (await send(admin, 'GET', '/admin/gifts')).json()) as { gifts: AdminGift[] }).gifts
    const mine = async (): Promise<{ firstScannedAt: string }[]> =>
      ((await (await send(player, 'GET', '/scans')).json()) as { gifts: { firstScannedAt: string }[] }).gifts
    const before = (await gifts()).find((g) => g.id === created.id)!
    const mineBefore = await mine()
    expect(before.retired).toBe(false)

    expect((await send(player, 'POST', `/admin/gifts/${created.id}/retire`)).status).toBe(403)
    expect((await send(admin, 'POST', '/admin/gifts/999999/retire')).status).toBe(404)
    const res = await send(admin, 'POST', `/admin/gifts/${created.id}/retire`)
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ gift: { ...before, retired: true } })

    expect((await gifts()).find((g) => g.id === created.id)).toEqual({ ...before, retired: true })
    expect(rows('xmas_scans', 'gift_id', created.id)).toBe(1)
    expect((await tags()).find((t) => t.publicId === id)).toMatchObject({ assigned: true, retired: true })
    const box = await send(admin, 'GET', `/admin/gifts/box/${before.boxId}`)
    expect(await box.json()).toMatchObject({ gift: { id: created.id, retired: true } })
    // The one just scanned is the most recent, so listed first.
    expect(await mine()).toEqual(mineBefore.slice(1))
    expect((await send(player, 'POST', '/scans', { publicId: id })).status).toBe(410)
    expect(rows('xmas_scans', 'gift_id', created.id)).toBe(1)
    expect((await send(admin, 'POST', '/admin/gifts', { publicId: id })).status).toBe(409)
    // The tag's own buttons are for blank tags only.
    expect((await send(admin, 'POST', `/admin/tags/${id}/unretire`)).status).toBe(409)
    await send(admin, 'POST', '/admin/tags/delete-blank')
    for (const fresh of await newTags(100)) {
      expect(tooClose(fresh, id)).toBe(false)
      expect(tooClose(fresh, before.boxId.toLowerCase())).toBe(false)
    }

    expect((await send(admin, 'POST', `/admin/gifts/${created.id}/unretire`)).status).toBe(200)
    expect((await gifts()).find((g) => g.id === created.id)).toEqual(before)
    expect(await mine()).toEqual(mineBefore)
    expect((await send(player, 'POST', '/scans', { publicId: id })).status).toBe(201)
  })

  it('deletes all blank tags, keeping retired ones and tags with a gift', async () => {
    const [kept] = await newTags(3)
    await send(admin, 'POST', `/admin/tags/${kept}/retire`)
    const before = await tags()
    const blank = before.filter((t) => !t.assigned && !t.retired)

    const res = await send(admin, 'POST', '/admin/tags/delete-blank')
    expect(await res.json()).toEqual({ deleted: blank.length })
    expect(await tags()).toEqual(before.filter((t) => t.assigned || t.retired))
    expect((await tags()).map((t) => t.publicId)).toContain(kept)
  })

  it('never issues a retired ID, or one a character off, again', async () => {
    const [id] = await newTags(1)
    await send(admin, 'POST', `/admin/tags/${id}/retire`)
    await send(admin, 'POST', '/admin/tags/delete-blank')

    for (const fresh of await newTags(200)) expect(tooClose(fresh, id)).toBe(false)
    expect(rows('xmas_tags', 'public_id', id)).toBe(1)
  })

  it('creates a gift with no tag, with a status and notes, and edits both', async () => {
    const res = await send(admin, 'POST', '/admin/gifts', { note: 'Kite', recipient: 'Lola', notes: ' size L ' })
    expect(res.status).toBe(201)
    const { gift: made } = (await res.json()) as { gift: AdminGift }
    expect(made).toMatchObject({ publicId: null, url: null, status: 'not_purchased', notes: 'size L', retired: false })
    expect(made.boxId).toMatch(/^[A-Z348]{4}$/)

    // Any status to any other.
    for (const status of ['under_tree', 'ordered', 'in_hand']) {
      const patched = await send(admin, 'PATCH', `/admin/gifts/${made.id}`, { status })
      expect(await patched.json()).toMatchObject({ gift: { status, notes: 'size L', boxId: made.boxId } })
    }
    expect((await send(admin, 'PATCH', `/admin/gifts/${made.id}`, { status: 'lost' })).status).toBe(422)

    const retired = await send(admin, 'POST', `/admin/gifts/${made.id}/retire`)
    expect(await retired.json()).toMatchObject({ gift: { retired: true } })
    expect(await (await send(admin, 'GET', `/admin/gifts/${made.id}`)).json()).toMatchObject({ gift: { retired: true } })

    await send(admin, 'POST', '/admin/tags/delete-blank')
    expect((await send(admin, 'DELETE', `/admin/gifts/${made.id}`)).status).toBe(200)
    expect((await send(admin, 'GET', `/admin/gifts/${made.id}`)).status).toBe(404)
  })

  it('links gifts to open together as one set', async () => {
    const make = async (note: string) =>
      ((await (await send(admin, 'POST', '/admin/gifts', { note })).json()) as { gift: { id: number } }).gift.id
    const [a, b, c, d, e] = [await make('A'), await make('B'), await make('C'), await make('D'), await make('E')]
    const link = (id: number, openWith: number[] | null) => send(admin, 'PATCH', `/admin/gifts/${id}`, { openWith })
    const list = async () => {
      const { gifts } = (await (await send(admin, 'GET', '/admin/gifts')).json()) as { gifts: { id: number; openWith: number[] }[] }
      return [a, b, c, d, e].map((id) => gifts.find((g) => g.id === id)?.openWith)
    }
    expect(await list()).toEqual([[], [], [], [], []])

    expect(await (await link(a, [b, c, b])).json()).toMatchObject({ gift: { openWith: [b, c] } })
    expect(await list()).toEqual([[b, c], [a, c], [a, b], [], []])

    // Linking a gift already in another set joins the two sets, from either side.
    await link(d, [e])
    await link(c, [a, b, d])
    expect(await list()).toEqual([[b, c, d, e], [a, c, d, e], [a, b, d, e], [a, b, c, e], [a, b, c, d]])

    // A gift left out of the list is linked to none; omitted keeps the set.
    await link(a, [c, d, e])
    await send(admin, 'PATCH', `/admin/gifts/${a}`, { status: 'ordered' })
    expect(await list()).toEqual([[c, d, e], [], [a, d, e], [a, c, e], [a, c, d]])

    // Retiring keeps the link; deleting takes the gift out of its set.
    await send(admin, 'POST', `/admin/gifts/${c}/retire`)
    expect((await list())[0]).toEqual([c, d, e])
    await send(admin, 'DELETE', `/admin/gifts/${d}`)
    expect(await list()).toEqual([[c, e], [], [a, e], undefined, [a, c]])

    // Emptying one gift's list takes only it out; the others stay together.
    await link(a, null)
    expect(await list()).toEqual([[], [], [e], undefined, [c]])

    for (const bad of [[b], [a, 999999]]) {
      const res = await link(b, bad)
      expect(res.status).toBe(422)
    }
    expect(await (await link(b, [b])).json()).toEqual({ error: 'A gift cannot be opened together with itself' })
    expect(await (await link(b, [999999])).json()).toEqual({ error: 'No such gift to open together with: 999999' })
    expect((await link(999999, [a])).status).toBe(404)
    expect(await list()).toEqual([[], [], [e], undefined, [c]])
    expect((await send(player, 'PATCH', `/admin/gifts/${a}`, { openWith: [b] })).status).toBe(403)
  })

  it('keeps size and open-after, refusing loops', async () => {
    const make = async (note: string, extra: object = {}) =>
      ((await (await send(admin, 'POST', '/admin/gifts', { note, ...extra })).json()) as { gift: { id: number } }).gift.id
    const patch = (id: number, body: object) => send(admin, 'PATCH', `/admin/gifts/${id}`, body)
    const read = async (id: number) =>
      ((await (await send(admin, 'GET', `/admin/gifts/${id}`)).json()) as { gift: { size: string | null; openAfter: number | null } }).gift

    const a = await make('first')
    expect(await read(a)).toMatchObject({ size: null, openAfter: null, openedAt: null, openedBy: null, openedByName: null })
    const b = await make('second', { size: 'S', openAfter: a })
    const c = await make('third', { openAfter: b })
    expect(await read(b)).toMatchObject({ size: 'S', openAfter: a })

    expect((await patch(a, { size: 'L' })).status).toBe(200)
    await patch(a, { status: 'ordered' })
    expect(await read(a)).toMatchObject({ size: 'L' })
    expect((await patch(a, { size: 'XL' })).status).toBe(422)
    await patch(a, { size: null })
    expect(await read(a)).toMatchObject({ size: null })

    const refusals: [number, number, string][] = [
      [a, a, 'A gift cannot be opened after itself'],
      [a, b, 'That would loop: that gift is already opened after this one'],
      [a, c, 'That would loop: that gift is already opened after this one'],
      [a, 999999, 'No such gift to open after: 999999'],
    ]
    for (const [id, openAfter, error] of refusals) {
      const res = await patch(id, { openAfter, note: 'changed' })
      expect(res.status).toBe(422)
      expect(await res.json()).toEqual({ error })
    }
    expect(await read(a)).toMatchObject({ openAfter: null, note: 'first' })
    expect((await send(admin, 'POST', '/admin/gifts', { openAfter: 999999 })).status).toBe(422)
    expect((await patch(999999, { openAfter: a })).status).toBe(404)

    // Retiring keeps the order; deleting the middle one closes the gap.
    await send(admin, 'POST', `/admin/gifts/${b}/retire`)
    expect(await read(c)).toMatchObject({ openAfter: b })
    await send(admin, 'DELETE', `/admin/gifts/${b}`)
    expect(await read(c)).toMatchObject({ openAfter: a })
    await send(admin, 'DELETE', `/admin/gifts/${a}`)
    expect(await read(c)).toMatchObject({ openAfter: null })

    // Deleting a gift's tag deletes the gift: the same holds.
    const [tag] = ((await (await send(admin, 'POST', '/admin/tags', { count: 1 })).json()) as { tags: { publicId: string }[] }).tags
    const d = await make('tagged', { publicId: tag.publicId, openAfter: c })
    const e = await make('last', { openAfter: d })
    await send(admin, 'DELETE', `/admin/tags/${tag.publicId}`)
    expect(await read(e)).toMatchObject({ openAfter: c })
  })

  it('shows who opened a gift and undoes it', async () => {
    const { gift: made } = (await (await send(admin, 'POST', '/admin/gifts', { note: 'opened one' })).json()) as { gift: { id: number } }
    db.prepare("UPDATE xmas_gifts SET opened_at = '2026-12-25T14:00:00.000Z', opened_by = ? WHERE id = ?").run(playerId, made.id)
    expect(await (await send(admin, 'GET', `/admin/gifts/${made.id}`)).json()).toMatchObject({
      gift: { openedAt: '2026-12-25T14:00:00.000Z', openedBy: playerId, openedByName: 'Sam' },
    })

    const path = `/admin/gifts/${made.id}/opened`
    expect((await send(player, 'DELETE', path)).status).toBe(403)
    expect(await (await send(admin, 'DELETE', path)).json()).toMatchObject({
      gift: { openedAt: null, openedBy: null, openedByName: null },
    })
    expect((await send(admin, 'DELETE', '/admin/gifts/999999/opened')).status).toBe(404)
  })

  it('imports a list of gifts, all or none', async () => {
    const count = () => db.prepare('SELECT COUNT(*) FROM xmas_gifts').pluck().get() as number
    const before = count()
    const bad = await send(admin, 'POST', '/admin/gifts/import', {
      gifts: [{ name: 'Socks' }, { name: 'Hat', status: 'lost' }],
    })
    expect(bad.status).toBe(422)
    expect(await bad.json()).toEqual({ error: 'gift 2, status: unknown status "lost"' })
    expect((await send(admin, 'POST', '/admin/gifts/import', { gifts: [{ name: 'Socks', recipent: 'x' }] })).status).toBe(422)
    expect(count()).toBe(before)

    const res = await send(admin, 'POST', '/admin/gifts/import', {
      gifts: [{ name: 'Socks', recipient: 'beckett', status: 'In hand', notes: 'blue' }, { name: 'Hat' }],
    })
    expect(res.status).toBe(201)
    const { gifts } = (await res.json()) as { gifts: AdminGift[] }
    expect(gifts).toMatchObject([
      { publicId: null, note: 'Socks', recipient: 'Beckett', status: 'in_hand', notes: 'blue' },
      { publicId: null, note: 'Hat', recipient: null, status: 'not_purchased', notes: null },
    ])
    expect(tooClose(gifts[0].boxId.toLowerCase(), gifts[1].boxId.toLowerCase())).toBe(false)
  })

  it('skips imported gifts that already exist, retired ones included', async () => {
    const importList = async (gifts: unknown[]) => {
      const res = await send(admin, 'POST', '/admin/gifts/import', { gifts })
      expect(res.status).toBe(201)
      return (await res.json()) as { gifts: AdminGift[]; skipped: unknown[] }
    }
    const [kite] = (await importList([{ name: 'Kite', recipient: 'Dad' }])).gifts
    await send(admin, 'POST', `/admin/gifts/${kite.id}/retire`)

    const second = await importList([
      { name: ' kite ', recipient: 'jonathan' },
      { name: 'Kite' },
      { name: 'KITE', recipient: null },
    ])
    expect(second.gifts).toMatchObject([{ note: 'Kite', recipient: null }])
    expect(second.skipped).toEqual([
      { name: 'kite', recipient: 'Dad' },
      { name: 'KITE', recipient: null },
    ])

    expect((await importList([{ name: 'Kite' }])).gifts).toEqual([])
  })

  it('offers the admin and the dogs as recipients', async () => {
    const body = (await (await send(admin, 'GET', '/admin/players')).json()) as { recipients: string[] }
    expect(body.recipients).toEqual(expect.arrayContaining(['Dad', 'Beckett', 'Lola']))
  })

  it('hands out one unwritten tag until it is marked written, then another', async () => {
    const next = async () =>
      (await (await send(admin, 'POST', '/admin/tags/next-unwritten')).json()) as { publicId: string; url: string }
    const written = (id: string) => send(admin, 'POST', `/admin/tags/${id}/written`)
    for (const t of await tags()) if (!t.assigned && !t.retired) await written(t.publicId)
    const count = (await tags()).length

    const first = await next()
    expect(first.url).toBe(`https://xmas.branam.us/g/${first.publicId}`)
    expect(await next()).toEqual(first)
    expect(await tags()).toHaveLength(count + 1)

    expect((await written(first.publicId.toUpperCase())).status).toBe(200)
    expect((await next()).publicId).not.toBe(first.publicId)
    expect((await written('nope')).status).toBe(404)
    expect((await tags()).find((t) => t.publicId === first.publicId)).toMatchObject({ written: true, assigned: false })

    // A written blank tag is on a sticker: Delete all blank tags keeps it.
    await send(admin, 'POST', '/admin/tags/delete-blank')
    expect((await tags()).map((t) => t.publicId)).toContain(first.publicId)
  })

  it('never offers a retired or assigned tag to write, and marks an assigned one written', async () => {
    const [retiredId, used] = await newTags(2)
    await send(admin, 'POST', `/admin/tags/${retiredId}/retire`)
    await newGift(used)
    await send(admin, 'POST', `/admin/tags/${retiredId}/written`)
    const all = await tags()
    expect(all.find((t) => t.publicId === used)).toMatchObject({ written: true })
    expect(all.find((t) => t.publicId === retiredId)).toMatchObject({ written: false })
    const res = await send(admin, 'POST', '/admin/tags/next-unwritten')
    const { publicId } = (await res.json()) as { publicId: string }
    expect([retiredId, used]).not.toContain(publicId)
  })

  const makeGift = async () =>
    ((await (await send(admin, 'POST', '/admin/gifts', { note: 'untagged' })).json()) as { gift: AdminGift }).gift
  const link = (giftId: number, publicId: string, oldTag?: string) =>
    send(admin, 'POST', `/admin/gifts/${giftId}/tag`, { publicId, oldTag })
  const getArmed = async () =>
    ((await (await send(admin, 'GET', '/admin/arm')).json()) as {
      armed: { gift: AdminGift; oldTag: string; secondsLeft: number } | null
    }).armed

  it('arms one gift at a time, for 30 seconds', async () => {
    const a = await makeGift()
    const b = await makeGift()
    vi.useFakeTimers({ toFake: ['Date'] })
    try {
      await send(admin, 'POST', `/admin/gifts/${a.id}/arm`, {})
      await send(admin, 'POST', `/admin/gifts/${b.id}/arm`, { oldTag: 'free' })
      expect(await getArmed()).toMatchObject({ gift: { id: b.id }, oldTag: 'free', secondsLeft: 30 })
      vi.advanceTimersByTime(29_000)
      expect(await getArmed()).toMatchObject({ secondsLeft: 1 })
      vi.advanceTimersByTime(2_000)
      expect(await getArmed()).toBeNull()

      await send(admin, 'POST', `/admin/gifts/${a.id}/arm`, {})
      expect(await getArmed()).toMatchObject({ oldTag: 'retire' })
      await send(admin, 'DELETE', '/admin/arm')
      expect(await getArmed()).toBeNull()
    } finally {
      vi.useRealTimers()
    }
    await send(admin, 'POST', `/admin/gifts/${a.id}/retire`)
    expect((await send(admin, 'POST', `/admin/gifts/${a.id}/arm`, {})).status).toBe(409)
    expect((await send(admin, 'POST', '/admin/gifts/999999/arm', {})).status).toBe(404)
  })

  it('links a tag to a gift, and replaces it, retiring or freeing the old one', async () => {
    const [first, second, third, taken] = await newTags(4)
    await newGift(taken)
    const made = await makeGift()
    await send(admin, 'POST', `/admin/gifts/${made.id}/arm`, {})

    expect(await (await link(made.id, first.toUpperCase())).json()).toMatchObject({ gift: { publicId: first } })
    expect(await getArmed()).toBeNull()
    expect((await link(made.id, taken)).status).toBe(409)
    expect((await link(made.id, 'nope')).status).toBe(404)
    expect((await link(999999, second)).status).toBe(404)
    expect((await send(player, 'POST', '/scans', { publicId: first })).status).toBe(201)

    // The default retires the old tag: it does nothing from then on.
    expect((await link(made.id, second)).status).toBe(200)
    expect((await send(player, 'POST', '/scans', { publicId: first })).status).toBe(410)
    expect((await link(made.id, first)).status).toBe(409)
    expect((await send(admin, 'POST', '/admin/gifts', { publicId: first })).status).toBe(409)
    // Scans stay with the gift.
    expect(rows('xmas_scans', 'gift_id', made.id)).toBe(1)

    expect((await link(made.id, third, 'free')).status).toBe(200)
    expect((await tags()).find((t) => t.publicId === second)).toMatchObject({ assigned: false, retired: false })
    expect((await send(player, 'POST', '/scans', { publicId: second })).status).toBe(404)
  })

  it('retires a tag on its own, keeping its gift', async () => {
    const [id] = await newTags(1)
    const made = await newGift(id)
    await send(player, 'POST', '/scans', { publicId: id })
    expect((await send(admin, 'POST', `/admin/tags/${id}/retire`)).status).toBe(200)

    const after = await (await send(admin, 'GET', `/admin/gifts/${made.id}`)).json()
    expect(after).toMatchObject({ gift: { publicId: null, url: null, retired: false, boxId: made.boxId } })
    expect((await send(player, 'POST', '/scans', { publicId: id })).status).toBe(410)
    expect(await (await send(admin, 'GET', `/admin/tags/${id}`)).json()).toMatchObject({ retired: true, gift: null })
    expect(rows('xmas_scans', 'gift_id', made.id)).toBe(1)
    const mine = await (await send(player, 'GET', '/scans')).json() as { gifts: object[] }
    for (const g of mine.gifts) expect(Object.keys(g).sort()).toEqual(['firstScannedAt', 'lastScannedAt', 'opened', 'paper', 'ref'])
  })

  it('drops a deleted user\'s scans', () => {
    expect(userRepo.deleteUser(playerId)).toBe(true)
    const scans = new SqliteXmasRepository(db).listGifts()[0].scans
    expect(scans.filter((s) => s.userId === playerId)).toEqual([])
  })
})

describe('xmas broken-system page', () => {
  const { db, userRepo, sessionRepo } = setupTestDb()
  const repo = new SqliteXmasRepository(db)
  let app: Hono<AppEnv>
  let admin: string
  let player: string
  let playerId: number

  const send = (cookie: string, method: string, path: string, body?: unknown) =>
    app.request(path, {
      method,
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  const system = async () => (await send(player, 'GET', '/system')).json()

  beforeAll(() => {
    const owner = userRepo.upsert('owner@example.com', 'x')
    const user = userRepo.createUser('player@example.com', 'x', 'Sam')
    playerId = user.id
    admin = `sid=${createTestSession(sessionRepo, owner.id)}`
    player = `sid=${createTestSession(sessionRepo, user.id)}`
    app = new Hono<AppEnv>()
    app.use('/*', createSessionMiddleware(sessionRepo))
    app.route('/', createXmasRouter(repo, sessionRepo, new SqliteApiTokenRepository(db)))
  })

  it('requires auth', async () => {
    expect((await app.request('/system')).status).toBe(401)
  })

  it('sends nothing about any gift, and is the same whoever the gift is for', async () => {
    const [publicId] = repo.createTags(1)
    const before = await system()
    expect(Object.keys(before).sort()).toEqual(['goodAiName', 'lines', 'names', 'stage', 'systemName'])

    const made = repo.createGift(publicId, 'Zelda Hidden', 'a hidden kite', 'tartan stripes', {
      notes: 'under the stairs',
    })
    if (!made.ok) throw new Error(made.error)
    await send(player, 'POST', '/scans', { publicId })
    const after = await system()
    expect(after).toEqual(before)
    const text = JSON.stringify(after).toLowerCase()
    for (const secret of ['zelda', 'kite', 'stripes', 'stairs', made.gift.boxId, 'wrapped']) {
      expect(text).not.toContain(secret.toLowerCase())
    }
    repo.updateGift(made.gift.id, { recipient: 'Beckett' })
    expect(await system()).toEqual(before)
  })

  it('shows Dad and Mom for stored names, and flickers editable decoys that are never recipients', async () => {
    const stored = ['owner', 'Jonathan', 'Tiffany', 'mom', 'Lola'].map((name) => {
      const made = repo.createGift(null, name, null)
      if (!made.ok) throw new Error(made.error)
      return made.gift.recipient
    })
    expect(stored).toEqual(['Dad', 'Dad', 'Mom', 'Mom', 'Lola'])

    const { settings } = await (await send(admin, 'GET', '/admin/system')).json()
    expect((await system()).names).toEqual(expect.arrayContaining(['Dad', 'Hal', 'Mrs. Claus', '???']))
    const { recipients } = await (await send(admin, 'GET', '/admin/players')).json()
    expect(recipients).not.toContain('Hal')

    expect((await send(admin, 'PUT', '/admin/system', { ...settings, decoyNames: [] })).status).toBe(200)
    expect((await system()).names).toEqual(recipients.filter((n: string) => n !== 'Everyone'))

    // Settings saved before decoys existed take the default list.
    const { decoyNames, ...old } = settings
    repo.saveSystemSettings(old)
    expect(repo.getSystemSettings().decoyNames).toEqual(decoyNames)
    repo.saveSystemSettings(settings)
  })

  it('picks the stage by date, from 6 AM Eastern, and sends only its lines', async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    try {
      const at = async (iso: string) => {
        vi.setSystemTime(new Date(iso))
        // A session made at the faked time, so it has not expired.
        return (await send(`sid=${createTestSession(sessionRepo, playerId)}`, 'GET', '/system')).json()
      }
      expect((await at('2026-12-13T10:59:00Z')).stage).toBe(1)
      const failing = await at('2026-12-13T11:00:00Z')
      expect(failing.stage).toBe(2)
      expect(failing.lines).toContain('Still trying, {ai}? Adorable.')
      expect(failing.lines).not.toContain('{system} belongs to me now.')
      expect((await at('2026-12-21T12:00:00Z')).stage).toBe(3)
      for (const later of ['2026-12-25T11:00:00Z', '2026-12-26T12:00:00Z', '2027-06-01T12:00:00Z'])
        expect((await at(later)).stage).toBe(3)
    } finally {
      vi.useRealTimers()
    }
  })

  it('is restored by the admin switch only, on any date', async () => {
    const restore = (cookie: string, restored: unknown) => send(cookie, 'PUT', '/admin/restored', { restored })
    const { settings } = await (await send(admin, 'GET', '/admin/system')).json()
    expect(settings.restored).toBe(false)
    expect((await restore(player, true)).status).toBe(403)
    expect((await restore(admin, 'yes')).status).toBe(422)
    expect(repo.getSystemSettings().restored).toBe(false)

    expect(await (await restore(admin, true)).json()).toMatchObject({ stage: 4, settings: { restored: true } })
    vi.useFakeTimers({ toFake: ['Date'] })
    try {
      for (const iso of ['2026-12-01T12:00:00Z', '2026-12-26T12:00:00Z']) {
        vi.setSystemTime(new Date(iso))
        const cookie = `sid=${createTestSession(sessionRepo, playerId)}`
        expect(await (await send(cookie, 'GET', '/system')).json()).toMatchObject({ stage: 4, lines: [] })
      }
    } finally {
      vi.useRealTimers()
    }
    // Saving the form leaves the switch alone, whatever it sends.
    expect((await send(admin, 'PUT', '/admin/system', { ...settings, restored: false })).status).toBe(200)
    expect((await system()).stage).toBe(4)
    expect((await restore(admin, false)).status).toBe(200)
    expect((await system()).stage).not.toBe(4)

    // A form loaded before the change still sends a stage 4 date: saved, and dropped.
    const old = { ...settings, restored: true, stageDates: { ...settings.stageDates, restored: '2026-01-01' } }
    expect((await send(admin, 'PUT', '/admin/system', old)).status).toBe(200)
    expect(repo.getSystemSettings()).toMatchObject({ restored: false, stageDates: settings.stageDates })
    expect(repo.getSystemSettings().stageDates).not.toHaveProperty('restored')
    expect((await system()).stage).not.toBe(4)
  })

  it('lets the admin edit the settings and preview any stage', async () => {
    const { settings } = await (await send(admin, 'GET', '/admin/system')).json()
    expect(settings.systemName).toBe('GIFTNET')
    const changed = { ...settings, systemName: 'SLEIGHWARE', lines: { 1: [], 2: [], 3: ['Mine now.'] } }
    expect((await send(admin, 'PUT', '/admin/system', changed)).status).toBe(200)
    expect((await system()).systemName).toBe('SLEIGHWARE')
    expect(await (await send(admin, 'GET', '/admin/system/preview/3')).json()).toMatchObject({
      stage: 3,
      lines: ['Mine now.'],
    })
    expect((await send(admin, 'GET', '/admin/system/preview/5')).status).toBe(404)
    // Previewing stage 4 restores nothing.
    expect(await (await send(admin, 'GET', '/admin/system/preview/4')).json()).toMatchObject({ stage: 4, lines: [] })
    expect(repo.getSystemSettings().restored).toBe(false)

    const backwards = { ...changed, stageDates: { failing: '2026-12-20', takeover: '2026-12-13' } }
    expect((await send(admin, 'PUT', '/admin/system', backwards)).status).toBe(422)
    expect((await send(admin, 'PUT', '/admin/system', { ...changed, goodAiName: ' ' })).status).toBe(422)
  })
})
