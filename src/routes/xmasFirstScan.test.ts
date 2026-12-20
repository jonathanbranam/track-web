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

describe('first to scan', () => {
  let db: Database.Database
  let app: Hono<AppEnv>
  let repo: SqliteXmasRepository
  let admin: string
  let sam: string
  let kit: string
  let samId: number
  let kitId: number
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
    ;[samId, kitId] = ids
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
  const create = async (rounds: unknown[] = [{ clue: 'Where it is cold', tag: ornament, hints: ['HINTONE', 'HINTTWO'] }]) =>
    (await json('POST', GAMES, { kind: 'first-scan', title: 'Race', text: 'Go', settings: { rounds } })).game
  const two = () =>
    create([
      { clue: 'CLUEONE', tag: ornament },
      { clue: 'CLUETWO', tag: clue, hints: ['HINTTWO'] },
    ])
  const start = async (id: number) => {
    await send('PUT', ADMIN, { on: true })
    await send('POST', `${GAMES}/${id}/start`)
    await send('POST', `${GAMES}/${id}/start-now`)
  }
  const nextRound = (id: number, step: number) => json('POST', `${GAMES}/${id}/advance`, { step })
  const scan = (cookie = sam, tag = ornament) => json('POST', '/api/xmas/play/scan', { publicId: tag }, cookie)
  const view = async (cookie = sam) => (await json('GET', '/api/xmas/play', undefined, cookie)).data
  const status = async (id: number) => (await json('GET', `${GAMES}/${id}`)).game.status

  it('counts nothing before a round starts', async () => {
    const game = await create()
    await start(game.id)
    expect(await view()).toMatchObject({ phase: 'ready', number: 0, clue: null, hints: [] })
    expect(await scan()).toEqual({ counted: false })
    await nextRound(game.id, 0)
    expect(await view()).toMatchObject({ phase: 'open', number: 1, clue: 'Where it is cold', winner: null })
  })

  it('gives two right scans at once one winner, and tells a late one who it was', async () => {
    const game = await create()
    await start(game.id)
    await nextRound(game.id, 0)
    const answers = await Promise.all([scan(sam), scan(kit)])
    expect(answers.map((a) => a.result).sort()).toEqual(['found', 'right'])
    expect(await status(game.id)).toBe('solved')
    expect(await view()).toMatchObject({ phase: 'found', winner: 'Sam', scores: [{ name: 'Sam', points: 1 }, { name: 'Kit', points: 0 }] })
    expect(await scan(kit)).toMatchObject({ counted: true, result: 'found', game: { data: { winner: 'Sam' } } })
    expect(repo.finale.listActions(game.id)).toHaveLength(1)
  })

  it('plays several rounds, each started from the Remote', async () => {
    const game = await two()
    await start(game.id)
    await nextRound(game.id, 0)
    // Another of this game's items says "not this one" and changes nothing.
    expect(await scan(sam, clue)).toMatchObject({ result: 'wrong', game: { data: { phase: 'open', winner: null } } })
    expect(await scan(sam, other)).toEqual({ counted: false })
    // A round in play is not moved on from under the players.
    await nextRound(game.id, 1)
    expect(await view()).toMatchObject({ number: 1 })
    await scan(kit)
    expect(await view()).toMatchObject({ phase: 'found', winner: 'Kit', scores: null })
    expect(await scan(sam, clue)).toEqual({ counted: false })
    await nextRound(game.id, 1)
    await nextRound(game.id, 1)
    expect(await view()).toMatchObject({ number: 2, phase: 'open', clue: 'CLUETWO' })
    expect(await scan(sam, ornament)).toMatchObject({ result: 'wrong' })
    expect(await scan(kit, clue)).toMatchObject({ result: 'right', game: { solved: true } })
    expect(await view()).toMatchObject({ scores: [{ name: 'Kit', points: 2 }, { name: 'Sam', points: 0 }] })
  })

  it('shows hints one at a time and skips a round', async () => {
    const game = await two()
    await start(game.id)
    await nextRound(game.id, 0)
    await send('POST', `${GAMES}/${game.id}/skip-round`, { step: 1 })
    expect(await view()).toMatchObject({ phase: 'skipped', winner: null })
    expect(await scan()).toEqual({ counted: false })
    await nextRound(game.id, 1)
    const hint = () => json('POST', `${GAMES}/${game.id}/hint`, { step: 2, shown: 0 })
    expect((await hint()).first).toMatchObject({ hints: ['HINTTWO'], nextHint: null })
    expect((await hint()).first.hints).toEqual(['HINTTWO'])
    expect(await view()).toMatchObject({ hints: ['HINTTWO'] })
    await send('POST', `${GAMES}/${game.id}/skip-round`, { step: 2 })
    expect(await status(game.id)).toBe('solved')
    await send('POST', `${GAMES}/${game.id}/restart`)
    await send('POST', `${GAMES}/${game.id}/start-now`)
    expect(await view()).toMatchObject({ phase: 'ready', hints: [] })
  })

  it('tells the TV and phones no tag, later clue or hint not yet shown', async () => {
    const game = await create([
      { clue: 'CLUEONE', tag: present, hints: ['HINTONE', 'HINTTWO'] },
      { clue: 'CLUETWO', tag: clue },
    ])
    await start(game.id)
    const all = async (...extra: unknown[]) => JSON.stringify([...extra, await view(kit), tvFinale(repo)])
    const secrets = [present, clue, 'SECRETNOTE', 'CLUETWO', 'HINTONE', 'HINTTWO']
    let seen = await all()
    for (const secret of [...secrets, 'CLUEONE']) expect(seen).not.toContain(secret)
    await nextRound(game.id, 0)
    seen = await all(await scan(sam, clue))
    for (const secret of secrets) expect(seen).not.toContain(secret)
    await send('POST', `${GAMES}/${game.id}/hint`, { step: 1, shown: 0 })
    seen = await all(await scan(sam, present))
    expect(seen).toContain('HINTONE')
    for (const secret of secrets.filter((s) => s !== 'HINTONE')) expect(seen).not.toContain(secret)
  })

  it('refuses a tag used twice or unknown, and never offers its blank tags as free', async () => {
    const bad = async (rounds: unknown[]) => (await send('POST', GAMES, { kind: 'first-scan', title: 'x', settings: { rounds } })).status
    expect(await bad([])).toBe(422)
    expect(await bad([{ clue: 'a', tag: 'nope' }])).toBe(422)
    expect(await bad([{ clue: 'a', tag: ornament }, { clue: 'b', tag: ornament }])).toBe(422)
    await create()
    expect(repo.getTag(ornament)).toMatchObject({ game: true })
    expect(repo.finale.usesTag(ornament)).toBe(true)
    expect(repo.nextUnwrittenTag()).toBe(other)
  })
})
