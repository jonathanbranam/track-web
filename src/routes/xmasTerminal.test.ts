import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { Hono } from 'hono'
import { setupTestDb, createTestSession } from '../test-utils/db'
import { SqliteXmasRepository } from '../repositories/sqlite/xmas.repository'
import { SqliteApiTokenRepository } from '../repositories/sqlite/apiToken.repository'
import { SqliteSocialRepository } from '../repositories/sqlite/social.repository'
import { createXmasRouter, createXmasThemeRouter } from './xmas'
import { createXmasTerminalRouter } from './xmasTerminal'
import { createAuthMiddleware } from '../middleware/auth'
import { createHash } from 'crypto'
import type { AppEnv } from '../types'
import type { Board } from '../../client-xmas/src/terminal/api'

describe('GIFTNET Terminal', () => {
  const { db, userRepo, sessionRepo, socialRepo } = setupTestDb()
  const tokenRepo = new SqliteApiTokenRepository(db)
  const repo = new SqliteXmasRepository(db)
  let app: Hono<AppEnv>
  let admin: string
  let sam: string
  let ids: number[]

  const send = (cookie: string, method: string, path: string, body?: unknown, headers: Record<string, string> = {}) =>
    app.request(path, {
      method,
      headers: { 'Content-Type': 'application/json', Cookie: cookie, ...headers },
      body: body === undefined ? undefined : JSON.stringify(body),
    })

  const setPhase = (phase: 'prelaunch' | 'live' | 'opening') => repo.saveSystemSettings({ ...repo.getSystemSettings(), phase })

  // Signs a fresh admin session in as the Terminal and returns its pass cookie.
  const connect = async () => {
    const session = `sid=${createTestSession(sessionRepo, 1)}`
    const res = await send(session, 'POST', '/api/xmas/admin/terminal')
    const pass = res.headers.getSetCookie().find((h) => h.startsWith('xmas_terminal='))!
    return { res, session, header: pass, pass: pass.split(';')[0] }
  }
  const board = async (pass: string) => (await (await send(pass, 'GET', '/api/xmas/terminal')).json()) as Board

  beforeAll(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2026-12-15T17:00:00Z'))
    userRepo.upsert('owner@example.com', 'x')
    ids = ['Sam', 'Kit'].map((name) => userRepo.createUser(`${name}@example.com`, 'x', name).id)
    const social = new SqliteSocialRepository(db)
    const group = social.createGroup('Branams', null, 1)
    for (const id of ids) social.addMember(group.id, id)
    admin = `sid=${createTestSession(sessionRepo, 1)}`
    sam = `sid=${createTestSession(sessionRepo, ids[0])}`

    // The same order as src/app.ts.
    app = new Hono<AppEnv>()
    app.route('/api/xmas', createXmasThemeRouter(repo))
    app.route('/api/xmas', createXmasTerminalRouter(repo))
    app.use('/api/xmas/*', createAuthMiddleware(tokenRepo, sessionRepo))
    app.route('/api/xmas', createXmasRouter(repo, sessionRepo, tokenRepo))
  })
  afterAll(() => vi.useRealTimers())

  it('is made only by a signed-in admin', async () => {
    expect((await send('', 'POST', '/api/xmas/admin/terminal')).status).toBe(401)
    expect((await send(sam, 'POST', '/api/xmas/admin/terminal')).status).toBe(403)
    tokenRepo.create({ userId: 1, tokenHash: createHash('sha256').update('agent').digest('hex'), label: 'agent', expiresAt: '2027-01-01T00:00:00.000Z' })
    expect((await send('', 'POST', '/api/xmas/admin/terminal', undefined, { Authorization: 'Bearer agent' })).status).toBe(401)
    expect(repo.terminal.connectedAt()).toBeNull()
  })

  it('ends that browser session on the server, keeping other devices signed in', async () => {
    const { res, session, header, pass } = await connect()
    expect(res.status).toBe(200)
    expect(header).toMatch(/HttpOnly/)
    expect(header).toMatch(/Path=\/api\/xmas\/terminal/)
    expect(header).toMatch(/SameSite=Strict/)
    expect(header).not.toMatch(/Domain=/)
    expect(res.headers.getSetCookie().some((h) => /^sid=;.*Max-Age=0/.test(h))).toBe(true)
    expect((await send(session, 'GET', '/api/xmas/admin/terminal')).status).toBe(401)
    expect((await send(admin, 'GET', '/api/xmas/admin/terminal')).status).toBe(200)
    // Only the hash is stored.
    const stored = db.prepare('SELECT * FROM xmas_terminal').all()
    expect(JSON.stringify(stored)).not.toContain(pass.split('=')[1])
    expect((await send(pass, 'GET', '/api/xmas/terminal')).status).toBe(200)
  })

  it('reads the board and nothing else', async () => {
    const { pass } = await connect()
    const value = pass.split('=')[1]
    // Even sent as the session cookie or a token, it is refused.
    for (const cookie of [pass, `sid=${value}`]) {
      for (const [method, path] of [
        ['GET', '/api/xmas/admin/gifts'],
        ['GET', '/api/xmas/admin/terminal'],
        ['GET', '/api/xmas/admin/terminal/board'],
        ['POST', '/api/xmas/admin/terminal'],
        ['GET', '/api/xmas/scans'],
        ['GET', '/api/xmas/game'],
        ['GET', '/api/xmas/words'],
        ['GET', '/api/xmas/leaderboard'],
        ['GET', '/api/xmas/system'],
      ]) {
        expect((await send(cookie, method, path)).status, `${method} ${path}`).toBe(401)
      }
    }
    expect((await send('', 'GET', '/api/xmas/admin/gifts', undefined, { Authorization: `Bearer ${value}` })).status).toBe(401)
    // And a session or token is not a pass.
    for (const cookie of ['', admin, sam]) expect((await send(cookie, 'GET', '/api/xmas/terminal')).status).toBe(401)
  })

  it('ends on disconnect, and a new Terminal replaces the old', async () => {
    const first = await connect()
    const second = await connect()
    expect((await send(first.pass, 'GET', '/api/xmas/terminal')).status).toBe(401)
    expect((await send(second.pass, 'GET', '/api/xmas/terminal')).status).toBe(200)
    expect((await send(sam, 'DELETE', '/api/xmas/admin/terminal')).status).toBe(403)
    expect(await (await send(admin, 'DELETE', '/api/xmas/admin/terminal')).json()).toEqual({ connectedAt: null })
    expect((await send(second.pass, 'GET', '/api/xmas/terminal')).status).toBe(401)
  })

  describe('what it is told', () => {
    let pass: string
    const secrets = [
      'ZEBRA', 'MAMMAL', 'STRIPES', 'OKAPI', 'GIRAFFE', 'tinsel', 'garland', 'icicle', 'holly',
      'ONLY-SAM-HAS-THIS', 'SAM-VERSION', 'KIT-VERSION', 'FUTURE-CLUE', 'BICYCLE', 'PLAID-PAPER', 'gift-notes', 'UNFOUND', 'SNOW-CLUE',
    ]
    const at = '2026-12-15T15:00:00.000Z'

    beforeAll(async () => {
      pass = (await connect()).pass
      const [s, k] = ids
      const [tag] = repo.createTags(1)
      const created = repo.createGift(tag, 'Kit', 'BICYCLE', 'PLAID-PAPER', { status: 'under_tree', notes: 'gift-notes' })
      if (!created.ok) throw new Error(created.error)
      repo.recordScan(tag, s)

      repo.words.saveWord({ date: '2026-12-15', word: 'zebra', unlock: 'SHARED-WORD-CLUE', rudyLies: false })
      const word = repo.words.listWords()[0]
      repo.words.addGuess(word.id, s, 'zebra')
      repo.words.addGuess(word.id, k, 'zebra')
      repo.words.saveWord({ date: '2026-12-14', word: 'okapi', unlock: 'ONLY-SAM-HAS-THIS', rudyLies: false })
      repo.words.addGuess(repo.words.getWord('2026-12-14')!.id, s, 'okapi')
      repo.words.saveWord({ date: '2026-12-20', word: 'holly', unlock: 'FUTURE-CLUE', rudyLies: false })

      repo.snowflakes.savePuzzle({
        date: '2026-12-15', letters: 'tinselg', centre: 't', words: ['tinsel', 'garland', 'icicle'], clues: ['garland'],
        goal: null, accepted: [], unlock: 'SNOW-CLUE',
      })

      // Each member has their own text for this one, so neither text is shared.
      repo.game.saveClue(null, {
        kind: 'timed', label: 'UNFOUND', text: null, prompt: null, answer: 'STRIPES', releaseAt: '2026-12-14T09:00',
        needsStart: false, requiresId: null, giftId: null, publicId: null, opensGiftId: created.gift.id,
        texts: [{ userId: s, text: 'SAM-VERSION' }, { userId: k, text: 'KIT-VERSION' }],
      })
      db.prepare('UPDATE xmas_word_guesses SET created_at = ?').run(at)
      db.prepare("UPDATE xmas_word_guesses SET created_at = '2026-12-15T15:05:00.000Z' WHERE user_id = ?").run(k)
    })

    it('holds nothing secret while the games are on', async () => {
      setPhase('live')
      const text = await (await send(pass, 'GET', '/api/xmas/terminal')).text()
      for (const secret of [...secrets, tag(), boxId()]) expect(text.toLowerCase()).not.toContain(secret.toLowerCase())

      const b = JSON.parse(text) as Board
      expect(Object.keys(b).sort()).toEqual(['daysLeft', 'games', 'phase', 'players', 'remaining', 'stage', 'systemName', 'theme', 'today'])
      expect(Object.keys(b.games!).sort()).toEqual(['calendar', 'clues', 'familySize', 'goodAiName', 'leaderboard', 'lines', 'progress', 'puzzles', 'storyPuzzles'])
      expect(b.daysLeft).toBe(10)
      expect(b.players).toEqual([{ name: 'Sam', gifts: 1 }, { name: 'Kit', gifts: 0 }])
      expect(b.games!.progress).toEqual({ found: 1, total: 1, percent: 100 })
      expect(b.games!.puzzles).toEqual([
        { kind: 'word', part: null, solvers: ['Sam', 'Kit'] },
        { kind: 'snowflake', part: null, solvers: [] },
      ])
      // The 14th and 15th passwords and the timed clue; only the text all have alike.
      expect(b.games!.clues).toEqual({ found: 3, latest: { name: 'Sam' }, shared: ['SHARED-WORD-CLUE'] })
      expect(b.games!.calendar.find((d) => d.date === '2026-12-14')).toEqual({ date: '2026-12-14', state: 'open', done: 0 })
      expect(b.games!.calendar.find((d) => d.date === '2026-12-20')).toEqual({ date: '2026-12-20', state: 'future', done: 0 })
      expect(b.games!.leaderboard.map((p) => p.name)).toEqual(['Sam', 'Kit'])
    })

    const tag = () => db.prepare('SELECT public_id FROM xmas_tags').pluck().get() as string
    const boxId = () => db.prepare('SELECT box_id FROM xmas_gifts').pluck().get() as string

    it.each(['prelaunch', 'opening'] as const)('in %s holds only the countdown and public gift counts', async (phase) => {
      setPhase(phase)
      const b = await board(pass)
      expect(b.games).toBeNull()
      expect(b.players).toEqual([{ name: 'Sam', gifts: 1 }, { name: 'Kit', gifts: 0 }])
      expect(b.remaining).toBe(phase === 'opening' ? 1 : null)
      const text = JSON.stringify(b)
      for (const secret of [...secrets, 'SHARED-WORD-CLUE', tag(), boxId()]) expect(text.toLowerCase()).not.toContain(secret.toLowerCase())
    })

    it('tells of story puzzles by number only, once unlocked for or solved by anyone', async () => {
      setPhase('live')
      const [s, k] = ids
      db.exec('DELETE FROM xmas_mystery_solves; DELETE FROM xmas_mysteries')
      const make = (opening: { at?: string; always?: boolean; after?: number }) =>
        repo.mysteries.save(null, {
          name: 'SECRET-NAME', note: 'SECRET-NOTE', solution: { type: 'admin' }, clues: [],
          opening: { always: false, at: null, after: null, ...opening },
        })
      const story = async () => (await board(pass)).games!.storyPuzzles
      const nobody = [{ name: 'Kit', solved: [] }, { name: 'Sam', solved: [] }]

      make({}) // 1: unlocked for nobody
      expect(await story()).toEqual({ numbers: [], players: nobody })

      const open = make({ always: true }) // 2: open to all
      repo.mysteries.mark(open, [s], at)
      const marked = make({}) // 3: never opens, but Kit has solved it
      repo.mysteries.mark(marked, [k], at)
      make({ after: open }) // 4: open to Sam only
      make({ at: '2026-12-31T00:00' }) // 5: not yet

      const text = await (await send(pass, 'GET', '/api/xmas/terminal')).text()
      expect(text).not.toContain('SECRET')
      expect((JSON.parse(text) as Board).games!.storyPuzzles).toEqual({
        numbers: [2, 3, 4],
        players: [{ name: 'Kit', solved: [3] }, { name: 'Sam', solved: [2] }],
      })
    })

    it('gives the admin the same board as a preview', async () => {
      setPhase('live')
      const preview = await send(admin, 'GET', '/api/xmas/admin/terminal/board')
      expect(await preview.json()).toEqual(await board(pass))
      expect((await send(sam, 'GET', '/api/xmas/admin/terminal/board')).status).toBe(403)
    })
  })
})
