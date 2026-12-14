import { describe, it, expect, beforeAll } from 'vitest'
import { Hono } from 'hono'
import { setupTestDb, createTestSession } from '../test-utils/db'
import { SqliteXmasRepository } from '../repositories/sqlite/xmas.repository'
import { SqliteApiTokenRepository } from '../repositories/sqlite/apiToken.repository'
import { createXmasRouter, createXmasThemeRouter } from './xmas'
import { createSessionMiddleware } from '../middleware/auth'
import { XMAS_SYSTEM_DEFAULTS } from '../utils/xmasSystem'
import type { AppEnv } from '../types'

describe('game phase', () => {
  const { db, userRepo, sessionRepo, socialRepo } = setupTestDb()
  const repo = () => new SqliteXmasRepository(db)
  let app: Hono<AppEnv>
  let admin: string
  let sam: string
  let samId: number
  let gift: string
  let place: string

  const send = async (cookie: string, method: string, path: string, body?: unknown) => {
    const res = await app.request(path, {
      method,
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
    return { status: res.status, body: (await res.json()) as any }
  }
  const setPhase = (phase: string, cookie = admin) => send(cookie, 'PUT', '/admin/phase', { phase })

  const gated: [string, string, unknown?][] = [
    ['GET', '/words'],
    ['GET', '/words/2020-01-01'],
    ['POST', '/words/2020-01-01/guesses', { guess: 'there' }],
    ['GET', '/connections'],
    ['GET', '/connections/1'],
    ['POST', '/connections/1/guesses', { words: ['a', 'b', 'c', 'd'] }],
    ['POST', '/connections/1/retry'],
    ['GET', '/game'],
    ['POST', '/game/seen'],
    ['POST', '/game/clues/1/answer', { answer: 'x' }],
  ]

  beforeAll(async () => {
    const owner = userRepo.upsert('owner@example.com', 'x')
    samId = userRepo.createUser('sam@example.com', 'x', 'Sam').id
    const group = socialRepo.createGroup('Branams', null, owner.id)
    db.prepare('INSERT OR IGNORE INTO group_members (group_id, user_id) VALUES (?, ?)').run(group.id, samId)
    ;[admin, sam] = [owner.id, samId].map((id) => `sid=${createTestSession(sessionRepo, id)}`)

    app = new Hono<AppEnv>()
    app.use('/*', createSessionMiddleware(sessionRepo))
    app.route('/', createXmasRouter(repo(), sessionRepo, new SqliteApiTokenRepository(db)))

    ;[gift, place] = repo().createTags(2)
    repo().createGift(gift, 'Sam', 'SECRET robot', 'gold stars', { status: 'under_tree' })
    const clue = { label: 'SECRET', text: 'Look up', needsStart: false }
    await send(admin, 'POST', '/admin/game/clues', { ...clue, kind: 'place', tagId: place })
  })

  it('is pre-launch by default, also for settings saved before there were phases', () => {
    expect(repo().getSystemSettings().phase).toBe('prelaunch')
    const { phase: _, ...old } = XMAS_SYSTEM_DEFAULTS
    db.prepare('INSERT INTO xmas_settings (id, data) VALUES (1, ?)').run(JSON.stringify(old))
    expect(repo().getSystemSettings().phase).toBe('prelaunch')
  })

  it('refuses players and View As every game route before launch', async () => {
    for (const [method, path, body] of gated) {
      expect((await send(sam, method, path, body)).status, path).toBe(403)
      expect((await send(admin, method, `${path}?viewAs=${samId}`, body)).body, path).toEqual({ error: 'Not open yet' })
    }
    expect((await send(admin, 'GET', '/admin/game')).status).toBe(200)
    expect((await send(admin, 'GET', '/admin/words')).status).toBe(200)
    expect((await send(admin, 'GET', '/admin/connections')).status).toBe(200)
  })

  it('treats a place tag as a blank one, and counts gift scans', async () => {
    expect((await send(sam, 'POST', '/scans', { publicId: place })).status).toBe(404)
    expect((await send(admin, 'POST', `/scans?viewAs=${samId}`, { publicId: place })).status).toBe(404)
    expect(repo().game.listFinds()).toEqual([])
    const scan = await send(sam, 'POST', '/scans', { publicId: gift })
    expect(scan.status).toBe(201)
    expect(scan.body).not.toHaveProperty('unlocked')
    expect((await send(sam, 'GET', '/leaderboard')).body).toEqual({ players: [{ name: 'Sam', scans: 1 }] })
    expect((await send(sam, 'GET', '/phase')).body).toEqual({ live: false, opening: false })
  })

  it('opens the games when the admin says so, and closes them again', async () => {
    expect((await setPhase('live', sam)).status).toBe(403)
    expect((await setPhase('nonsense')).status).toBe(422)
    expect((await setPhase('live')).status).toBe(200)
    expect((await send(sam, 'GET', '/phase')).body).toEqual({ live: true, opening: false })
    for (const path of ['/words', '/connections', '/game']) expect((await send(sam, 'GET', path)).status, path).toBe(200)
    expect((await send(sam, 'POST', '/scans', { publicId: place })).body).toEqual({ place: true, unlocked: true })

    // Saving the other settings does not touch the phase.
    const { settings } = (await send(admin, 'GET', '/admin/system')).body
    await send(admin, 'PUT', '/admin/system', { ...settings, phase: 'prelaunch' })
    expect(repo().getSystemSettings().phase).toBe('live')

    await setPhase('prelaunch')
    expect((await send(sam, 'GET', '/game')).status).toBe(403)
  })

  it('has a theme only the admin can change, readable signed out', async () => {
    const pub = createXmasThemeRouter(repo())
    const theme = async () => (await pub.request('/theme')).json()
    expect(await theme()).toEqual({ theme: 'crt-red' })
    expect((await send(sam, 'PUT', '/admin/theme', { theme: 'crt' })).status).toBe(403)
    expect((await send(admin, 'PUT', '/admin/theme', { theme: 'pink' })).status).toBe(422)
    expect((await send(admin, 'PUT', '/admin/theme', { theme: 'christmas' })).status).toBe(200)
    expect(await theme()).toEqual({ theme: 'christmas' })

    // Neither the other settings nor the phase switch touch it.
    const { settings } = (await send(admin, 'GET', '/admin/system')).body
    await send(admin, 'PUT', '/admin/system', { ...settings, theme: 'crt' })
    await setPhase('prelaunch')
    expect(await theme()).toEqual({ theme: 'christmas' })
  })
})
