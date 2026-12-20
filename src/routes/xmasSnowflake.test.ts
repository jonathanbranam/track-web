import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { Hono } from 'hono'
import { setupTestDb, createTestSession } from '../test-utils/db'
import { SqliteXmasRepository } from '../repositories/sqlite/xmas.repository'
import { SqliteApiTokenRepository } from '../repositories/sqlite/apiToken.repository'
import { createXmasRouter } from './xmas'
import { createSessionMiddleware } from '../middleware/auth'
import { XMAS_DEFAULT_TAUNTS, xmasTauntsSchema } from '../utils/xmasTaunts'
import type { AppEnv } from '../types'

describe('xmas snowflake', () => {
  const { db, userRepo, sessionRepo, socialRepo } = setupTestDb()
  const repo = new SqliteXmasRepository(db)
  let app: Hono<AppEnv>
  let admin: string
  let sam: string
  let kim: string
  let samId: number

  const send = async (cookie: string, method: string, path: string, body?: unknown) => {
    const res = await app.request(path, {
      method,
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
    return { status: res.status, body: (await res.json()) as any }
  }

  const DAY = '2020-12-19'
  // ZYGOTE is not makeable; GLEETS is made up, so not in the dictionary.
  const puzzle = {
    letters: 'SLEIGHT',
    centre: 'l',
    words: ['Sleigh', 'LIGHT', 'gleets', 'sleight'],
    clues: ['GLEETS', 'sleight'],
    unlock: 'Look in the sled',
  }
  const guessOn = async (cookie: string, date: string, word: string) =>
    (await send(cookie, 'POST', `/snowflakes/${date}/guesses`, { word })).body
  const guess = async (cookie: string, word: string) => (await send(cookie, 'POST', `/snowflakes/${DAY}/guesses`, { word })).body

  beforeAll(() => {
    const owner = userRepo.upsert('owner@example.com', 'x')
    samId = userRepo.createUser('sam@example.com', 'x', 'Sam').id
    const kimId = userRepo.createUser('kim@example.com', 'x', 'Kim').id
    const group = socialRepo.createGroup('Branams', null, owner.id)
    for (const id of [samId, kimId]) {
      db.prepare('INSERT OR IGNORE INTO group_members (group_id, user_id) VALUES (?, ?)').run(group.id, id)
    }
    admin = `sid=${createTestSession(sessionRepo, owner.id)}`
    sam = `sid=${createTestSession(sessionRepo, samId)}`
    kim = `sid=${createTestSession(sessionRepo, kimId)}`
    app = new Hono<AppEnv>()
    app.use('*', createSessionMiddleware(sessionRepo))
    app.route('/', createXmasRouter(repo, sessionRepo, new SqliteApiTokenRepository(db)))
    repo.saveSystemSettings({ ...repo.getSystemSettings(), phase: 'live' })
  })

  it('is entered by the admin only, and refuses what the letters cannot make', async () => {
    expect((await send(sam, 'PUT', `/admin/snowflakes/${DAY}`, puzzle)).status).toBe(403)
    expect((await send(sam, 'GET', '/admin/snowflakes')).status).toBe(403)
    for (const bad of [
      { ...puzzle, words: ['zygote'] },
      { ...puzzle, words: ['eight'] },
      { ...puzzle, words: ['ill'] },
      { ...puzzle, centre: 'z' },
      { ...puzzle, letters: 'sleighs' },
    ]) {
      expect((await send(admin, 'PUT', `/admin/snowflakes/${DAY}`, bad)).status).toBe(422)
    }
    const saved = (await send(admin, 'PUT', `/admin/snowflakes/${DAY}`, puzzle)).body.puzzles[0]
    expect(saved).toMatchObject({ date: DAY, letters: 'sleight', words: ['sleigh', 'light', 'gleets', 'sleight'], played: false })
    expect(saved.blizzardWords).toContain('sleight')
    expect(saved).toMatchObject({ clues: ['gleets', 'sleight'] })
    expect(saved.regularCount).toBeGreaterThan(50)
  })

  it('sends a player no bonus or clue word, kind or length until found or asked for', async () => {
    const list = await send(sam, 'GET', '/snowflakes')
    expect(list.body.puzzles).toEqual([
      { date: DAY, found: 0, total: 4, score: 0, hintCost: 0, goal: null, started: false, solved: false, today: false, newPuzzle: true, newClue: false },
    ])
    const { body } = await send(sam, 'GET', `/snowflakes/${DAY}`)
    expect(body.puzzle).toMatchObject({ centre: 'l', total: 4, clueWords: [], bonusWords: [], regularWords: [], unlock: null, hint: null })
    expect(body.puzzle.outer.sort()).toEqual(['e', 'g', 'h', 'i', 's', 't'])
    const sent = JSON.stringify([list.body, { ...body.puzzle, taunts: null }]).toLowerCase()
    for (const word of ['sleigh', 'light', 'gleets', 'sled']) expect(sent).not.toContain(word)
    expect(Object.keys(body.puzzle)).not.toContain('accepted')
  })

  it('judges every entry', async () => {
    for (const [word, result] of [['ill', 'short'], ['zeal', 'letters'], ['eight', 'centre'], ['llll', 'unknown']]) {
      expect((await guess(sam, word)).result).toBe(result)
    }
    expect((await guess(sam, 'Gleets')).result).toBe('clue')
    expect((await guess(sam, 'gleets')).result).toBe('found')
    const regular = await guess(sam, 'hill')
    expect(regular.result).toBe('word')
    expect(regular.puzzle).toMatchObject({ clueWords: ['gleets'], bonusWords: ['gleets'], regularWords: ['hill'], solved: false, unlock: null })
    // Another player sees none of it.
    expect((await send(kim, 'GET', `/snowflakes/${DAY}`)).body.puzzle).toMatchObject({ clueWords: [], bonusWords: [] })
  })

  it('gives the unfound lengths once asked, and the unlock once solved', async () => {
    expect((await send(sam, 'POST', `/snowflakes/${DAY}/hint`)).body.puzzle.hint).toEqual([5, 6, 7])
    expect((await guess(sam, 'sleigh')).result).toBe('bonus')
    await guess(sam, 'light')
    // Every clue word but one is not enough: all the bonus words are needed.
    expect((await send(sam, 'GET', `/snowflakes/${DAY}`)).body.puzzle).toMatchObject({ solved: false, unlock: null })
    const { puzzle: done } = await guess(sam, 'sleight')
    expect(done).toMatchObject({ solved: true, unlock: 'Look in the sled', hint: [], blizzards: ['sleight'], solvedBy: ['Sam'] })
  })

  it('locks the letters and words once played, but not the unlock text', async () => {
    const put = (body: object) => send(admin, 'PUT', `/admin/snowflakes/${DAY}`, body)
    expect((await put({ ...puzzle, centre: 'e' })).status).toBe(422)
    expect((await put({ ...puzzle, words: ['sleigh'], clues: [] })).status).toBe(409)
    const changed = await put({ ...puzzle, unlock: 'New text' })
    expect(changed.status).toBe(200)
    expect(changed.body.puzzles[0]).toMatchObject({ unlock: 'New text', played: true })
  })

  it('lets the admin try it, writing nothing', async () => {
    const before = repo.snowflakes.listFinds(DAY).length
    const trial = await send(admin, 'POST', `/admin/snowflakes/${DAY}/trial`, { words: ['sleigh', 'hill', 'eight'], hint: true })
    expect(trial.body.result).toBe('centre')
    expect(trial.body.puzzle).toMatchObject({ clueWords: [], bonusWords: ['sleigh'], regularWords: ['hill'], hint: [5, 6, 7] })
    expect(repo.snowflakes.listFinds(DAY)).toHaveLength(before)
  })

  it('hides days to come, refuses View As guesses and is shut before the games are on', async () => {
    await send(admin, 'PUT', '/admin/snowflakes/2999-12-19', puzzle)
    expect((await send(sam, 'GET', '/snowflakes/2999-12-19')).status).toBe(404)
    expect((await send(sam, 'GET', '/snowflakes')).body.puzzles).toHaveLength(1)
    expect((await send(admin, 'POST', `/snowflakes/${DAY}/guesses?viewAs=${samId}`, { word: 'hill' })).status).toBe(403)
    repo.saveSystemSettings({ ...repo.getSystemSettings(), phase: 'prelaunch' })
    expect((await send(sam, 'GET', `/snowflakes/${DAY}`)).status).toBe(403)
    repo.saveSystemSettings({ ...repo.getSystemSettings(), phase: 'live' })
  })

  it('takes a taunts document saved before Snowflake', async () => {
    const { snowflake: _, ...old } = XMAS_DEFAULT_TAUNTS
    const loaded = { ...old, words: { ...old.words, solved: ['Old line'] } }
    db.prepare('INSERT INTO xmas_taunts (id, doc) VALUES (1, ?)').run(JSON.stringify(loaded))
    expect(repo.getTaunts()).toEqual({ ...loaded, snowflake: XMAS_DEFAULT_TAUNTS.snowflake })
    expect((await send(sam, 'GET', `/snowflakes/${DAY}`)).body.puzzle.taunts).toEqual(XMAS_DEFAULT_TAUNTS.snowflake)
    expect(xmasTauntsSchema.parse(loaded).snowflake).toEqual(XMAS_DEFAULT_TAUNTS.snowflake)
    expect((await send(admin, 'PUT', '/admin/taunts', loaded)).status).toBe(200)
  })

  it('scores regular words, 5 extra for a bonus or clue word and 7 for a Blizzard', async () => {
    // Bonus and clue words: GLEETS 6+5, SLEIGH 6+5, LIGHT 5+5, SLEIGHT 7+7+5. Regular HILL 1.
    expect((await send(sam, 'GET', `/snowflakes/${DAY}`)).body.puzzle.score).toBe(52)
    expect((await send(kim, 'GET', `/snowflakes/${DAY}`)).body.puzzle.score).toBe(0)
  })

  it('tells the game who is in easier mode, so Rudy leaves their letters alone', async () => {
    const easier = async (cookie: string, query = '') => (await send(cookie, 'GET', `/snowflakes/${DAY}${query}`)).body.puzzle.easier
    expect((await send(admin, 'PUT', `/admin/easier/${samId}`, { easier: true })).status).toBe(200)
    expect(await easier(sam)).toBe(true)
    expect(await easier(kim)).toBe(false)
    expect(await easier(admin, `?viewAs=${samId}`)).toBe(true)
    await send(admin, 'PUT', `/admin/easier/${samId}`, { easier: false })
  })

  it('counts in the calendar, activity and leaderboard, with no words in them', async () => {
    const day = await send(sam, 'GET', `/calendar/2020-12-19`)
    repo.calendar.saveStart('2026-12-13')
    const boards = (await send(kim, 'GET', '/boards')).body
    expect(boards.snowflakes.released).toBe(1)
    expect(boards.snowflakes.players.find((p: any) => p.name === 'Sam')).toEqual({ name: 'Sam', solved: 1, firsts: 1, words: 5 })
    expect(boards.overall.find((p: any) => p.name === 'Sam').games).toBe(100)
    const activity = (await send(admin, 'GET', '/admin/activity')).body.players.find((p: any) => p.name === 'Sam').days[0]
    expect(activity).toMatchObject({ games: 1, guesses: 5, solves: 1 })
    expect(JSON.stringify([boards, activity, day.body]).toLowerCase()).not.toMatch(/sleigh|light|gleets|hill/)
  })

  it('puts a puzzle on its calendar day with how far the player got', async () => {
    const date = '2026-12-14'
    await send(admin, 'PUT', `/admin/snowflakes/${date}`, puzzle)
    db.prepare("INSERT INTO xmas_dev_today (id, date) VALUES (1, '2026-12-15')").run()
    const env = process.env.NODE_ENV
    process.env.NODE_ENV = 'development'
    try {
      expect((await send(kim, 'GET', `/calendar/${date}`)).body.items).toEqual([{ kind: 'snowflake', status: 'new' }])
      await send(kim, 'POST', `/snowflakes/${date}/hint`)
      expect((await send(kim, 'GET', `/calendar/${date}`)).body.items).toEqual([{ kind: 'snowflake', status: 'started' }])
    } finally {
      process.env.NODE_ENV = env
      db.prepare('DELETE FROM xmas_dev_today').run()
      repo.snowflakes.deletePuzzle(date)
    }
  })

  it('marks a puzzle NEW until opened, and shares the unlock near the end', async () => {
    const date = '2020-12-20'
    await send(admin, 'PUT', `/admin/snowflakes/${date}`, { ...puzzle, words: ['sleigh'], clues: [], unlock: 'Under the stairs' })
    const mine = async () => (await send(kim, 'GET', '/snowflakes')).body.puzzles.find((p: any) => p.date === date)
    expect(await mine()).toMatchObject({ newPuzzle: true, newClue: false })
    await send(kim, 'GET', `/snowflakes/${date}`)
    expect(await mine()).toMatchObject({ newPuzzle: false, newClue: false })

    repo.game.saveSettings({ ...repo.game.getSettings(), shareFrom: '2020-01-01', shareDelayMinutes: 0 })
    await send(sam, 'POST', `/snowflakes/${date}/guesses`, { word: 'sleigh' })
    expect(await mine()).toMatchObject({ solved: false, newClue: true })
    const received = (await send(kim, 'GET', '/game')).body.received.find((r: any) => r.source === 'snowflake')
    expect(received).toMatchObject({ text: 'Under the stairs', answer: null, isNew: true, link: `/snowflake/${date}` })
    await send(kim, 'POST', '/game/seen')
    expect(await mine()).toMatchObject({ newClue: false })
    const opened = (await send(kim, 'GET', `/snowflakes/${date}`)).body.puzzle
    expect(opened).toMatchObject({ solved: false, unlock: 'Under the stairs', clueWords: [] })
    expect(JSON.stringify({ ...opened, taunts: null }).toLowerCase()).not.toContain('sleigh')
    repo.snowflakes.deletePuzzle(date)
  })

  it('solves a puzzle with no clue words when the score reaches its goal', async () => {
    const date = '2020-12-21'
    const goalPuzzle = { letters: 'sleight', centre: 'l', words: [], goal: 12, unlock: 'In the loft' }
    const put = (body: object) => send(admin, 'PUT', `/admin/snowflakes/${date}`, body)
    expect((await put({ ...goalPuzzle, goal: null })).status).toBe(422)
    expect((await put({ letters: 'sleight', centre: 'l', words: [] })).body.error).toBe('Give bonus words or a points goal')
    const worth = (await send(admin, 'GET', '/admin/snowflakes/points?letters=SLEIGHT&centre=l')).body.points
    expect((await send(sam, 'GET', '/admin/snowflakes/points?letters=sleight&centre=l')).status).toBe(403)
    const saved = (await put(goalPuzzle)).body.puzzles.find((p: any) => p.date === date)
    expect(saved).toMatchObject({ words: [], goal: 12, points: worth })
    expect(saved.players.every((p: any) => !p.solved)).toBe(true)

    const view = async () => (await send(sam, 'GET', `/snowflakes/${date}`)).body.puzzle
    const listed = async () => (await send(sam, 'GET', '/snowflakes')).body.puzzles.find((p: any) => p.date === date)
    const activity = async () =>
      (await send(admin, 'GET', '/admin/activity')).body.players.find((p: any) => p.name === 'Sam').days[0].solves
    const solvesBefore = await activity()
    expect(await view()).toMatchObject({ total: 0, goal: 12, score: 0, solved: false, unlock: null, solvedBy: [] })
    expect(await listed()).toMatchObject({ score: 0, goal: 12, solved: false })
    expect((await send(kim, 'GET', '/boards')).body.snowflakes.players.find((p: any) => p.name === 'Sam').solved).toBe(1)
    expect((await send(sam, 'POST', `/snowflakes/${date}/hint`)).status).toBe(409)

    // SLEIGH is 6 points and LIGHT 5: one short of the goal.
    await send(sam, 'POST', `/snowflakes/${date}/guesses`, { word: 'sleigh' })
    const short = (await send(sam, 'POST', `/snowflakes/${date}/guesses`, { word: 'light' })).body.puzzle
    expect(short).toMatchObject({ score: 11, solved: false, unlock: null })
    expect(await activity()).toBe(solvesBefore)
    const done = (await send(sam, 'POST', `/snowflakes/${date}/guesses`, { word: 'hill' })).body.puzzle
    expect(done).toMatchObject({ score: 12, solved: true, unlock: 'In the loft', solvedBy: ['Sam'] })
    expect(await listed()).toMatchObject({ score: 12, solved: true })
    expect((await send(kim, 'GET', '/boards')).body.snowflakes.players.find((p: any) => p.name === 'Sam').solved).toBe(2)
    expect(await activity()).toBe(solvesBefore + 1)
    const received = (await send(sam, 'GET', '/game')).body.received
    expect(received.find((r: any) => r.link === `/snowflake/${date}`)).toMatchObject({ text: 'In the loft', answer: null })

    // With no unlock text there is nothing to list.
    await put({ ...goalPuzzle, unlock: null })
    const after = (await send(sam, 'GET', '/game')).body.received
    expect(after.some((r: any) => r.link === `/snowflake/${date}`)).toBe(false)

    // The goal is locked like the letters once played.
    expect((await put({ ...goalPuzzle, goal: 20 })).status).toBe(409)
    expect((await put({ ...goalPuzzle, unlock: 'In the cellar' })).status).toBe(200)

    const trial = await send(admin, 'POST', `/admin/snowflakes/${date}/trial`, { words: ['sleigh', 'light', 'hill'] })
    expect(trial.body.puzzle).toMatchObject({ solved: true, score: 12, unlock: 'In the cellar' })
    repo.snowflakes.deletePuzzle(date)
  })

  it('solves a puzzle with bonus words and no clue words by finding them', async () => {
    const date = '2020-12-23'
    const body = { letters: 'sleight', centre: 'l', words: ['sleigh', 'light'], unlock: 'Attic' }
    const put = (extra: object) => send(admin, 'PUT', `/admin/snowflakes/${date}`, { ...body, ...extra })
    expect((await put({ clues: ['hill'] })).status).toBe(422)
    expect((await put({})).body.puzzles.find((p: any) => p.date === date)).toMatchObject({ clues: [], goal: null })
    const post = async (word: string) => (await send(sam, 'POST', `/snowflakes/${date}/guesses`, { word })).body
    expect((await post('sleigh')).result).toBe('bonus')
    expect((await post('light')).puzzle).toMatchObject({ solved: true, unlock: 'Attic', clueWords: [] })
    // The clue marks are locked once played; left out, they stay as they are.
    expect((await put({ clues: ['light'] })).status).toBe(409)
    expect((await put({ unlock: 'Loft' })).status).toBe(200)
    repo.snowflakes.deletePuzzle(date)
  })

  it('keeps no goal for a puzzle with bonus words', async () => {
    const date = '2020-12-22'
    const res = await send(admin, 'PUT', `/admin/snowflakes/${date}`, { ...puzzle, goal: 50 })
    expect(res.body.puzzles.find((p: any) => p.date === date).goal).toBeNull()
    repo.snowflakes.deletePuzzle(date)
  })

  describe('hint costs and centre-letter patterns', () => {
    const PAID = '2026-12-22'
    const words = ['gists', 'sleigh', 'lights', 'sleights']
    const post = (cookie: string, date: string, what: string, body?: unknown) =>
      send(cookie, 'POST', `/snowflakes/${date}/${what}`, body)
    const board = async (cookie: string, date = PAID) => (await send(cookie, 'GET', `/snowflakes/${date}`)).body.puzzle
    const nodeEnv = process.env.NODE_ENV
    beforeAll(async () => {
      process.env.NODE_ENV = 'development'
      db.prepare("INSERT INTO xmas_dev_today (id, date) VALUES (1, '2026-12-23')").run()
      await send(admin, 'PUT', `/admin/snowflakes/${PAID}`, { letters: 'sleight', centre: 's', words, clues: [], unlock: null })
    })
    afterAll(() => {
      process.env.NODE_ENV = nodeEnv
      db.prepare('DELETE FROM xmas_dev_today').run()
      repo.snowflakes.deletePuzzle(PAID)
    })

    it('shows no pattern, length or word until pressed, and wants the lengths hint first', async () => {
      expect(await board(kim)).toMatchObject({ hintCost: 0, hintPrice: 5, hint: null, patterns: [], patternsLeft: 0 })
      expect((await post(kim, PAID, 'pattern')).status).toBe(409)
      expect(JSON.stringify(await board(kim))).not.toMatch(/gists|sleigh|lights/)
    })

    it('takes 5 points per hint, never below 0, and gives patterns shortest first, one per press', async () => {
      expect((await post(kim, PAID, 'hint')).body.puzzle).toMatchObject({ hintCost: 5, score: 0, patternsLeft: 4, patterns: [] })
      const one = (await post(kim, PAID, 'pattern')).body.puzzle
      expect(one).toMatchObject({ hintCost: 10, patterns: ['__s_s'], patternsLeft: 3 })
      expect((await post(kim, PAID, 'pattern')).body.puzzle.patterns).toEqual(['__s_s', '_____s'])
      expect((await post(kim, PAID, 'pattern')).body.puzzle.patterns).toEqual(['__s_s', '_____s', 's_____'])
      const four = (await post(kim, PAID, 'pattern')).body.puzzle
      expect(four).toMatchObject({ hintCost: 25, patternsLeft: 0, score: 0 })
      expect(four.patterns).toEqual(['__s_s', '_____s', 's_____', 's______s'])
      expect((await post(kim, PAID, 'pattern')).status).toBe(409)
      expect(JSON.stringify(four)).not.toMatch(/gists|sleigh|lights/)
    })

    it('drops a found word\'s pattern, subtracts from the real score, and the list agrees', async () => {
      const raw = (await guessOn(kim, PAID, 'lights')).puzzle
      expect(raw.patterns).toEqual(['__s_s', 's_____', 's______s'])
      expect(raw.hintCost).toBe(25)
      const list = (await send(kim, 'GET', '/snowflakes')).body.puzzles.find((p: any) => p.date === PAID)
      expect(list).toMatchObject({ hintCost: 25, score: raw.score })
      // Sam found the same word with no hints: the difference is the cost.
      const free = (await guessOn(sam, PAID, 'lights')).puzzle
      expect(free.score).toBe(raw.score + 25 > free.score ? free.score : raw.score + 25)
      expect(raw.score).toBe(Math.max(0, free.score - 25))
    })

    it('leaves a later pattern press on a found word out: the next press skips found words', async () => {
      // Sam: hint, then a found word is skipped by the next pattern.
      await post(sam, PAID, 'hint')
      await guessOn(sam, PAID, 'gists')
      const next = (await post(sam, PAID, 'pattern')).body.puzzle
      expect(next.patterns).toEqual(['s_____'])
      expect(next.hintCost).toBe(10)
    })

    it('leaves the hints free on an earlier puzzle', async () => {
      const early = (await post(sam, DAY, 'hint')).body.puzzle
      expect(early).toMatchObject({ hintCost: 0, hintPrice: 0 })
    })

    it('shows a viewer the hints and records nothing', async () => {
      expect((await send(admin, 'GET', `/snowflakes/${PAID}?viewAs=${samId}`)).body.puzzle.patterns).toEqual(['s_____'])
      expect((await send(admin, 'POST', `/snowflakes/${PAID}/pattern?viewAs=${samId}`)).status).toBe(403)
    })

    it('keeps an Easier mode hint free', async () => {
      await send(admin, 'PUT', `/admin/easier/${samId}`, { easier: true })
      await send(admin, 'PUT', `/admin/hints/snowflakes/${PAID}`, { hints: ['Think of the sled'] })
      const before = (await board(sam)).hintCost
      const next = await send(sam, 'POST', `/hints/snowflakes/${PAID}/next`)
      expect(next.status).toBe(201)
      expect((await board(sam)).hintCost).toBe(before)
      await send(admin, 'PUT', `/admin/easier/${samId}`, { easier: false })
    })

    it('clears the presses on a history reset', () => {
      repo.resetHistory({ userId: null, item: null, kinds: ['snowflakes'] })
      expect(repo.snowflakes.listPatternHints(PAID)).toEqual([])
    })
  })

  it('clears play, never puzzles, on a history reset', () => {
    repo.resetHistory({ userId: null, item: null, kinds: ['snowflakes'] })
    expect(repo.snowflakes.listFinds(DAY)).toEqual([])
    expect(repo.snowflakes.listHints(DAY)).toEqual([])
    expect(repo.snowflakes.listPuzzles()).toHaveLength(2)
  })
})
