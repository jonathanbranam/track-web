import { mkdtempSync, rmSync, writeFileSync } from 'fs'
import { tmpdir } from 'os'
import { join } from 'path'
import { afterAll, beforeEach, describe, expect, it } from 'vitest'
import { Hono } from 'hono'
import Database from 'better-sqlite3'
import { migrate } from '../db'
import { createTestSession } from '../test-utils/db'
import { SqliteXmasRepository } from '../repositories/sqlite/xmas.repository'
import { SqliteApiTokenRepository } from '../repositories/sqlite/apiToken.repository'
import { SqliteSessionRepository } from '../repositories/sqlite/session.repository'
import { SqliteUserRepository } from '../repositories/sqlite/user.repository'
import { createXmasRouter } from './xmas'
import { createAuthMiddleware } from '../middleware/auth'
import type { AppEnv } from '../types'
import { load } from '../../scripts/xmas-finale/run'
import { presents } from '../../scripts/xmas-finale/presentsRun'

describe('presents', () => {
  const dir = mkdtempSync(join(tmpdir(), 'finale-presents-'))
  afterAll(() => rmSync(dir, { recursive: true }))

  let repo: SqliteXmasRepository
  let app: Hono<AppEnv>
  let cookie: string
  let writes: string[]
  let lines: string[]
  let ids: { sam: number; kit: number }
  let sam: { id: number; boxId: string }
  let kit: { id: number; boxId: string }

  // Nothing leaves the process: login is answered here, the rest by the app.
  const fetchFn = async (url: URL, init: RequestInit) => {
    if (url.pathname === '/api/auth/login') return new Response('{}', { headers: { 'Set-Cookie': `${cookie}; Path=/` } })
    if (init.method !== 'GET') writes.push(`${init.method} ${url.pathname}`)
    return app.request(url.pathname + url.search, init)
  }
  const login = { EMAIL: 'owner@example.com', PASSWORD: 'secret' }

  const admin = async (method: string, path: string, body?: unknown) => {
    const res = await app.request(`/api/xmas/admin/${path}`, {
      method,
      headers: { Cookie: cookie, 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
    expect(res.ok, `${method} ${path}: ${res.status}`).toBe(true)
    return res.json() as Promise<any>
  }

  beforeEach(async () => {
    const db = new Database(':memory:')
    db.pragma('foreign_keys = ON')
    migrate(db)
    const users = new SqliteUserRepository(db)
    for (const name of ['owner', 'Sam', 'Kit']) users.upsert(`${name}@example.com`, 'x')
    ids = { sam: 2, kit: 3 }
    db.prepare("INSERT INTO groups (id, name, created_by_user_id) VALUES (1, 'Branams', 1)").run()
    // With no display name, each goes by the start of their email.
    for (const id of [ids.sam, ids.kit]) db.prepare('INSERT INTO group_members (group_id, user_id) VALUES (1, ?)').run(id)
    const sessions = new SqliteSessionRepository(db)
    cookie = `sid=${createTestSession(sessions, 1)}`
    repo = new SqliteXmasRepository(db)
    const tokens = new SqliteApiTokenRepository(db)
    app = new Hono<AppEnv>()
    app.use('/api/xmas/*', createAuthMiddleware(tokens, sessions))
    app.route('/api/xmas', createXmasRouter(repo, sessions, tokens))
    writes = []
    await load([], login, fetchFn, () => {})
    const gift = async (recipient: string) => (await admin('POST', 'gifts', { recipient })).gift
    sam = await gift('Sam')
    kit = await gift('Kit')
    writes = []
    lines = []
  })

  const file = (change: (list: any[]) => void = () => {}, puzzle = 'Finale') => {
    const list = [
      { player: 'Sam', gift: sam.id, box: sam.boxId, paper: 'striped' },
      { player: 'kit', gift: kit.id, box: kit.boxId.toLowerCase(), paper: 'gold' },
    ]
    change(list)
    const path = join(dir, 'presents.json')
    writeFileSync(path, JSON.stringify({ puzzle, presents: list }))
    return path
  }
  const run = (path: string, ...args: string[]) => presents(['--presents', path, ...args], login, fetchFn, (l) => lines.push(l))
  const clues = () => repo.game.listClues()
  // A new database already has one story puzzle of its own.
  const puzzles = () => repo.mysteries.list().filter((p) => p.name === 'Finale')
  const memory = () => repo.finale.listGames().find((g) => g.title === 'Memory modules')!
  const text = (box: string, paper: string) => `This one's yours! It's box ${box}, the one in ${paper} paper. Open it now! -ELF`

  it('writes nothing on a dry run, and prints each text in full', async () => {
    const settings = memory().settings
    await run(file())
    expect(writes).toEqual([])
    expect([clues(), puzzles()]).toEqual([[], []])
    expect(memory().settings).toEqual(settings)
    const out = lines.join('\n')
    expect(out).toMatch(/DRY RUN[\s\S]*would add: story puzzle "Finale"/)
    expect(out).toContain(`Sam's text: ${text(sam.boxId, 'striped')}`)
    expect(out).toContain(`Kit's text: ${text(kit.boxId, 'gold')}`)
    expect(out).toContain('would set: "Memory modules" marks "Finale"')
    expect([lines[0], lines.at(-1)]).toEqual(['Switches before: finale off, restore off.', 'Switches after: finale off, restore off.'])
  })

  it('writes, keeps the other settings, and a second run changes nothing', async () => {
    const before = memory().settings
    await run(file(), '--write')
    const [puzzle] = puzzles()
    expect(puzzle).toMatchObject({ name: 'Finale', solution: { type: 'admin' } })
    expect(repo.mysteries.listSolves().filter((s) => s.mysteryId === puzzle.id)).toEqual([])
    expect(memory().settings).toEqual({ ...before, marksPuzzle: puzzle.id })
    expect(clues()).toMatchObject([
      { kind: 'gift', label: 'Finale: Sam', text: null, giftId: sam.id, opensAfter: { type: 'mystery', id: puzzle.id, everyone: true }, texts: [{ userId: ids.sam, text: text(sam.boxId, 'striped') }] },
      { kind: 'gift', label: 'Finale: Kit', text: null, giftId: kit.id, texts: [{ userId: ids.kit, text: text(kit.boxId, 'gold') }] },
    ])

    writes = []
    await run(file(), '--write')
    expect(writes).toEqual([])
    expect(puzzles()).toHaveLength(1)
    expect(clues()).toHaveLength(2)

    // A paper corrected in the file is put right, and nothing else is written.
    await run(file((l) => (l[1].paper = 'silver')), '--write')
    expect(writes).toEqual([`PUT /api/xmas/admin/game/clues/${clues()[1].id}`])
    expect(clues()[1].texts[0].text).toBe(text(kit.boxId, 'silver'))
  })

  it('leaves alone a box that has another clue', async () => {
    await admin('POST', 'game/clues', { kind: 'gift', label: 'By hand', boxId: sam.boxId, text: 'Mine' })
    const [mine] = clues()
    writes = []
    await run(file(), '--write')
    expect(clues()[0]).toEqual(mine)
    expect(clues().map((c) => c.label)).toEqual(['By hand', 'Finale: Kit'])
    expect(lines.join('\n')).toContain(`left alone: box ${sam.boxId} already has another clue (${mine.id} "By hand")`)
  })

  it.each<[string, (list: any[]) => void, () => RegExp]>([
    ['a player not in the family', (l) => (l[0].player = 'Pat'), () => /Pat is not in the family list/],
    ['an unknown box', (l) => (l[0].box = 'ZZZZ9'), () => /no present with box ZZZZ9/],
    ['another recipient', (l) => Object.assign(l[0], { box: kit.boxId, gift: kit.id }) && l.pop(), () => /its recipient is Kit, not Sam/],
    ['another number', (l) => (l[0].gift = 999), () => new RegExp(`it is gift ${sam.id}, not 999`)],
    ['a player twice', (l) => (l[1].player = 'SAM'), () => /player SAM is listed twice/],
    ['a box twice', (l) => (l[1].box = l[0].box), () => /box .* is listed twice/],
  ])('refuses %s before writing', async (_, change, expected) => {
    await expect(run(file(change), '--write')).rejects.toThrow(expected())
    expect(writes).toEqual([])
  })

  it('takes the recipient from the file where it is not the player\'s name', async () => {
    await admin('PATCH', `gifts/${sam.id}`, { recipient: 'Grandpa' })
    writes = []
    await expect(run(file(), '--write')).rejects.toThrow(/its recipient is Grandpa, not Sam/)
    await expect(run(file((l) => (l[0].recipient = 'Nana')), '--write')).rejects.toThrow(/its recipient is Grandpa, not Nana/)
    expect(writes).toEqual([])

    await run(file((l) => (l[0].recipient = 'grandpa')), '--write')
    expect(clues()[0]).toMatchObject({ giftId: sam.id, label: 'Finale: Sam', texts: [{ userId: ids.sam }] })
  })

  it('refuses a retired present', async () => {
    await admin('POST', `gifts/${sam.id}/retire`)
    writes = []
    await expect(run(file(), '--write')).rejects.toThrow(/it is retired/)
    expect(writes).toEqual([])
  })

  it.each(['running', 'solved'] as const)('refuses when "Memory modules" is %s', async (status) => {
    repo.finale.startRun(memory().id, null)
    if (status === 'solved') repo.finale.endRun(memory().id, status)
    await expect(run(file(), '--write')).rejects.toThrow(status === 'running' ? /is running/ : /already solved/)
    expect(writes).toEqual([])
  })

  it('refuses without "Memory modules"', async () => {
    repo.finale.deleteGame(memory().id)
    await expect(run(file(), '--write')).rejects.toThrow(/no finale game "Memory modules"/)
    expect(writes).toEqual([])
  })

  it('refuses a puzzle of that name that the admin does not mark', async () => {
    await admin('POST', 'mysteries', { name: 'Finale', solution: { type: 'scan' } })
    writes = []
    await expect(run(file(), '--write')).rejects.toThrow(/not only by the admin/)
    expect(writes).toEqual([])
  })

  it('refuses production without --production', async () => {
    await expect(run(file(), '--api', 'https://xmas.branam.us', '--write')).rejects.toThrow(/--production/)
    expect(writes).toEqual([])
  })
})
