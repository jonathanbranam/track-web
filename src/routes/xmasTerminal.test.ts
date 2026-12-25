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
import type { XmasTerminal } from '../repositories/interfaces'
import { MAX_WAITING, PairingCodes } from '../utils/xmasPairing'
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

  const listed = async () => ((await (await send(admin, 'GET', '/api/xmas/admin/terminal')).json()) as { terminals: XmasTerminal[] }).terminals
  const served = async (pass: string) => (await send(pass, 'GET', '/api/xmas/terminal')).status
  // Each test's screens come from their own address, clear of the others' limits.
  const ask = async (address = '10.0.0.1') => {
    const res = await send('', 'POST', '/api/xmas/terminal/pair', undefined, { 'X-Forwarded-For': address })
    return { status: res.status, ...((await res.json()) as { code: string; secret: string }) }
  }
  const claim = async (secret: string) => {
    const res = await send('', 'POST', '/api/xmas/terminal/pair/claim', { secret })
    const header = res.headers.getSetCookie().find((h) => h.startsWith('xmas_terminal='))
    return { status: ((await res.json()) as { status: string }).status, header, pass: header?.split(';')[0] }
  }
  const approve = (cookie: string, code: string, headers: Record<string, string> = {}) =>
    send(cookie, 'POST', '/api/xmas/admin/terminal/approve', { code }, headers)

  it('is made only by a signed-in admin', async () => {
    expect((await send('', 'POST', '/api/xmas/admin/terminal')).status).toBe(401)
    expect((await send(sam, 'POST', '/api/xmas/admin/terminal')).status).toBe(403)
    tokenRepo.create({ userId: 1, tokenHash: createHash('sha256').update('agent').digest('hex'), label: 'agent', expiresAt: '2027-01-01T00:00:00.000Z' })
    expect((await send('', 'POST', '/api/xmas/admin/terminal', undefined, { Authorization: 'Bearer agent' })).status).toBe(401)
    expect(repo.terminal.list()).toEqual([])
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

  it('serves several at once, and disconnects one at a time', async () => {
    db.exec('DELETE FROM xmas_terminal')
    const first = await connect()
    const second = await connect()
    expect(await served(first.pass)).toBe(200)
    expect(await served(second.pass)).toBe(200)
    const [a, b] = await listed()
    expect((await send(sam, 'DELETE', `/api/xmas/admin/terminal/${a.id}`)).status).toBe(403)
    const left = await send(admin, 'DELETE', `/api/xmas/admin/terminal/${a.id}`)
    expect(((await left.json()) as { terminals: XmasTerminal[] }).terminals.map((t) => t.id)).toEqual([b.id])
    expect(await served(first.pass)).toBe(401)
    expect(await served(second.pass)).toBe(200)
    // The Remote ends them all.
    expect((await send(sam, 'DELETE', '/api/xmas/admin/terminal')).status).toBe(403)
    expect(await (await send(admin, 'DELETE', '/api/xmas/admin/terminal')).json()).toEqual({ terminals: [] })
    expect(await served(second.pass)).toBe(401)
  })

  it('notes when each was last seen, at most once a minute', async () => {
    db.exec('DELETE FROM xmas_terminal')
    const start = new Date()
    const { pass } = await connect()
    expect((await listed())[0].lastSeenAt).toBeNull()
    await served(pass)
    vi.setSystemTime(new Date(start.getTime() + 30_000))
    await served(pass)
    expect((await listed())[0].lastSeenAt).toBe(start.toISOString())
    vi.setSystemTime(new Date(start.getTime() + 61_000))
    await served(pass)
    expect((await listed())[0].lastSeenAt).toBe(new Date(start.getTime() + 61_000).toISOString())
    vi.setSystemTime(start)
  })

  it('drops one not seen for 90 days when another connects', async () => {
    db.exec('DELETE FROM xmas_terminal')
    const now = new Date()
    const days = (n: number) => new Date(now.getTime() - n * 86_400_000).toISOString()
    const add = db.prepare('INSERT INTO xmas_terminal (pass_hash, created_at, last_seen_at) VALUES (?, ?, ?)')
    add.run('forgotten', days(91), null)
    add.run('stale', days(200), days(91))
    add.run('in-use', days(200), days(1))
    await connect()
    expect((await listed()).map((t) => t.connectedAt)).toEqual([days(200), now.toISOString()])
  })

  describe('pairing by code', () => {
    it('gives the screen that asked a display pass, once', async () => {
      db.exec('DELETE FROM xmas_terminal')
      const screen = await ask()
      expect(screen.code).toMatch(/^[2-9A-HJKMNP-Z]{6}$/)
      expect(await claim(screen.secret)).toMatchObject({ status: 'waiting', header: undefined })
      // Typed in any case, with spaces.
      const typed = ` ${screen.code.slice(0, 3).toLowerCase()} ${screen.code.slice(3)} `
      expect((await approve(admin, typed)).status).toBe(200)
      expect((await approve(admin, screen.code)).status).toBe(404)

      // The code alone gets nothing.
      expect(await claim(screen.code)).toMatchObject({ status: 'gone', header: undefined })
      const got = await claim(screen.secret)
      expect(got.status).toBe('approved')
      expect(got.header).toMatch(/HttpOnly/)
      expect(got.header).toMatch(/Path=\/api\/xmas\/terminal/)
      expect(got.header).toMatch(/SameSite=Strict/)
      expect(got.header).not.toMatch(/sid=/)
      expect(await served(got.pass!)).toBe(200)
      expect(await listed()).toHaveLength(1)
      expect(await claim(screen.secret)).toMatchObject({ status: 'gone', header: undefined })

      // A pass and nothing more.
      const value = got.pass!.split('=')[1]
      for (const cookie of [got.pass!, `sid=${value}`]) {
        for (const path of ['/api/xmas/admin/terminal', '/api/xmas/scans', '/api/xmas/game', '/api/xmas/system']) {
          expect((await send(cookie, 'GET', path)).status, path).toBe(401)
        }
        expect((await approve(cookie, 'AAAAAA')).status).toBe(401)
      }
    })

    it('is approved by neither a player nor an API token', async () => {
      const screen = await ask('10.0.0.2')
      expect((await approve(sam, screen.code)).status).toBe(403)
      expect((await approve('', screen.code)).status).toBe(401)
      tokenRepo.create({ userId: 1, tokenHash: createHash('sha256').update('agent2').digest('hex'), label: 'agent', expiresAt: '2027-01-01T00:00:00.000Z' })
      expect((await approve('', screen.code, { Authorization: 'Bearer agent2' })).status).toBe(401)
      expect((await claim(screen.secret)).status).toBe('waiting')
    })

    it('lasts 10 minutes', async () => {
      const start = new Date()
      const screen = await ask('10.0.0.3')
      vi.setSystemTime(new Date(start.getTime() + 10 * 60_000))
      expect((await approve(admin, screen.code)).status).toBe(404)
      expect((await claim(screen.secret)).status).toBe('gone')
      vi.setSystemTime(start)
    })

    it('limits each address, by the entry the proxy added', async () => {
      const start = new Date()
      const screens = []
      // Whatever the caller puts before it.
      for (let i = 0; i < 10; i++) screens.push(await ask(`192.0.2.${i}, 10.0.0.4`))
      expect(screens.every((s) => s.status === 200)).toBe(true)
      expect((await ask('10.0.0.4')).status).toBe(429)
      // Only the newest 5 still wait.
      expect((await claim(screens[4].secret)).status).toBe('gone')
      expect((await claim(screens[5].secret)).status).toBe('waiting')
      expect((await ask('10.0.0.5')).status).toBe(200)
      vi.setSystemTime(new Date(start.getTime() + 61_000))
      expect((await ask('10.0.0.4')).status).toBe(200)
      vi.setSystemTime(start)
    })

    it('caps how many wait in all', () => {
      const codes = new PairingCodes()
      for (let i = 0; i < MAX_WAITING; i++) expect(codes.start(`a${i}`)).not.toBeNull()
      expect(codes.start('one-more')).toBeNull()
    })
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
      expect(Object.keys(b.games!).sort()).toEqual(['best', 'calendar', 'clues', 'familySize', 'firstSolves', 'goodAiName', 'leaderboard', 'lines', 'progress', 'puzzles', 'storyPuzzles'])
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
      // Whose turn it is names the present by its box and paper; nothing else does.
      if (b.opening) expect(b.opening.next.flatMap((t) => t.items.flat())).toMatchObject([{ boxId: boxId().toUpperCase() }])
      const text = JSON.stringify({ ...b, opening: { ...b.opening, next: [] } })
      for (const secret of [...secrets, 'SHARED-WORD-CLUE', tag(), boxId()]) expect(text.toLowerCase()).not.toContain(secret.toLowerCase())
    })

    it('tells in present opening whose present is whose, and never what it is', async () => {
      const made = [
        ['Kit', 'holly', 'SECRET-SLED'],
        ['Sam', 'dots', 'SECRET-DRUM'],
        ['Sam', 'dots', 'SECRET-KITE'],
      ].map(([recipient, paper, note]) => {
        const result = repo.createGift(null, recipient, note, paper, { status: 'wrapped', notes: 'gift-notes' })
        if (!result.ok) throw new Error(result.error)
        return result.gift
      })
      const [sled, drum, kite] = made
      // The kite waits for the sled, and opens with the drum.
      db.prepare('UPDATE xmas_gifts SET open_after = ? WHERE id = ?').run(sled.id, kite.id)
      repo.updateGift(drum.id, { openWith: [kite.id] })

      for (const phase of ['prelaunch', 'live'] as const) {
        setPhase(phase)
        const before = await board(pass)
        expect(before).not.toHaveProperty('opening')
        expect(JSON.stringify(before)).not.toContain(sled.boxId.toUpperCase())
      }

      setPhase('opening')
      const read = async () => {
        const text = await (await send(pass, 'GET', '/api/xmas/terminal')).text()
        for (const secret of ['SECRET', 'BICYCLE', 'gift-notes']) expect(text).not.toContain(secret)
        return (JSON.parse(text) as Board).opening!
      }
      const id = (g: { boxId: string }) => g.boxId.toUpperCase()

      const first = await read()
      expect(first.opened).toBe(0)
      expect(first.people.find((p) => p.name === 'Sam')).toEqual({ name: 'Sam', left: 2 })
      expect(first.people.find((p) => p.name === 'Everyone')).toEqual({ name: 'Everyone', left: 0 })
      const holly = { name: 'Kit', boxId: id(sled), paper: 'holly', size: null }
      const sleds = first.next.find((t) => t.items.flat().some((p) => p.boxId === id(sled)))
      expect(sleds).toEqual({ name: 'Kit', more: false, items: [[{ ...holly, waitsFor: null }]] })
      // The set waits for the sled, so it comes after it, whole.
      const set = first.next.find((t) => t.name === 'Sam')!
      expect(set.items).toHaveLength(1)
      expect(set.items[0].map((p) => p.boxId).sort()).toEqual([id(drum), id(kite)].sort())
      expect(set.items[0].find((p) => p.boxId === id(kite))!.waitsFor).toEqual(holly)
      expect(first.together).toEqual([[{ name: 'Sam', count: 2 }]])
      expect(first.latest).toEqual([])

      repo.markOpened([sled.id], ids[1], '2026-12-25T13:00:00.000Z')
      repo.markOpened([drum.id], ids[0], '2026-12-25T13:01:00.000Z')
      const then = await read()
      expect(then.opened).toBe(2)
      expect(then.together).toEqual([])
      expect(then.latest.map((p) => p.boxId)).toEqual([id(drum), id(sled)])
      for (const gift of made) repo.deleteGift(gift.id)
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

    it('drops a clue text once every member has solved all its story puzzles', async () => {
      setPhase('live')
      const [s, k] = ids
      db.exec('DELETE FROM xmas_mystery_solves; DELETE FROM xmas_mysteries')
      // Three older clues that everyone has, so four in all.
      for (const n of [11, 12, 13]) {
        repo.words.saveWord({ date: `2026-12-${n}`, word: 'zebra', unlock: `OLDER-${n}`, rudyLies: false })
        const id = repo.words.getWord(`2026-12-${n}`)!.id
        for (const userId of ids) repo.words.addGuess(id, userId, 'zebra')
        db.prepare('UPDATE xmas_word_guesses SET created_at = ? WHERE word_id = ?').run(`2026-12-${n}T15:00:00.000Z`, id)
      }
      const clue = { source: 'word' as const, id: repo.words.getWord('2026-12-15')!.id }
      const puzzle = () =>
        repo.mysteries.save(null, {
          name: 'P', note: '', solution: { type: 'admin' }, clues: [clue],
          opening: { always: true, at: null, after: null },
        })
      const clues = async () => (await board(pass)).games!.clues
      const before = await clues()
      expect(before.shared).toEqual(['SHARED-WORD-CLUE', 'OLDER-13', 'OLDER-12'])

      const first = puzzle()
      const second = puzzle()
      repo.mysteries.mark(first, [s], at)
      expect(await clues()).toEqual(before)
      // All have solved one of its two puzzles.
      repo.mysteries.mark(first, [k], at)
      expect(await clues()).toEqual(before)
      // All but one have solved both.
      repo.mysteries.mark(second, [s], at)
      expect(await clues()).toEqual(before)
      repo.mysteries.mark(second, [k], at)
      expect(await clues()).toEqual({ ...before, shared: ['OLDER-13', 'OLDER-12', 'OLDER-11'] })
    })

    it('gives the admin the same board as a preview', async () => {
      setPhase('live')
      const preview = await send(admin, 'GET', '/api/xmas/admin/terminal/board')
      expect(await preview.json()).toEqual(await board(pass))
      expect((await send(sam, 'GET', '/api/xmas/admin/terminal/board')).status).toBe(403)
    })
  })
})
