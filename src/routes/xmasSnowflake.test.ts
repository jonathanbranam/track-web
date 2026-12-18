import { describe, it, expect, beforeAll } from 'vitest'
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
  const puzzle = { letters: 'SLEIGHT', centre: 'l', words: ['Sleigh', 'LIGHT', 'gleets', 'sleight'], unlock: 'Look in the sled' }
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
    expect(saved.bonusCount).toBeGreaterThan(50)
  })

  it('sends a player no clue word or length until found or asked for', async () => {
    const list = await send(sam, 'GET', '/snowflakes')
    expect(list.body.puzzles).toEqual([{ date: DAY, found: 0, total: 4, started: false, solved: false }])
    const { body } = await send(sam, 'GET', `/snowflakes/${DAY}`)
    expect(body.puzzle).toMatchObject({ centre: 'l', total: 4, clueWords: [], bonusWords: [], unlock: null, hint: null })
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
    const bonus = await guess(sam, 'hill')
    expect(bonus.result).toBe('bonus')
    expect(bonus.puzzle).toMatchObject({ clueWords: ['gleets'], bonusWords: ['hill'], solved: false, unlock: null })
    // Another player sees none of it.
    expect((await send(kim, 'GET', `/snowflakes/${DAY}`)).body.puzzle).toMatchObject({ clueWords: [], bonusWords: [] })
  })

  it('gives the unfound lengths once asked, and the unlock once solved', async () => {
    expect((await send(sam, 'POST', `/snowflakes/${DAY}/hint`)).body.puzzle.hint).toEqual([5, 6, 7])
    await guess(sam, 'sleigh')
    await guess(sam, 'light')
    const { puzzle: done } = await guess(sam, 'sleight')
    expect(done).toMatchObject({ solved: true, unlock: 'Look in the sled', hint: [], blizzards: ['sleight'], solvedBy: ['Sam'] })
  })

  it('locks the letters and words once played, but not the unlock text', async () => {
    const put = (body: object) => send(admin, 'PUT', `/admin/snowflakes/${DAY}`, body)
    expect((await put({ ...puzzle, centre: 'e' })).status).toBe(422)
    expect((await put({ ...puzzle, words: ['sleigh'] })).status).toBe(409)
    const changed = await put({ ...puzzle, unlock: 'New text' })
    expect(changed.status).toBe(200)
    expect(changed.body.puzzles[0]).toMatchObject({ unlock: 'New text', played: true })
  })

  it('lets the admin try it, writing nothing', async () => {
    const before = repo.snowflakes.listFinds(DAY).length
    const trial = await send(admin, 'POST', `/admin/snowflakes/${DAY}/trial`, { words: ['sleigh', 'hill', 'eight'], hint: true })
    expect(trial.body.result).toBe('centre')
    expect(trial.body.puzzle).toMatchObject({ clueWords: ['sleigh'], bonusWords: ['hill'], hint: [5, 6, 7] })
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

  it('clears play, never puzzles, on a history reset', () => {
    repo.resetHistory({ userId: null, item: null, kinds: ['snowflakes'] })
    expect(repo.snowflakes.listFinds(DAY)).toEqual([])
    expect(repo.snowflakes.listHints(DAY)).toEqual([])
    expect(repo.snowflakes.listPuzzles()).toHaveLength(2)
  })
})
