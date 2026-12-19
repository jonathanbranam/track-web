import { describe, it, expect, beforeAll } from 'vitest'
import { Hono } from 'hono'
import { setupTestDb, createTestSession } from '../test-utils/db'
import { SqliteXmasRepository } from '../repositories/sqlite/xmas.repository'
import { SqliteApiTokenRepository } from '../repositories/sqlite/apiToken.repository'
import { createXmasRouter } from './xmas'
import { createSessionMiddleware } from '../middleware/auth'
import { isDictionaryWord, lieAbout, liePosition, scoreGuess } from '../utils/xmasWordGuess'
import { xmasDate } from '../utils/xmasDay'
import { XMAS_SYSTEM_DEFAULTS } from '../utils/xmasSystem'
import type { AppEnv } from '../types'

describe('word guess rules', () => {
  it('scores repeated letters once each', () => {
    expect(scoreGuess('eerie', 'there')).toEqual(['near', 'miss', 'near', 'miss', 'hit'])
    expect(scoreGuess('there', 'there')).toEqual(Array(5).fill('hit'))
  })

  it('never lies with a false hit, and always changes the mark', () => {
    for (const mark of ['hit', 'near', 'miss'] as const) {
      expect(lieAbout(mark)).not.toBe(mark)
      expect(lieAbout(mark)).not.toBe('hit')
    }
  })

  it('turns over at 6 AM by the Eastern clock, across clock changes too', () => {
    const day = (iso: string) => xmasDate(new Date(iso))
    expect(day('2026-12-11T05:00:00Z')).toBe('2026-12-10')
    expect(day('2026-12-11T10:59:00Z')).toBe('2026-12-10')
    expect(day('2026-12-11T11:00:00Z')).toBe('2026-12-11')
    // Clocks go forward on 2026-03-08 and back on 2026-11-01.
    expect(day('2026-03-08T09:59:00Z')).toBe('2026-03-07')
    expect(day('2026-03-08T10:00:00Z')).toBe('2026-03-08')
    expect(day('2026-11-01T10:59:00Z')).toBe('2026-10-31')
    expect(day('2026-11-01T11:00:00Z')).toBe('2026-11-01')
  })

  it('knows plurals and past tenses', () => {
    expect(['books', 'tried', 'snow'].map(isDictionaryWord)).toEqual([true, true, true])
    expect(isDictionaryWord('zzzzz')).toBe(false)
  })
})

describe('word guess routes', () => {
  const { db, userRepo, sessionRepo, socialRepo } = setupTestDb()
  let app: Hono<AppEnv>
  let admin: string
  let sam: string
  let kim: string
  let outsider: string
  let samId: number
  let kimId: number

  const send = async (cookie: string, method: string, path: string, body?: unknown) => {
    const res = await app.request(path, {
      method,
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
    return { status: res.status, body: (await res.json()) as any }
  }
  const guess = (cookie: string, date: string, word: string) =>
    send(cookie, 'POST', `/words/${date}/guesses`, { guess: word })
  const cookie = (userId: number) => `sid=${createTestSession(sessionRepo, userId)}`

  beforeAll(async () => {
    const owner = userRepo.upsert('owner@example.com', 'x')
    samId = userRepo.createUser('sam@example.com', 'x', 'Sam').id
    kimId = userRepo.createUser('kim@example.com', 'x', 'Kim').id
    const other = userRepo.createUser('other@example.com', 'x', 'Other').id
    const group = socialRepo.createGroup('Branams', null, owner.id)
    for (const id of [samId, kimId]) {
      db.prepare('INSERT OR IGNORE INTO group_members (group_id, user_id) VALUES (?, ?)').run(group.id, id)
    }
    ;[admin, sam, kim, outsider] = [owner.id, samId, kimId, other].map(cookie)

    app = new Hono<AppEnv>()
    app.use('/*', createSessionMiddleware(sessionRepo))
    app.route('/', createXmasRouter(new SqliteXmasRepository(db), sessionRepo, new SqliteApiTokenRepository(db)))

    await send(admin, 'PUT', '/admin/words/2020-12-10', { word: 'Snowy', unlock: 'Look up' })
    await send(admin, 'PUT', '/admin/words/2099-12-11', { word: 'holly', unlock: 'Later clue' })
    new SqliteXmasRepository(db).saveSystemSettings({ ...XMAS_SYSTEM_DEFAULTS, phase: 'live' })
  })

  it('keeps admin routes and non-family out', async () => {
    expect((await send(sam, 'GET', '/admin/words')).status).toBe(403)
    expect((await send(sam, 'GET', '/admin/activity')).status).toBe(403)
    expect((await send(outsider, 'GET', '/words')).status).toBe(403)
    expect((await guess(outsider, '2020-12-10', 'books')).status).toBe(403)
  })

  it('shows released puzzles only, as new, without the word', async () => {
    const { body } = await send(sam, 'GET', '/words')
    expect(body.puzzles).toEqual([expect.objectContaining({ date: '2020-12-10', newPuzzle: true, newClue: false })])
    expect(JSON.stringify(body)).not.toContain('snowy')
    expect((await send(sam, 'GET', '/words/2099-12-11')).status).toBe(404)
    expect((await guess(sam, '2099-12-11', 'books')).status).toBe(404)
  })

  it('refuses non-words, accepts dictionary and custom words', async () => {
    expect((await guess(sam, '2020-12-10', 'zzzzz')).status).toBe(422)
    expect((await guess(sam, '2020-12-10', 'snow')).status).toBe(422)
    await send(admin, 'PUT', '/admin/custom-words', { words: ['ZZZZZ'] })
    expect((await guess(sam, '2020-12-10', 'zzzzz')).status).toBe(201)
    const { body } = await guess(sam, '2020-12-10', 'books')
    expect(body.puzzle.clue).toBeNull()
    expect(JSON.stringify(body)).not.toContain('Look up')
  })

  it('unlocks the clue for the solver only', async () => {
    const { body } = await guess(sam, '2020-12-10', 'SNOWY')
    expect(body.puzzle).toMatchObject({ solved: true, over: true, clue: 'Look up', solvedBy: ['Sam'] })
    expect((await guess(sam, '2020-12-10', 'books')).status).toBe(409)
    const other = await send(kim, 'GET', '/words/2020-12-10')
    expect(other.body.puzzle).toMatchObject({ clue: null, guesses: [], solvedBy: ['Sam'] })
  })

  it('refuses to change a word already guessed at', async () => {
    expect((await send(admin, 'PUT', '/admin/words/2020-12-10', { word: 'sleds' })).status).toBe(409)
  })

  it('lets the admin share a clue and open a puzzle, which show as new', async () => {
    await send(admin, 'POST', '/admin/words/2099-12-11/unlock', { userId: 'family', what: 'clue' })
    let list = (await send(kim, 'GET', '/words')).body.puzzles
    expect(list[0]).toMatchObject({ date: '2099-12-11', newClue: true, playable: false })
    expect((await send(kim, 'GET', '/words/2099-12-11')).body.puzzle.clue).toBe('Later clue')
    list = (await send(kim, 'GET', '/words')).body.puzzles
    expect(list[0].newClue).toBe(false)

    await send(admin, 'POST', '/admin/words/2099-12-11/unlock', { userId: kimId, what: 'puzzle' })
    expect((await guess(kim, '2099-12-11', 'books')).status).toBe(201)
    expect((await guess(sam, '2099-12-11', 'books')).status).toBe(404)
  })

  it('ends after six guesses without giving the word away', async () => {
    await send(admin, 'PUT', '/admin/words/2020-12-12', { word: 'candy' })
    for (let i = 0; i < 6; i++) await guess(kim, '2020-12-12', 'books')
    const res = await send(kim, 'GET', '/words/2020-12-12')
    expect(res.body.puzzle).toMatchObject({ over: true, solved: false })
    expect(JSON.stringify(res.body)).not.toContain('candy')
    expect((await guess(kim, '2020-12-12', 'candy')).status).toBe(409)
  })

  it('starts a fresh board after a failed try, and a solve then gives the clue', async () => {
    await send(admin, 'PUT', '/admin/words/2020-12-14', { word: 'sleds', unlock: 'Under the stairs' })
    const retry = (who: string, query = '') => send(who, 'POST', `/words/2020-12-14/retry${query}`)
    expect((await retry(kim)).status).toBe(409)
    // Six wrong guesses as they were stored before retries existed.
    const wordId = db.prepare("SELECT id FROM xmas_words WHERE date = '2020-12-14'").pluck().get() as number
    for (let i = 0; i < 6; i++) {
      db.prepare('INSERT INTO xmas_word_guesses (word_id, user_id, guess) VALUES (?, ?, ?)').run(wordId, kimId, 'books')
    }
    expect((await retry(admin, `?viewAs=${kimId}`)).status).toBe(403)

    let res = await retry(kim)
    expect(res.status).toBe(201)
    expect(res.body.puzzle).toMatchObject({ over: false, solved: false, guesses: [], clue: null })
    expect((await retry(kim)).status).toBe(409)
    const list = (await send(kim, 'GET', '/words')).body.puzzles
    expect(list.find((p: any) => p.date === '2020-12-14')).toMatchObject({ tries: 0, over: false, newPuzzle: false })

    for (let i = 0; i < 6; i++) expect((await guess(kim, '2020-12-14', 'books')).status).toBe(201)
    res = await send(kim, 'GET', '/words/2020-12-14')
    expect(res.body.puzzle).toMatchObject({ over: true, solved: false })
    expect(JSON.stringify(res.body)).not.toContain('sleds')

    expect((await retry(kim)).status).toBe(201)
    res = await guess(kim, '2020-12-14', 'sleds')
    expect(res.body.puzzle).toMatchObject({ solved: true, over: true, clue: 'Under the stairs', solvedBy: ['Kim'] })
    expect(res.body.puzzle.guesses).toHaveLength(1)
    expect((await retry(kim)).status).toBe(409)
    expect(db.prepare("SELECT count(*) FROM xmas_word_guesses WHERE word_id = ? AND guess = 'books'").pluck().get(wordId)).toBe(12)
    await send(admin, 'DELETE', '/admin/words/2020-12-14')
  })

  it('lies once while the game runs, then shows the truth', async () => {
    await send(admin, 'PUT', '/admin/words/2020-12-13', { word: 'elves', rudyLies: true })
    const wordId = db.prepare("SELECT id FROM xmas_words WHERE date = '2020-12-13'").pluck().get() as number
    const lie = liePosition(wordId, samId, 5)
    let last: any
    for (let i = 0; i < 3; i++) last = (await guess(sam, '2020-12-13', 'books')).body.puzzle
    const truth = scoreGuess('books', 'elves')
    const wrong = last.guesses.flatMap((g: any, i: number) =>
      g.marks.flatMap((m: string, j: number) => (m === truth[j] ? [] : [[i, j]]))
    )
    expect(wrong).toEqual([[lie.guess, lie.letter]])
    last = (await guess(sam, '2020-12-13', 'elves')).body.puzzle
    expect(last.guesses[lie.guess]).toMatchObject({ marks: truth, lied: lie.letter })
  })

  it('never lies to a player in easier mode, from the next load on', async () => {
    await send(admin, 'PUT', '/admin/words/2020-12-15', { word: 'elves', rudyLies: true })
    const truth = scoreGuess('books', 'elves')
    const view = async (who: string, query = '') => (await send(who, 'GET', `/words/2020-12-15${query}`)).body.puzzle
    for (let i = 0; i < 3; i++) {
      await guess(sam, '2020-12-15', 'books')
      await guess(kim, '2020-12-15', 'books')
    }
    const honest = (p: any) => p.guesses.filter((g: any) => g.guess === 'books').every((g: any) => g.marks.join() === truth.join())
    expect(honest(await view(sam))).toBe(false)

    await send(admin, 'PUT', `/admin/easier/${samId}`, { easier: true })
    let mine = await view(sam)
    expect(mine.rudyMayLie).toBe(false)
    expect(honest(mine)).toBe(true)
    expect((await view(admin, `?viewAs=${samId}`)).rudyMayLie).toBe(false)
    const other = await view(kim)
    expect(other.rudyMayLie).toBe(true)
    expect(honest(other)).toBe(false)

    mine = (await guess(sam, '2020-12-15', 'elves')).body.puzzle
    expect(mine).toMatchObject({ over: true, rudyMayLie: false })
    expect(mine.guesses.map((g: any) => g.lied)).toEqual([null, null, null, null])
    const theirs = (await guess(kim, '2020-12-15', 'elves')).body.puzzle
    expect(theirs.rudyMayLie).toBe(true)
    expect(theirs.guesses.filter((g: any) => g.lied !== null)).toHaveLength(1)

    await send(admin, 'PUT', `/admin/easier/${samId}`, { easier: false })
    await send(admin, 'DELETE', '/admin/words/2020-12-15')
  })

  it('records nothing while the admin views as a player', async () => {
    const before = db.prepare('SELECT count(*) FROM xmas_word_seen').pluck().get()
    expect((await send(admin, 'GET', `/words/2020-12-10?viewAs=${samId}`)).body.puzzle.solved).toBe(true)
    expect((await send(admin, 'POST', `/words/2020-12-10/guesses?viewAs=${samId}`, { guess: 'books' })).status).toBe(403)
    await send(admin, 'POST', `/visits?viewAs=${samId}`, { opened: true })
    expect(db.prepare('SELECT count(*) FROM xmas_word_seen').pluck().get()).toBe(before)
    expect(db.prepare('SELECT count(*) FROM xmas_visits').pluck().get()).toBe(0)
  })

  it('counts visits, views, games, guesses and solves per day', async () => {
    await send(sam, 'POST', '/visits', { opened: true })
    await send(sam, 'POST', '/visits', { opened: false })
    const { body } = await send(admin, 'GET', '/admin/activity')
    const days = body.players.find((p: any) => p.name === 'Sam').days
    expect(days).toEqual([{ date: xmasDate(), visits: 1, views: 2, games: 2, guesses: 7, solves: 2 }])
  })

  it('deletes a puzzle with its guesses', async () => {
    expect((await send(admin, 'DELETE', '/admin/words/2020-12-10')).status).toBe(200)
    expect((await send(sam, 'GET', '/words/2020-12-10')).status).toBe(404)
  })
})
