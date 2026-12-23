import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'fs'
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
import { load, targetProblem } from '../../scripts/xmas-finale/run'

describe('targetProblem', () => {
  const problem = (address: string, production: boolean) => targetProblem(new URL(address), production)

  it('refuses production without --production', () => {
    for (const address of ['https://xmas.branam.us', 'https://branam.us', 'http://GAMES.Branam.US:8080', 'https://xmas.branam.us./']) {
      expect(problem(address, false), address).toMatch(/--production/)
    }
  })

  it('allows other hosts without --production', () => {
    for (const address of ['http://localhost:3100', 'http://100.100.189.100:3100', 'https://notbranam.us']) {
      expect(problem(address, false), address).toBeNull()
    }
  })

  it('allows only production, over https, with --production', () => {
    expect(problem('https://xmas.branam.us', true)).toBeNull()
    for (const address of ['http://localhost:3100', 'https://notbranam.us', 'https://branam.us.example.com', 'http://xmas.branam.us']) {
      expect(problem(address, true), address).not.toBeNull()
    }
  })
})

describe('load', () => {
  const dir = mkdtempSync(join(tmpdir(), 'finale-load-'))
  afterAll(() => rmSync(dir, { recursive: true }))
  const picture = (name: string) => {
    const path = join(dir, name)
    writeFileSync(path, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 9"><title>${name}</title></svg>`)
    return path
  }
  const pictures = ['--power-picture', picture('power.svg'), '--power-width', '100', '--lamps-picture', picture('lamps.svg'), '--lamps-width', '90', '--test-picture', picture('pattern.svg'), '--test-width', '80']

  let repo: SqliteXmasRepository
  let app: Hono<AppEnv>
  let cookie: string
  let tags: string[]
  let writes: string[]
  let lines: string[]

  beforeEach(() => {
    const db = new Database(':memory:')
    db.pragma('foreign_keys = ON')
    migrate(db)
    new SqliteUserRepository(db).upsert('owner@example.com', 'x')
    const sessions = new SqliteSessionRepository(db)
    cookie = `sid=${createTestSession(sessions, 1)}`
    repo = new SqliteXmasRepository(db)
    const tokens = new SqliteApiTokenRepository(db)
    app = new Hono<AppEnv>()
    app.use('/api/xmas/*', createAuthMiddleware(tokens, sessions))
    app.route('/api/xmas', createXmasRouter(repo, sessions, tokens))
    tags = Array.from({ length: 6 }, () => repo.createClueTag())
    writes = []
    lines = []
  })

  // Nothing leaves the process: login is answered here, the rest by the app.
  const fetchFn = async (url: URL, init: RequestInit) => {
    if (url.pathname === '/api/auth/login') return new Response('{}', { headers: { 'Set-Cookie': `${cookie}; Path=/` } })
    if (init.method !== 'GET') writes.push(`${init.method} ${url.pathname}`)
    return app.request(url.pathname + url.search, init)
  }
  const run = (...args: string[]) => load(args, { EMAIL: 'owner@example.com', PASSWORD: 'secret' }, fetchFn, (l) => lines.push(l))
  const production = (...args: string[]) => run('--production', '--api', 'https://xmas.branam.us', ...args)
  const games = () => repo.finale.listGames()

  it('writes nothing on a dry run', async () => {
    await production('--tags', tags.join(), ...pictures)
    expect(writes).toEqual([])
    expect(games()).toEqual([])
    expect(lines.join('\n')).toMatch(/DRY RUN[\s\S]*would add: \(puzzle\)[\s\S]*would add picture: test-mode/)
  })

  it('writes nothing with --dry-run', async () => {
    await run('--dry-run')
    expect(writes).toEqual([])
    expect(lines[0]).toMatch(/Leave out --dry-run/)
  })

  it('writes with --write, and a second write makes nothing new', async () => {
    const args = ['--write', '--tags', tags.join().toUpperCase()]
    await production(...args, ...pictures)
    const first = games()
    expect(first).toHaveLength(5)
    const [puzzle, memory] = [first[2], first[4]]
    expect((memory.settings.items as { tag: string }[]).map((i) => i.tag)).toEqual(tags)
    expect((puzzle.settings.testMode as { text: string }).text).toBe('TEST PATTERN')
    expect(puzzle.settings.pictures).toMatchObject({ star: { width: 100 }, bell: { width: 90 }, holly: { width: 100 }, 'test-mode': { width: 80 } })

    // Again, without the files: the pictures are there.
    writes = []
    await production(...args)
    expect(games().map((g) => g.id)).toEqual(first.map((g) => g.id))
    expect(games()[2].settings.pictures).toEqual(puzzle.settings.pictures)
    expect(writes.filter((w) => w.includes('picture') || w.includes('clue-tags'))).toEqual([])
    expect(repo.tags.listTags()).toHaveLength(6)
    expect(lines).toContain('\nSwitches as they were: finale off, restore off.')
  })

  const ART = join(__dirname, '../../scripts/xmas-finale')
  const PICTURES = [['star', 'tv-power.svg'], ['bell', 'tv-lamps.svg'], ['candle', 'tv-sound.svg'], ['tree', 'tv-wiring.svg'], ['stocking', 'tv-selftest.svg'], ['snowflake', 'tv-display.svg'], ['holly', 'tv-mechanical.svg'], ['test-mode', 'tv-pattern.svg']]
  // SELF-TEST has none on purpose: the played-out test is its animation.
  const REPAIRS = PICTURES.filter(([key]) => key !== 'stocking' && key !== 'test-mode').map(([key, file]) => [key, file.replace('.svg', '-fixed.svg')])
  type Stored = Record<string, { data: string; width: number }>
  const expectFiles = (stored: Stored, files: string[][]) => {
    expect(Object.keys(stored).sort()).toEqual(files.map(([key]) => key).sort())
    for (const [key, file] of files) {
      expect(stored[key].width, key).toBe(100)
      expect(Buffer.from(stored[key].data, 'base64'), key).toEqual(readFileSync(join(ART, file)))
    }
  }

  it.each([
    ['another server', () => run()],
    ['production', () => production('--write', '--tags', tags.join())],
  ])('takes every picture and repair animation beside it, on %s', async (_, first) => {
    await first()
    expectFiles(games()[2].settings.pictures as Stored, PICTURES)
    expectFiles(games()[2].settings.repairs as Stored, REPAIRS)
    expect(lines).toContain('repair animation missing: stocking (no tv-selftest-fixed.svg beside the script)')
  })

  it('keeps the story puzzle set by hand on the last game', async () => {
    await run()
    const memory = games()[4]
    const marksPuzzle = repo.mysteries.save(null, { name: 'Tree', note: '', solution: { type: 'admin' }, clues: [], opening: { always: false, at: null, after: null } })
    repo.finale.updateGame(memory.id, { ...memory, settings: { ...memory.settings, marksPuzzle } })
    await run()
    expect(games()[4].settings.marksPuzzle).toBe(marksPuzzle)
    // All seven are a fault from the start.
    expect((games()[2].settings.puzzles as { system: string; waitsFor?: string[] }[]).map((p) => [p.system, p.waitsFor])).toEqual(
      ['POWER', 'SOUND', 'LAMPS', 'MECHANICAL', 'DISPLAY', 'WIRING', 'SELF-TEST'].map((system) => [system, undefined])
    )
  })

  it('never replaces one that is there', async () => {
    await run()
    const { pictures: before, repairs } = games()[2].settings
    writes = []
    await run('--power-repair', picture('other.svg'))
    expect(games()[2].settings.pictures).toEqual(before)
    expect(games()[2].settings.repairs).toEqual(repairs)
    expect(writes.filter((w) => w.endsWith('/repair') || w.endsWith('/picture'))).toEqual([])
    expect(lines).toContain('repair animation kept: star')
    expect(lines).toContain('picture kept: holly')
  })

  it('reports a missing file and loads the rest', async () => {
    const some = mkdtempSync(join(dir, 'some-'))
    writeFileSync(join(some, 'tv-sound.svg'), readFileSync(join(ART, 'tv-sound.svg')))
    await load(['--content', join(ART, 'draft.json')], { EMAIL: 'owner@example.com', PASSWORD: 'secret' }, fetchFn, (l) => lines.push(l), some)
    expect(games()).toHaveLength(5)
    expectFiles(games()[2].settings.pictures as Stored, [['candle', 'tv-sound.svg']])
    expect(games()[2].settings.repairs).toBeUndefined()
    expect(lines).toContain('picture missing: holly (no tv-mechanical.svg beside the script)')
    expect(lines).toContain('picture missing: test-mode (no tv-pattern.svg beside the script)')
    expect(lines).toContain('repair animation missing: candle (no tv-sound-fixed.svg beside the script)')
  })

  it('refuses before writing anything', async () => {
    const written = ['--write', '--tags']
    await expect(production('--write', ...pictures)).rejects.toThrow(/needs --tags/)
    await expect(production(...written, [...tags.slice(1), 'zzzz'].join(), ...pictures)).rejects.toThrow(/no clue tag zzzz/)
    await expect(production(...written, [...tags.slice(1), tags[1]].join(), ...pictures)).rejects.toThrow(/twice/)
    await expect(production(...written, tags.slice(1).join(), ...pictures)).rejects.toThrow(/takes 6/)
    const res = await app.request('/api/xmas/admin/tag-puzzles', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: JSON.stringify({ name: 'Ornaments', launchAt: '2026-12-01T00:00', tags: [{ publicId: tags[0], label: 'a', correct: true, message: 'Yes.' }, { publicId: repo.createClueTag(), label: 'b', correct: false, message: 'No.' }] }),
    })
    expect(res.ok).toBe(true)
    await expect(production(...written, tags.join(), ...pictures)).rejects.toThrow(/in the tag puzzle "Ornaments"/)
    expect(writes).toEqual([])
    expect(games()).toEqual([])
  })

  it('without --production makes its own tags', async () => {
    await run()
    expect(games()).toHaveLength(5)
    expect(repo.tags.listTags()).toHaveLength(12)
    expect(lines).toContain('picture added: test-mode (width 100)')
  })
})
