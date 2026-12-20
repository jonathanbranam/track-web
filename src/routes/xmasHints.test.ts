import { describe, it, expect, beforeAll } from 'vitest'
import { Hono } from 'hono'
import { setupTestDb, createTestSession } from '../test-utils/db'
import { SqliteXmasRepository } from '../repositories/sqlite/xmas.repository'
import { SqliteApiTokenRepository } from '../repositories/sqlite/apiToken.repository'
import { createXmasRouter } from './xmas'
import { createSessionMiddleware } from '../middleware/auth'
import type { AppEnv } from '../types'

const GROUPS = [
  { name: 'Reindeer', words: ['dasher', 'dancer', 'prancer', 'vixen'] },
  { name: 'Colours', words: ['red', 'green', 'blue', 'pink'] },
  { name: 'Metals', words: ['iron', 'gold', 'lead', 'zinc'] },
  { name: 'Fruit', words: ['plum', 'pear', 'lime', 'fig'] },
].map((g, level) => ({ ...g, level }))

describe('xmas easier mode hints', () => {
  const { db, userRepo, sessionRepo, socialRepo } = setupTestDb()
  const repo = new SqliteXmasRepository(db)
  let app: Hono<AppEnv>
  let admin: string
  let sam: string
  let kim: string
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

  const DAY = '2020-12-19'
  let gridId = 0
  const keys = () => [`words/${DAY}`, `connections/${gridId}`, `snowflakes/${DAY}`]

  beforeAll(async () => {
    const owner = userRepo.upsert('owner@example.com', 'x')
    samId = userRepo.createUser('sam@example.com', 'x', 'Sam').id
    kimId = userRepo.createUser('kim@example.com', 'x', 'Kim').id
    const group = socialRepo.createGroup('Branams', null, owner.id)
    for (const id of [samId, kimId]) {
      db.prepare('INSERT OR IGNORE INTO group_members (group_id, user_id) VALUES (?, ?)').run(group.id, id)
    }
    const cookie = (id: number) => `sid=${createTestSession(sessionRepo, id)}`
    ;[admin, sam, kim] = [owner.id, samId, kimId].map(cookie)
    app = new Hono<AppEnv>()
    app.use('*', createSessionMiddleware(sessionRepo))
    app.route('/', createXmasRouter(repo, sessionRepo, new SqliteApiTokenRepository(db)))
    repo.saveSystemSettings({ ...repo.getSystemSettings(), phase: 'live' })
    await send(admin, 'PUT', `/admin/words/${DAY}`, { word: 'sleigh' })
    gridId = (await send(admin, 'POST', '/admin/connections', { releaseDate: DAY, groups: GROUPS })).body.puzzles[0].id
    await send(admin, 'PUT', `/admin/snowflakes/${DAY}`, {
      letters: 'SLEIGHT',
      centre: 'l',
      words: ['sleigh', 'light'],
    })
    await send(admin, 'PUT', `/admin/easier/${samId}`, { easier: true })
  })

  it('is set by the admin only, per game', async () => {
    for (const k of keys()) {
      expect((await send(sam, 'PUT', `/admin/hints/${k}`, { hints: ['x'] })).status).toBe(403)
      expect((await send(admin, 'PUT', `/admin/hints/${k}`, { hints: ['one', 'two', 'three'] })).body).toEqual({
        hints: ['one', 'two', 'three'],
      })
      expect((await send(admin, 'GET', `/admin/hints/${k}`)).body.hints).toHaveLength(3)
    }
    expect((await send(admin, 'PUT', '/admin/hints/words/2000-01-01', { hints: ['x'] })).status).toBe(404)
  })

  it('gives an Easier mode player one hint at a time, to the end, and keeps them', async () => {
    for (const k of keys()) {
      expect((await send(sam, 'GET', `/hints/${k}`)).body).toEqual({ easier: true, hints: [], more: true })
      expect((await send(sam, 'POST', `/hints/${k}/next`)).body).toEqual({ easier: true, hints: ['one'], more: true })
      expect((await send(sam, 'POST', `/hints/${k}/next`)).body.hints).toEqual(['one', 'two'])
      // A reload shows the same.
      expect((await send(sam, 'GET', `/hints/${k}`)).body.hints).toEqual(['one', 'two'])
      expect((await send(sam, 'POST', `/hints/${k}/next`)).body).toEqual({
        easier: true,
        hints: ['one', 'two', 'three'],
        more: false,
      })
      // Past the end changes nothing.
      expect((await send(sam, 'POST', `/hints/${k}/next`)).body.hints).toHaveLength(3)
    }
  })

  it('gives another player none, in any response', async () => {
    for (const k of keys()) {
      expect((await send(kim, 'GET', `/hints/${k}`)).body).toEqual({ easier: false })
      expect((await send(kim, 'POST', `/hints/${k}/next`)).status).toBe(403)
    }
    for (const path of [`/words/${DAY}`, `/connections/${gridId}`, `/snowflakes/${DAY}`]) {
      expect(JSON.stringify((await send(kim, 'GET', path)).body)).not.toContain('"one"')
      expect(JSON.stringify((await send(sam, 'GET', path)).body)).not.toContain('"one"')
    }
  })

  it('shows View As the viewed player\'s hints and records nothing', async () => {
    const k = `words/${DAY}`
    await send(admin, 'PUT', `/admin/hints/${k}`, { hints: ['a', 'b'] })
    expect((await send(admin, 'GET', `/hints/${k}?viewAs=${samId}`)).body.hints).toEqual(['a', 'b'])
    expect((await send(admin, 'POST', `/hints/${k}/next?viewAs=${samId}`)).status).toBe(403)
    await send(admin, 'PUT', `/admin/easier/${kimId}`, { easier: true })
    expect((await send(admin, 'GET', `/hints/${k}?viewAs=${kimId}`)).body.hints).toEqual([])
    expect((await send(admin, 'POST', `/hints/${k}/next?viewAs=${kimId}`)).status).toBe(403)
    expect(repo.hints.opened('words', DAY, kimId)).toBe(0)
    await send(admin, 'PUT', `/admin/easier/${kimId}`, { easier: false })
  })

  it('has no more hints to ask for when the list is empty', async () => {
    const k = `snowflakes/${DAY}`
    await send(admin, 'PUT', `/admin/hints/${k}`, { hints: [] })
    expect((await send(sam, 'GET', `/hints/${k}`)).body).toEqual({ easier: true, hints: [], more: false })
  })

  it('keeps a puzzle that is not out yet to itself', async () => {
    await send(admin, 'PUT', '/admin/words/2099-01-01', { word: 'sleigh' })
    await send(admin, 'PUT', '/admin/hints/words/2099-01-01', { hints: ['secret'] })
    expect((await send(sam, 'GET', '/hints/words/2099-01-01')).status).toBe(404)
    expect((await send(sam, 'POST', '/hints/words/2099-01-01/next')).status).toBe(404)
  })
})
