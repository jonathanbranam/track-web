import { beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { Hono } from 'hono'
import { setupTestDb, createTestSession } from '../test-utils/db'
import { SqliteXmasRepository } from '../repositories/sqlite/xmas.repository'
import { SqliteApiTokenRepository } from '../repositories/sqlite/apiToken.repository'
import { createXmasRouter } from './xmas'
import { createSessionMiddleware } from '../middleware/auth'
import type { XmasGift } from '../repositories/interfaces'
import type { AppEnv } from '../types'

describe('whose turn in present opening', () => {
  const { db, userRepo, sessionRepo, socialRepo } = setupTestDb()
  const repo = new SqliteXmasRepository(db)
  let app: Hono<AppEnv>
  let admin: string, kim: string, sam: string
  let kimId: number
  let gifts: Record<string, XmasGift>

  const send = async (cookie: string, method: string, path: string, body?: unknown) => {
    const res = await app.request(path, {
      method,
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
    return { status: res.status, body: (await res.json()) as any }
  }
  const box = (name: string) => gifts[name].boxId.toUpperCase()
  const open = (name: string, cookie = kim) => send(cookie, 'POST', `/presents/box/${gifts[name].boxId}/open`, {})
  const unopen = (name: string) => send(kim, 'DELETE', `/presents/box/${gifts[name].boxId}/open`)
  const board = async () => (await send(admin, 'GET', '/admin/terminal/board')).body
  const phone = async (cookie: string, query = '') => (await send(cookie, 'GET', `/presents${query}`)).body.turns
  const boxes = (turn: any) => turn.items.flat().map((p: any) => p.boxId)

  beforeAll(() => {
    userRepo.upsert('owner@example.com', 'x')
    const ids = ['Kim', 'Sam'].map((n) => userRepo.createUser(`${n}@example.com`, 'x', n).id)
    kimId = ids[0]
    const group = socialRepo.createGroup('Branams', null, 1)
    for (const id of ids) socialRepo.addMember(group.id, id)
    ;[admin, kim, sam] = [1, ...ids].map((id) => `sid=${createTestSession(sessionRepo, id)}`)
    app = new Hono<AppEnv>()
    app.use('/*', createSessionMiddleware(sessionRepo))
    app.route('/', createXmasRouter(repo, sessionRepo, new SqliteApiTokenRepository(db)))
  })

  beforeEach(async () => {
    for (const gift of repo.listGifts()) repo.deleteGift(gift.id)
    repo.saveTurnOrder([])
    repo.saveTurnRound(null)
    const make = (name: string, recipient: string) => {
      const made = repo.createGift(null, recipient, 'SECRET', `${name} paper`, { status: 'wrapped', size: 'M', notes: 'SECRET' })
      if (!made.ok) throw new Error(made.error)
      return made.gift
    }
    gifts = Object.fromEntries(
      ([['kim1', 'Kim'], ['kim2', 'Kim'], ['sam1', 'Sam'], ['sam2', 'Sam'], ['dad1', 'Dad'], ['dad2', 'Dad']] as const).map(([n, who]) => [n, make(n, who)])
    )
    await send(admin, 'PUT', '/admin/phase', { phase: 'opening' })
  })

  it('lets the admin alone set the order, and it lasts through a save of the other settings', async () => {
    const order = async () => (await send(admin, 'GET', '/admin/opening')).body.order
    expect(await order()).toEqual(['Kim', 'Sam', 'Dad', 'Beckett', 'Lola'])
    expect((await send(kim, 'PUT', '/admin/opening/order', { names: ['Sam'] })).status).toBe(403)
    // Someone not named comes after; someone unknown is left out.
    const saved = await send(admin, 'PUT', '/admin/opening/order', { names: ['Lola', 'Sam', 'Nobody', 'sam'] })
    expect(saved.body.order).toEqual(['Lola', 'Sam', 'Kim', 'Dad', 'Beckett'])
    expect((await send(admin, 'PUT', '/admin/opening/order', { names: 'Sam' })).status).toBe(422)

    await open('sam1', sam)
    const round = repo.getTurnRound()
    const { settings } = (await send(admin, 'GET', '/admin/system')).body
    expect(settings).not.toHaveProperty('turnOrder')
    expect(settings).not.toHaveProperty('turnRound')
    const { phase: _, theme: __, restored: ___, ...form } = settings
    // A stale copy sent along with the form is not taken either.
    expect((await send(admin, 'PUT', '/admin/system', { ...form, turnRound: { stale: true } })).status).toBe(200)
    expect(repo.getTurnRound()).toEqual(round)
    expect(round!.opened).toEqual([gifts.sam1.id])
    expect(await order()).toEqual(['Lola', 'Sam', 'Kim', 'Dad', 'Beckett'])
  })

  it('tells the Terminal, the admin and each phone the same, following every opening', async () => {
    const first = await board()
    expect(first.opening.next[0]).toMatchObject({ name: 'Kim', more: false })
    expect(boxes(first.opening.next[0])).toEqual([box('kim1')])
    expect((await send(admin, 'GET', '/admin/opening')).body.turns).toEqual(first.opening.next)
    expect(await phone(kim)).toMatchObject({ now: 'Kim', mine: { when: 'now' } })
    expect(await phone(sam)).toMatchObject({ now: 'Kim', mine: { when: 'next' } })
    expect(await phone(admin)).toMatchObject({ now: 'Kim', mine: { when: 'later' } })
    expect(await phone(admin, `?viewAs=${kimId}`)).toEqual(await phone(kim))

    // Another of their own counts just as well.
    await open('kim2')
    expect(await phone(sam)).toMatchObject({ now: 'Sam', mine: { when: 'now' } })
    expect(await phone(kim)).toMatchObject({ now: 'Sam', mine: { when: 'later' } })
    expect(boxes((await phone(kim)).mine)).toEqual([box('kim1')])
    await unopen('kim2')
    expect(await phone(kim)).toMatchObject({ now: 'Kim', mine: { when: 'now' } })
  })

  it("is everyone's turn in a set, and says what a next one waits for", async () => {
    repo.updateGift(gifts.kim1.id, { openWith: [gifts.sam1.id] })
    db.prepare('UPDATE xmas_gifts SET open_after = ? WHERE id = ?').run(gifts.kim1.id, gifts.dad1.id)
    for (const cookie of [kim, sam]) {
      const { mine } = await phone(cookie)
      expect(mine).toMatchObject({ when: 'now', more: false })
      expect(boxes(mine)).toEqual([box('kim1'), box('sam1')])
    }
    const { mine } = await phone(admin)
    expect(mine.items).toMatchObject([[{ boxId: box('dad1'), waitsFor: { boxId: box('kim1'), name: 'Kim' } }]])
  })

  it("gives someone with none left Everyone's, once it is next", async () => {
    for (const name of ['kim1', 'kim2', 'sam1', 'sam2', 'dad1']) await open(name)
    repo.updateGift(gifts.dad2.id, { recipient: 'Everyone' })
    expect(await phone(kim)).toMatchObject({ now: 'Everyone', mine: { when: 'now' } })
    await open('dad2')
    expect(await phone(kim)).toBeNull()
    expect((await board()).opening.next).toEqual([])
  })

  it('says nothing outside present opening, and never what a gift is', async () => {
    for (const text of [await board(), await phone(kim), (await send(admin, 'GET', '/admin/opening')).body]) {
      expect(JSON.stringify(text)).not.toContain('SECRET')
    }
    await open('kim1')
    for (const phase of ['prelaunch', 'live']) {
      await send(admin, 'PUT', '/admin/phase', { phase })
      expect(JSON.stringify(await board())).not.toContain(box('kim2'))
      expect(await phone(kim)).toBeUndefined()
      const all = (await send(admin, 'GET', '/admin/opening')).body
      expect(all.turns).toEqual([])
      expect(all.order).toHaveLength(5)
      // A rehearsal's round does not come back.
      expect(repo.getTurnRound()).toBeNull()
    }
  })
})
