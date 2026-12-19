import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest'
import { Hono } from 'hono'
import { setupTestDb, createTestSession } from '../test-utils/db'
import { SqliteXmasRepository } from '../repositories/sqlite/xmas.repository'
import { SqliteApiTokenRepository } from '../repositories/sqlite/apiToken.repository'
import { createXmasRouter } from './xmas'
import { createSessionMiddleware } from '../middleware/auth'
import { XMAS_SYSTEM_DEFAULTS } from '../utils/xmasSystem'
import type { AppEnv } from '../types'

// Typed steps (and tag puzzles) that wait for a story puzzle. In order: each
// test builds on the ones before.
describe('waiting for a story puzzle', () => {
  const { db, userRepo, sessionRepo, socialRepo } = setupTestDb()
  const repo = () => new SqliteXmasRepository(db)
  let app: Hono<AppEnv>
  let admin: string
  let sam: string
  let kim: string
  let samId: number
  let puzzle: number
  let star: number
  let step: number
  let tag: string
  let tagPuzzle: number

  const send = async (cookie: string, method: string, path: string, body?: unknown) => {
    const res = await app.request(path, {
      method,
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
    return { status: res.status, body: (await res.json()) as any }
  }
  const ok = async (cookie: string, method: string, path: string, body?: unknown) => {
    const res = await send(cookie, method, path, body)
    expect(res.status, `${method} ${path}: ${JSON.stringify(res.body)}`).toBeLessThan(300)
    return res.body
  }
  const cookie = (userId: number) => `sid=${createTestSession(sessionRepo, userId)}`
  const stepFor = async (who: string) => (await ok(who, 'GET', '/game')).clues.find((c: any) => c.id === step)
  const adminStep = async () => (await ok(admin, 'GET', '/admin/game')).clues.find((c: any) => c.id === step)
  const answer = (who: string) => send(who, 'POST', `/game/clues/${step}/answer`, { answer: 'the other program' })
  const stepBody = (extra: object = {}) => ({
    kind: 'step', label: 'The other program', prompt: 'SECRET question', answer: 'The other program', text: 'SECRET reward', ...extra,
  })
  const after = (id: number) => ({ type: 'mystery', id })

  beforeAll(async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2026-12-19T12:00:00Z'))
    const owner = userRepo.upsert('owner@example.com', 'x')
    samId = userRepo.createUser('sam@example.com', 'x', 'Sam').id
    const kimId = userRepo.createUser('kim@example.com', 'x', 'Kim').id
    const group = socialRepo.createGroup('Branams', null, owner.id)
    for (const id of [samId, kimId]) {
      db.prepare('INSERT OR IGNORE INTO group_members (group_id, user_id) VALUES (?, ?)').run(group.id, id)
    }
    ;[admin, sam, kim] = [owner.id, samId, kimId].map(cookie)

    app = new Hono<AppEnv>()
    app.use('/*', createSessionMiddleware(sessionRepo))
    app.route('/', createXmasRouter(repo(), sessionRepo, new SqliteApiTokenRepository(db)))
    repo().saveSystemSettings({ ...XMAS_SYSTEM_DEFAULTS, phase: 'live' })

    tag = repo().createClueTag()
    const starTag = repo().createClueTag()
    star = (
      await ok(admin, 'POST', '/admin/tag-puzzles', {
        name: 'Star', launchAt: '2026-12-19T00:00', tags: [{ publicId: starTag, correct: true }],
      })
    ).id
    puzzle = (await ok(admin, 'POST', '/admin/mysteries', { name: 'SECRET star', solution: { type: 'tag', id: star } })).id
    // Sam solves it before anything waits for it.
    await ok(sam, 'POST', `/clue-tags/${starTag}`)
  })

  afterAll(() => {
    vi.useRealTimers()
  })

  it('opens a step only for a player who has solved it, earlier solves counting', async () => {
    const made = await ok(admin, 'POST', '/admin/game/clues', stepBody({ opensAfter: after(puzzle) }))
    step = made.clues.at(-1).id
    expect(made.clues.at(-1)).toMatchObject({ opensAfter: after(puzzle), opensAfterLost: false, opensAfterLabel: 'Story puzzle: SECRET star' })
    expect(made.clues.at(-1).status.map((p: any) => [p.name, p.open, p.waiting])).toEqual([['Kim', false, true], ['Sam', true, false]])

    expect(await stepFor(sam)).toMatchObject({ state: 'answer', isNew: true, prompt: 'SECRET question' })
    const unsolved = await ok(kim, 'GET', '/game')
    expect(unsolved.clues).toEqual([])
    expect(JSON.stringify(unsolved)).not.toMatch(/SECRET|mystery|opensAfter/i)
    const refused = await answer(kim)
    expect(refused).toEqual(await send(kim, 'POST', '/game/clues/999/answer', { answer: 'x' }))
    expect(refused.status).toBe(404)
  })

  it('keeps it from a player who has not solved it, after another answers and the share date', async () => {
    expect((await answer(sam)).body.correct).toBe(true)
    vi.setSystemTime(new Date('2026-12-24T12:00:00Z'))
    ;[sam, kim] = [samId, samId + 1].map(cookie)
    admin = cookie(1)
    expect(JSON.stringify(await ok(kim, 'GET', '/game'))).not.toMatch(/SECRET/)
    expect((await answer(kim)).status).toBe(404)
  })

  it('opens at once on their own solve, here marked by the admin', async () => {
    await ok(admin, 'POST', `/admin/mysteries/${puzzle}/solved`, { userId: samId + 1 })
    // Solved now, so the answer the family shares is theirs too.
    expect(await stepFor(kim)).toMatchObject({ state: 'unlocked' })
    await ok(admin, 'DELETE', `/admin/mysteries/${puzzle}/solved/${samId + 1}`)
    expect(await stepFor(kim)).toBeUndefined()
  })

  it('keeps the requirement when a change leaves it out, and clears it with null', async () => {
    await ok(admin, 'PUT', `/admin/game/clues/${step}`, stepBody())
    expect((await adminStep()).opensAfter).toEqual(after(puzzle))
    await ok(admin, 'PUT', `/admin/game/clues/${step}`, stepBody({ opensAfter: null }))
    expect((await adminStep()).opensAfter).toBeNull()
    await ok(admin, 'PUT', `/admin/game/clues/${step}`, stepBody({ opensAfter: after(puzzle) }))
    expect((await send(admin, 'PUT', `/admin/game/clues/${step}`, stepBody({ opensAfter: after(999) }))).status).toBe(422)
    expect((await send(admin, 'PUT', `/admin/game/clues/${step}`, stepBody({ opensAfter: { type: 'tag', id: star } }))).status).toBe(422)
  })

  it('refuses a loop, directly or through a chain', async () => {
    const solvedByStep = { type: 'step', id: step }
    // The step already waits for this puzzle, so it can't solve it.
    const direct = await send(admin, 'PUT', `/admin/mysteries/${puzzle}`, { name: 'SECRET star', solution: solvedByStep })
    expect(direct.status).toBe(422)

    const other = (await ok(admin, 'POST', '/admin/mysteries', { name: 'Next', solution: solvedByStep })).id
    const own = await send(admin, 'PUT', `/admin/game/clues/${step}`, stepBody({ opensAfter: after(other) }))
    expect(own).toMatchObject({ status: 422, body: { error: expect.stringMatching(/loop/) } })

    // step waits for Star puzzle; its solution (the tag puzzle) can't wait for one the step solves.
    const chain = await send(admin, 'PUT', `/admin/tag-puzzles/${star}`, {
      name: 'Star', launchAt: '2026-12-19T00:00', opensAfter: after(other),
      tags: repo().tags.listPuzzles()[0].tags.map(({ id: _, ...t }) => t),
    })
    expect(chain).toMatchObject({ status: 422, body: { error: expect.stringMatching(/loop/) } })
    await ok(admin, 'DELETE', `/admin/mysteries/${other}`)
  })

  it('lets a tag puzzle wait for a story puzzle too', async () => {
    const next = (await ok(admin, 'POST', '/admin/mysteries', { name: 'By hand' })).id
    tagPuzzle = (
      await ok(admin, 'POST', '/admin/tag-puzzles', {
        name: 'Later', launchAt: '2026-12-19T00:00', opensAfter: after(next), tags: [{ publicId: tag, correct: true }],
      })
    ).id
    expect((await ok(kim, 'POST', `/clue-tags/${tag}`)).result).toBe('early')
    await ok(admin, 'POST', `/admin/mysteries/${next}/solved`, { userId: samId + 1 })
    expect((await ok(kim, 'POST', `/clue-tags/${tag}`)).result).toBe('right')
    expect((await ok(sam, 'POST', `/clue-tags/${tag}`)).result).toBe('early')
    await ok(admin, 'DELETE', `/admin/mysteries/${next}`)
    const lost = (await ok(admin, 'GET', '/admin/tag-puzzles')).puzzles.find((p: any) => p.id === tagPuzzle)
    expect(lost).toMatchObject({ opensAfter: null, opensAfterLost: true })
  })

  it('leaves a step closed when its story puzzle is deleted', async () => {
    await ok(admin, 'DELETE', `/admin/mysteries/${puzzle}`)
    expect(await adminStep()).toMatchObject({ opensAfter: null, opensAfterLost: true, opensAfterLabel: null })
    // An edit that does not mention it keeps it closed.
    await ok(admin, 'PUT', `/admin/game/clues/${step}`, stepBody())
    expect((await adminStep()).opensAfterLost).toBe(true)
    expect(await stepFor(kim)).toBeUndefined()
    expect((await answer(kim)).status).toBe(404)
    // Their own earlier answer stays theirs.
    expect(await stepFor(sam)).toMatchObject({ state: 'unlocked' })
    await ok(admin, 'PUT', `/admin/game/clues/${step}`, stepBody({ opensAfter: null }))
    expect((await adminStep()).opensAfterLost).toBe(false)
  })
})
