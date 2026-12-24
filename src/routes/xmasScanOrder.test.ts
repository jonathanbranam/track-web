import { beforeEach, describe, expect, it } from 'vitest'
import { Hono } from 'hono'
import Database from 'better-sqlite3'
import { migrate } from '../db'
import { createTestSession } from '../test-utils/db'
import { SqliteXmasRepository } from '../repositories/sqlite/xmas.repository'
import { SqliteApiTokenRepository } from '../repositories/sqlite/apiToken.repository'
import { SqliteSessionRepository } from '../repositories/sqlite/session.repository'
import { SqliteSocialRepository } from '../repositories/sqlite/social.repository'
import { SqliteUserRepository } from '../repositories/sqlite/user.repository'
import { createXmasRouter } from './xmas'
import { createXmasTerminalRouter } from './xmasTerminal'
import { tvFinale } from './xmasFinalePlay'
import { createAuthMiddleware } from '../middleware/auth'
import type { AppEnv } from '../types'

const ADMIN = '/api/xmas/admin/finale'
const GAMES = `${ADMIN}/games`

describe('scan in order', () => {
  let db: Database.Database
  let app: Hono<AppEnv>
  let repo: SqliteXmasRepository
  let admin: string
  let sam: string
  let kit: string
  /** A present, a place-clue tag, a blank tag (an ornament) and another. */
  let present: string
  let clue: string
  let ornament: string
  let other: string

  beforeEach(() => {
    db = new Database(':memory:')
    db.pragma('foreign_keys = ON')
    migrate(db)
    const users = new SqliteUserRepository(db)
    users.upsert('owner@example.com', 'x')
    const ids = ['Sam', 'Kit'].map((name) => users.createUser(`${name}@example.com`, 'x', name).id)
    const social = new SqliteSocialRepository(db)
    const group = social.createGroup('Branams', null, 1)
    for (const id of ids) social.addMember(group.id, id)
    const sessions = new SqliteSessionRepository(db)
    ;[admin, sam, kit] = [1, ...ids].map((id) => `sid=${createTestSession(sessions, id)}`)
    repo = new SqliteXmasRepository(db)
    const tokens = new SqliteApiTokenRepository(db)
    app = new Hono<AppEnv>()
    app.route('/api/xmas', createXmasTerminalRouter(repo))
    app.use('/api/xmas/*', createAuthMiddleware(tokens, sessions))
    app.route('/api/xmas', createXmasRouter(repo, sessions, tokens))
    ;[present, ornament, other] = repo.createTags(3)
    repo.createGift(present, 'Sam', 'SECRETNOTE', null)
    clue = repo.createClueTag()
  })

  const send = (method: string, path: string, body?: unknown, cookie = admin) =>
    app.request(path, {
      method,
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  const json = async (method: string, path: string, body?: unknown, cookie = admin) =>
    (await send(method, path, body, cookie)).json() as Promise<any>
  const items = (...tags: string[]) => ({ items: tags.map((tag, i) => ({ tag, label: `LABEL${i}` })) })
  const create = async (...tags: string[]) =>
    (await json('POST', GAMES, { kind: 'scan-order', title: 'In order', text: 'Go', settings: items(...tags) })).game
  const start = async (id: number) => {
    await send('PUT', ADMIN, { on: true })
    await send('POST', `${GAMES}/${id}/start`)
    await send('POST', `${GAMES}/${id}/start-now`)
  }
  const scan = (tag: string, cookie = sam) => json('POST', '/api/xmas/play/scan', { publicId: tag }, cookie)
  const state = async () => (await json('GET', '/api/xmas/play', undefined, sam)).data
  const status = async (id: number) => (await json('GET', `${GAMES}/${id}`)).game.status
  const actions = (id: number) => repo.finale.listActions(id).length

  it('is finished by different players scanning a present, a clue tag and a blank tag in order', async () => {
    const game = await create(present, clue, ornament)
    await start(game.id)
    expect(await scan(present)).toMatchObject({ counted: true, result: 'right' })
    expect(await scan(clue, kit)).toMatchObject({ result: 'right' })
    expect(await state()).toMatchObject({ total: 3, right: 2, tries: 1, last: { name: 'Kit', result: 'right' } })
    expect(await scan(ornament, kit)).toMatchObject({ result: 'right', game: { solved: true } })
    expect(await status(game.id)).toBe('solved')
    // The present is on the player's list, as after any scan.
    expect((await json('GET', '/api/xmas/scans', undefined, sam)).gifts).toHaveLength(1)
  })

  it('names the system it restores, which the TV draws MEMORY by', async () => {
    const game = (await json('POST', GAMES, { kind: 'scan-order', title: 'Memory', settings: { ...items(present, clue), system: 'MEMORY' } })).game
    await start(game.id)
    expect(await state()).toMatchObject({ system: 'MEMORY' })
  })

  it('goes dark on a wrong item, and ignores a repeat of the one just accepted', async () => {
    const game = await create(present, clue, ornament)
    await start(game.id)
    await scan(present)
    // At the same moment, by two people, and then a reload.
    const both = await Promise.all([scan(clue), scan(clue, kit)])
    expect(both.map((r) => r.result).sort()).toEqual(['repeat', 'right'])
    expect(await scan(clue)).toMatchObject({ result: 'repeat' })
    expect(await state()).toMatchObject({ right: 2, tries: 1 })
    expect(actions(game.id)).toBe(2)

    expect(await scan(present, kit)).toMatchObject({ result: 'wrong' })
    expect(await state()).toMatchObject({ right: 0, tries: 2, last: { name: 'Kit', result: 'wrong' } })
    expect(await scan(present)).toMatchObject({ result: 'right' })
  })

  it('leaves other tags alone', async () => {
    const game = await create(clue, ornament)
    await start(game.id)
    await scan(clue)
    expect(await scan(other)).toEqual({ counted: false })
    expect(await scan(present)).toEqual({ counted: false })
    expect(await state()).toMatchObject({ right: 1 })
  })

  it('counts nothing unless the game is running on the screen, and its own tags say there is nothing', async () => {
    const game = await create(present, clue, ornament)
    expect((await send('POST', '/api/xmas/play/scan', { publicId: ornament }, sam)).status).toBe(404)
    await send('PUT', ADMIN, { on: true })
    expect(await scan(ornament)).toEqual({ counted: false })
    await start(game.id)
    await send('POST', `${ADMIN}/board`)
    expect(await scan(present)).toEqual({ counted: false })
    expect(actions(game.id)).toBe(0)

    for (const res of [
      await send('POST', '/api/xmas/scans', { publicId: ornament }, sam),
      await send('GET', `/api/xmas/presents/tag/${ornament}`, undefined, sam),
    ]) {
      expect(res.status).toBe(404)
      expect(await res.json()).toEqual({ error: 'There is nothing here right now', idle: true })
    }
    expect(await json('POST', `/api/xmas/clue-tags/${clue}`, undefined, sam)).toEqual({ result: 'early', message: 'There is nothing here right now.' })
    expect((await send('POST', '/api/xmas/scans', { publicId: present }, sam)).status).toBe(201)
  })

  it('keeps two games apart', async () => {
    const first = await create(clue, ornament)
    const second = await create(ornament, clue)
    await start(first.id)
    await scan(clue)
    await scan(ornament)
    await send('POST', `${GAMES}/${second.id}/start`)
    await send('POST', `${GAMES}/${second.id}/start-now`)
    expect(await state()).toMatchObject({ right: 0, tries: 1, last: null })
    expect(await scan(ornament)).toMatchObject({ result: 'right' })
    expect(await status(first.id)).toBe('solved')
    expect(actions(first.id)).toBe(2)
  })

  it('refuses unknown, retired, repeated or too few tags', async () => {
    repo.setRetired(other, true)
    for (const tags of [[clue, 'nope'], [clue, other], [clue, clue], [clue]]) {
      const res = await send('POST', GAMES, { kind: 'scan-order', title: 'x', settings: items(...tags) })
      expect(res.status).toBe(422)
    }
    expect((await send('POST', GAMES, { kind: 'scan-order', title: 'x', settings: items(clue.toUpperCase(), present) })).status).toBe(201)
  })

  it('never offers a blank tag of a game as free', async () => {
    const written = repo.createClueTag()
    await create(ornament, clue)
    expect(repo.getTag(ornament)).toMatchObject({ game: true, assigned: false })
    expect(repo.nextUnwrittenTag()).toBe(other)
    expect(repo.nextUnwrittenClueTag()).toBe(written)
    expect((await send('POST', '/api/xmas/admin/gifts', { publicId: ornament })).status).toBe(409)
    repo.deleteBlankTags()
    expect(repo.getTag(ornament)).not.toBeNull()
    expect(repo.getTag(other)).toBeNull()
  })

  it('is marked, started over and finished from the Remote', async () => {
    const game = await create(clue, ornament, present)
    await start(game.id)
    expect((await json('GET', ADMIN)).scan).toEqual({ right: 0, total: 3, tries: 1, next: 'LABEL0', decoys: [] })
    const mark = (right: number) => send('POST', `${GAMES}/${game.id}/mark`, { right })
    await mark(0)
    await mark(0)
    expect(await state()).toMatchObject({ right: 1, last: { name: null, result: 'right' } })
    await send('POST', `${GAMES}/${game.id}/restart`)
    await send('POST', `${GAMES}/${game.id}/start-now`)
    expect(await state()).toMatchObject({ right: 0, last: null })
    await send('POST', `${GAMES}/${game.id}/finish`)
    expect(await state()).toMatchObject({ right: 3 })
    await send('POST', `${GAMES}/${game.id}/restart`)
    await send('POST', `${GAMES}/${game.id}/start-now`)
    for (const n of [0, 1, 2]) await mark(n)
    expect(await status(game.id)).toBe('solved')
  })

  it('tells the TV and phones no tag, label or next item', async () => {
    const game = await create(present, clue, ornament)
    await start(game.id)
    const answer = await scan(present)
    const wrong = await scan(ornament)
    const seen = [answer, wrong, await json('GET', '/api/xmas/play', undefined, sam)]
    const tv = tvFinale(repo)
    for (const body of [...seen, tv]) {
      const text = JSON.stringify(body)
      for (const secret of [present, clue, ornament, 'LABEL', 'SECRETNOTE']) expect(text).not.toContain(secret)
    }
    expect(Object.keys((tv as any).data).sort()).toEqual(['elf', 'last', 'right', 'text', 'total', 'tries'])
  })

  describe('wrong ones', () => {
    /** Two right ones, and the ornament and `other` as wrong ones, only the first with a line. */
    const decoyed = async () =>
      (await json('POST', GAMES, {
        kind: 'scan-order',
        title: 'In order',
        settings: { ...items(present, clue), decoys: [{ tag: ornament, label: 'BADONE', rudy: 'SPECIAL LINE' }, { tag: other, label: 'BADTWO' }] },
      })).game
    const onTv = () => (tvFinale(repo) as any).data
    const phone = () => json('GET', '/api/xmas/play', undefined, sam)

    it('puts the lights out and counts the try, with his line on the TV only', async () => {
      const game = await decoyed()
      await start(game.id)
      await scan(present)
      const answer = await scan(ornament, kit)
      expect(answer).toMatchObject({ counted: true, result: 'wrong' })
      expect(onTv()).toMatchObject({ total: 2, right: 0, tries: 2, laugh: 'SPECIAL LINE' })
      expect(await state()).toMatchObject({ total: 2, right: 0, tries: 2, last: { name: 'Kit', result: 'wrong' } })
      expect(JSON.stringify([answer, await phone()])).not.toContain('SPECIAL')
      // Without a line, it is any wrong scan; so is one of the right ones.
      await scan(other)
      expect(onTv()).toMatchObject({ tries: 3 })
      expect(onTv()).not.toHaveProperty('laugh')
      await scan(ornament)
      await scan(clue)
      expect(onTv()).not.toHaveProperty('laugh')
    })

    it('is solved without them, after which they answer as the others do', async () => {
      const game = await decoyed()
      await start(game.id)
      await scan(present)
      expect(await scan(clue)).toMatchObject({ result: 'right', game: { solved: true } })
      expect(await scan(ornament)).toEqual(await scan(clue))
      expect(onTv()).toMatchObject({ total: 2, right: 2 })
    })

    it('says nothing of them to the TV or a phone', async () => {
      const game = await decoyed()
      await start(game.id)
      const bodies = [await scan(present), await phone(), tvFinale(repo), await scan(other), await phone(), tvFinale(repo)]
      const text = JSON.stringify(bodies)
      for (const secret of [ornament, other, 'BADONE', 'BADTWO', 'SPECIAL', 'decoy']) expect(text).not.toContain(secret)
    })

    it('shows the admin their labels', async () => {
      const game = await decoyed()
      await start(game.id)
      expect((await json('GET', ADMIN)).scan).toEqual({ right: 0, total: 2, tries: 1, next: 'LABEL0', decoys: ['BADONE', 'BADTWO'] })
      // Saving other things of the game keeps them.
      await send('POST', `${GAMES}/${game.id}/restart`)
      await send('POST', `${ADMIN}/reset`)
      await send('PUT', `${GAMES}/${game.id}`, { text: 'New words' })
      expect((await json('GET', `${GAMES}/${game.id}`)).game.settings.decoys).toHaveLength(2)
    })

    it('takes only known tags, each used once in the game, and never offers them as blank', async () => {
      const post = (decoys: { tag: string; label: string }[]) => send('POST', GAMES, { kind: 'scan-order', title: 'x', settings: { ...items(present, clue), decoys } })
      for (const tags of [['nope'], [clue], [ornament, ornament]]) {
        expect((await post(tags.map((tag) => ({ tag, label: 'x' })))).status).toBe(422)
      }
      expect((await post([{ tag: ornament, label: 'x' }])).status).toBe(201)
      expect(repo.getTag(ornament)).toMatchObject({ game: true })
      expect(repo.nextUnwrittenTag()).toBe(other)
      expect(repo.finale.usesTag(ornament)).toBe(true)
      repo.deleteBlankTags()
      expect(repo.getTag(ornament)).not.toBeNull()
    })
  })
})
