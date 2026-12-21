import { describe, it, expect, beforeAll, beforeEach, afterEach, vi } from 'vitest'
import { Hono } from 'hono'
import { createHash } from 'crypto'
import { setupTestDb, createTestSession } from '../test-utils/db'
import { SqliteXmasRepository } from '../repositories/sqlite/xmas.repository'
import { SqliteApiTokenRepository } from '../repositories/sqlite/apiToken.repository'
import { createXmasRouter } from './xmas'
import { createAuthMiddleware } from '../middleware/auth'
import { XMAS_GAME_DEFAULTS } from '../utils/xmasGame'
import type { AppEnv } from '../types'

const HISTORY = [
  'xmas_scans',
  'xmas_word_guesses',
  'xmas_word_seen',
  'xmas_conn_guesses',
  'xmas_conn_seen',
  'xmas_clue_finds',
  'xmas_clue_attempts',
  'xmas_clue_seen',
  'xmas_word_grants',
  'xmas_conn_grants',
  'xmas_gift_failsafes',
  'xmas_visits',
  'xmas_hints_opened',
]
const CONTENT = [
  'xmas_tags',
  'xmas_gifts',
  'xmas_words',
  'xmas_custom_words',
  'xmas_conn_puzzles',
  'xmas_clues',
  'xmas_clue_texts',
  'xmas_settings',
  'xmas_easier_mode',
  'xmas_type_code',
  'xmas_hints',
]

describe('xmas development reset', () => {
  const { db, userRepo, sessionRepo, socialRepo } = setupTestDb()
  const repo = new SqliteXmasRepository(db)
  let app: Hono<AppEnv>
  let samId: number
  let kimId: number
  let samCookie: string
  const gifts: { id: number; publicId: string; boxId: string }[] = []
  const words: number[] = []
  const grids: number[] = []
  const clues: number[] = []

  const reset = (body: unknown, token = 'tok-admin') =>
    app.request('/api/xmas/admin/dev/reset', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(body),
    })
  const removed = async (body: unknown) => {
    const res = await reset(body)
    expect(res.status).toBe(200)
    return ((await res.json()) as { removed: Record<string, number> }).removed
  }
  const rows = (table: string) => db.prepare(`SELECT * FROM ${table}`).all() as Record<string, unknown>[]
  const snapshot = (tables: string[]) => Object.fromEntries(tables.map((t) => [t, rows(t)]))
  /** Each history table as it would be without the rows `gone` picks out. */
  const without = (gone: (table: string, row: Record<string, unknown>) => boolean) =>
    Object.fromEntries(HISTORY.map((t) => [t, rows(t).filter((r) => !gone(t, r))]))
  const add = (table: string, row: Record<string, unknown>) => {
    const keys = Object.keys(row)
    db.prepare(`INSERT INTO ${table} (${keys}) VALUES (${keys.map(() => '?')})`).run(...Object.values(row))
  }
  const started = () => repo.game.isStarted()

  beforeAll(() => {
    const owner = userRepo.upsert('owner@example.com', 'x')
    samId = userRepo.createUser('sam@example.com', 'x', 'Sam').id
    kimId = userRepo.createUser('kim@example.com', 'x', 'Kim').id
    const group = socialRepo.createGroup('Branams', null, owner.id)
    for (const id of [samId, kimId]) {
      db.prepare('INSERT OR IGNORE INTO group_members (group_id, user_id) VALUES (?, ?)').run(group.id, id)
    }
    samCookie = `sid=${createTestSession(sessionRepo, samId)}`
    const tokenRepo = new SqliteApiTokenRepository(db)
    const expiresAt = new Date(Date.now() + 86_400_000).toISOString()
    for (const [userId, raw] of [[owner.id, 'tok-admin'], [samId, 'tok-sam']] as const) {
      tokenRepo.create({ userId, tokenHash: createHash('sha256').update(raw).digest('hex'), label: raw, expiresAt })
    }
    app = new Hono<AppEnv>()
    app.use('/api/xmas/*', createAuthMiddleware(tokenRepo, sessionRepo))
    app.route('/api/xmas', createXmasRouter(repo, sessionRepo, tokenRepo))

    repo.setEasier(samId, true)
    repo.setTypeCode(samId, true)
    for (const publicId of repo.createTags(2)) {
      const made = repo.createGift(publicId, 'Kim', 'robot', 'gold stars')
      if (made.ok) gifts.push({ id: made.gift.id, publicId, boxId: made.gift.boxId })
    }
    for (const date of ['2026-12-10', '2026-12-11']) {
      repo.words.saveWord({ date, word: 'snowy', unlock: 'look up', rudyLies: false })
      words.push(repo.words.getWord(date)!.id)
    }
    repo.words.setCustomWords(['sleigh'])
    for (const release_date of ['2026-12-10', '2026-12-11']) {
      add('xmas_conn_puzzles', { release_date, word_groups: '[]' })
    }
    grids.push(...rows('xmas_conn_puzzles').map((r) => r.id as number))
    for (const [i, g] of gifts.entries()) {
      add('xmas_clues', { kind: 'gift', label: `clue ${i}`, text: 'text', gift_id: g.id })
    }
    clues.push(...rows('xmas_clues').map((r) => r.id as number))
    add('xmas_clue_texts', { clue_id: clues[0], user_id: samId, text: 'for sam' })
    add('xmas_hints', { game: 'words', key: '2026-12-10', hints: '["look up"]' })
  })

  // Two of everything: both players, on both items.
  beforeEach(() => {
    vi.stubEnv('NODE_ENV', 'development')
    for (const table of HISTORY) db.prepare(`DELETE FROM ${table}`).run()
    for (const user_id of [samId, kimId]) {
      for (const i of [0, 1]) {
        const gift_id = gifts[i].id
        const word_id = words[i]
        const puzzle_id = grids[i]
        const clue_id = clues[i]
        add('xmas_scans', { gift_id, user_id })
        add('xmas_word_guesses', { word_id, user_id, guess: 'snowy' })
        add('xmas_word_seen', { word_id, user_id, kind: 'puzzle' })
        add('xmas_word_grants', { word_id, user_id, kind: 'clue' })
        add('xmas_conn_guesses', { puzzle_id, user_id })
        add('xmas_conn_seen', { puzzle_id, user_id, kind: 'puzzle' })
        add('xmas_conn_grants', { puzzle_id, user_id, kind: 'puzzle' })
        for (const source of ['scan', 'answer', 'admin']) add('xmas_clue_finds', { clue_id, user_id, source })
        add('xmas_clue_attempts', { clue_id, user_id, answer: 'a' })
        add('xmas_clue_seen', { clue_id, user_id, state: 'unlocked' })
      }
      add('xmas_visits', { user_id, opened: 1 })
      for (const i of [0, 1]) {
        add('xmas_hints_opened', { game: 'words', key: ['2026-12-10', '2026-12-11'][i], user_id, opened: 1 })
        add('xmas_hints_opened', { game: 'connections', key: String(grids[i]), user_id, opened: 1 })
        add('xmas_hints_opened', { game: 'snowflakes', key: ['2026-12-10', '2026-12-11'][i], user_id, opened: 1 })
      }
    }
    for (const g of gifts) add('xmas_gift_failsafes', { gift_id: g.id })
    repo.game.saveSettings(XMAS_GAME_DEFAULTS)
    repo.game.markStarted()
  })

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  const isAdminFind = (t: string, r: Record<string, unknown>) => t === 'xmas_clue_finds' && r.source === 'admin'
  const isHint = (t: string, r: Record<string, unknown>, game: string) => t === 'xmas_hints_opened' && r.game === game
  const KINDS: Record<string, (t: string, r: Record<string, unknown>) => boolean> = {
    scans: (t) => t === 'xmas_scans',
    words: (t, r) => t === 'xmas_word_guesses' || t === 'xmas_word_seen' || isHint(t, r, 'words'),
    connections: (t, r) => t === 'xmas_conn_guesses' || t === 'xmas_conn_seen' || isHint(t, r, 'connections'),
    snowflakes: (t, r) => isHint(t, r, 'snowflakes'),
    clues: (t, r) => (t === 'xmas_clue_finds' && r.source !== 'admin') || t === 'xmas_clue_attempts' || t === 'xmas_clue_seen',
    unlocks: (t, r) => t === 'xmas_word_grants' || t === 'xmas_conn_grants' || isAdminFind(t, r),
    visits: (t) => t === 'xmas_visits',
  }

  it.each(Object.keys(KINDS))("clears one player's %s and nothing else", async (kind) => {
    const expected = without((t, r) => r.user_id === samId && KINDS[kind](t, r))
    const content = snapshot(CONTENT)
    const count = HISTORY.reduce((sum, t) => sum + rows(t).length - expected[t].length, 0)
    expect(await removed({ who: samId, what: [kind] })).toEqual({ [kind]: count })
    expect(count).toBeGreaterThan(0)
    expect(snapshot(HISTORY)).toEqual(expected)
    expect(snapshot(CONTENT)).toEqual(content)
  })

  it('clears everything for one player, leaving the failsafes', async () => {
    const expected = without((_, r) => r.user_id === samId)
    await removed({ who: samId, what: 'all' })
    expect(snapshot(HISTORY)).toEqual(expected)
  })

  it('clears the whole family, failsafes too, but no content', async () => {
    const content = snapshot(CONTENT)
    expect((await removed({ who: 'family', what: 'all' })).scans).toBe(4)
    for (const table of HISTORY) expect(rows(table)).toEqual([])
    expect(snapshot(CONTENT)).toEqual(content)
  })

  it('un-starts the puzzle only when scans or failsafes go', async () => {
    await removed({ who: 'family', what: ['words', 'clues', 'visits'] })
    expect(started()).toBe(true)
    await removed({ who: samId, what: ['scans'] })
    expect(started()).toBe(false)
    repo.game.markStarted()
    await removed({ who: 'family', what: ['unlocks'] })
    expect(started()).toBe(false)
  })

  it('limits a reset to one gift', async () => {
    const onGift = (t: string, r: Record<string, unknown>) =>
      (r.gift_id === gifts[0].id && t !== 'xmas_clues') || r.clue_id === clues[0]
    const expected = without((t, r) => r.user_id === samId && onGift(t, r))
    await removed({ who: samId, what: 'all', item: { gift: gifts[0].boxId.toUpperCase() } })
    expect(snapshot(HISTORY)).toEqual(expected)
    const family = without(onGift)
    await removed({ who: 'family', what: 'all', item: { gift: gifts[0].boxId } })
    expect(snapshot(HISTORY)).toEqual(family)
  })

  it.each([
    ['word', (): string | number => '2026-12-10', 'word_id', (): number => words[0], 'words', (): string => '2026-12-10'],
    ['grid', () => grids[0], 'puzzle_id', () => grids[0], 'connections', () => String(grids[0])],
    ['clue', () => clues[0], 'clue_id', (): number => clues[0], 'none', (): string => ''],
  ] as const)('limits a reset to one %s', async (type, ref, column, id, game, key) => {
    const expected = without((t, r) => r.user_id === samId && (r[column] === id() || (isHint(t, r, game) && r.key === key())))
    await removed({ who: samId, what: 'all', item: { [type]: ref() } })
    expect(snapshot(HISTORY)).toEqual(expected)
  })

  it('clears only the "opened" mark of the gifts a player opened', async () => {
    repo.markOpened([gifts[0].id], samId)
    repo.markOpened([gifts[1].id], kimId)
    const openedBy = () => [gifts[0], gifts[1]].map((g) => repo.getGift(g.id)!.openedBy)
    expect(await removed({ who: samId, what: ['opened'] })).toEqual({ opened: 1 })
    expect(openedBy()).toEqual([null, kimId])
    expect(await removed({ who: 'family', what: 'all', item: { gift: gifts[1].boxId } })).toMatchObject({ opened: 1 })
    expect(openedBy()).toEqual([null, null])
  })

  it('lets a gift be scanned afresh after a reset', async () => {
    repo.saveSystemSettings({ ...repo.getSystemSettings(), phase: 'live' })
    await removed({ who: samId, what: 'all' })
    const scan = await app.request('/api/xmas/scans', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: samCookie },
      body: JSON.stringify({ publicId: gifts[0].publicId }),
    })
    expect(scan.status).toBe(201)
    expect(rows('xmas_scans').filter((r) => r.user_id === samId)).toHaveLength(1)
  })

  it.each([
    [404, { who: 999, what: 'all' }],
    [404, { who: 'family', what: 'all', item: { gift: 'zzzz' } }],
    [404, { who: 'family', what: 'all', item: { clue: 999 } }],
    [422, { who: 'family', what: ['gifts'] }],
    [422, { who: 'family', what: [] }],
    [422, { who: 'family', what: 'all', itme: { clue: 1 } }],
    [422, { who: 'family', what: 'all', item: { present: 'zzzz' } }],
    [422, { who: 'family', what: ['visits'], item: { word: '2026-12-10' } }],
  ])('refuses with %i and removes nothing: %j', async (status, body) => {
    const before = snapshot(HISTORY)
    expect((await reset(body)).status).toBe(status)
    expect(snapshot(HISTORY)).toEqual(before)
  })

  it.each([undefined, 'production', 'test'])('is not there when NODE_ENV is %s', async (value) => {
    vi.stubEnv('NODE_ENV', value)
    const before = snapshot(HISTORY)
    expect((await reset({ who: 'family', what: 'all' })).status).toBe(404)
    expect(snapshot(HISTORY)).toEqual(before)
  })

  it("refuses another user's token with 403", async () => {
    const before = snapshot(HISTORY)
    expect((await reset({ who: 'family', what: 'all' }, 'tok-sam')).status).toBe(403)
    expect(snapshot(HISTORY)).toEqual(before)
  })
})
