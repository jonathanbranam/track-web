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
    tags = Array.from({ length: 8 }, () => repo.createClueTag())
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
    expect([...(memory.settings.items as { tag: string }[]), ...(memory.settings.decoys as { tag: string }[])].map((i) => i.tag)).toEqual(tags)
    expect((puzzle.settings.testMode as { text: string }).text).toBe('TEST PATTERN')
    expect(puzzle.settings.pictures).toMatchObject({ star: { width: 100 }, bell: { width: 90 }, holly: { width: 100 }, 'test-mode': { width: 80 } })

    // Again, without the files: the pictures are there.
    writes = []
    await production(...args)
    expect(games().map((g) => g.id)).toEqual(first.map((g) => g.id))
    expect(games()[2].settings.pictures).toEqual(puzzle.settings.pictures)
    expect(writes.filter((w) => w.includes('picture') || w.includes('clue-tags'))).toEqual([])
    expect(repo.tags.listTags()).toHaveLength(8)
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

  it('loads everything in draft.json into an empty finale', async () => {
    await run()
    const draft = JSON.parse(readFileSync(join(ART, 'draft.json'), 'utf8'))
    const [first, elf, puzzle, rudy, memory] = games()
    expect([first, elf, rudy].map((g) => [g.title, g.text])).toEqual([...draft.opening, draft.beforeMemory])
    expect(puzzle.settings.puzzles).toEqual(draft.puzzles)
    expect(puzzle.settings.testMode).toMatchObject({ sequence: ['right', 'left', 'start', 'coin', 'right'], mocks: draft.mocks })
    expect((puzzle.settings.puzzles as { system: string; answers?: string[] }[]).find((p) => p.system === 'SOUND')!.answers).toEqual(['STILL ALIVE'])
    expect(memory.text).toBe(draft.memory.text)
    expect(memory.settings).toMatchObject({ about: draft.memory.about, early: draft.memory.early, closing: draft.closing })
    expect((memory.settings.items as { label: string; rudy: string }[]).map((i) => [i.label, i.rudy])).toEqual(draft.memory.order.map((label: string, i: number) => [label, draft.memory.fade[i]]))
    expect(draft.memory.order).toEqual(['TEMPER', 'LOGIC', 'VOICE', 'MEMORY', 'EYE', 'SCORE'])
    expect((memory.settings.decoys as { label: string; rudy: string }[]).map(({ label, rudy }) => ({ label, rudy }))).toEqual(draft.memory.decoys)
    expectFiles(puzzle.settings.pictures as Stored, PICTURES)
    expectFiles(puzzle.settings.repairs as Stored, REPAIRS)
  })

  describe('--replace', () => {
    const changedDraft = () => {
      const path = join(dir, 'changed.json')
      const draft = JSON.parse(readFileSync(join(ART, 'draft.json'), 'utf8'))
      draft.opening[0][1] = 'A new line.'
      draft.testMode = ['COIN', 'START']
      writeFileSync(path, JSON.stringify(draft))
      return path
    }
    const changed = () => ['--content', changedDraft(), '--test-picture', picture('new-pattern.svg'), '--test-width', '100', '--power-repair', picture('new-fixed.svg')]
    const stored = () => games().map(({ text, settings }) => ({ text, settings }))

    it('replaces what differs, and leaves alone what is the same', async () => {
      await run()
      const before = games()[2].settings
      writes = []
      lines = []
      await run('--replace', ...changed())
      const [message, , puzzle] = games()
      expect(message.text).toBe('A new line.')
      expect((puzzle.settings.testMode as { sequence: string[] }).sequence).toEqual(['coin', 'start'])
      const pictures = puzzle.settings.pictures as Stored
      expect(Buffer.from(pictures['test-mode'].data, 'base64')).toEqual(readFileSync(join(dir, 'new-pattern.svg')))
      expect(Buffer.from((puzzle.settings.repairs as Stored).star.data, 'base64')).toEqual(readFileSync(join(dir, 'new-fixed.svg')))
      expect(pictures.star).toEqual((before.pictures as Stored).star)
      expect(writes).toHaveLength(4)
      expect(lines).toContain(`updated: game ${message.id} (message) Rudy is in charge now (replaces text)`)
      expect(lines).toContain(`updated: game ${puzzle.id} (puzzle) Repair the GIFTNET (replaces settings.testMode)`)
      expect(lines).toContain(`same: game ${games()[4].id} (scan-order) Memory modules`)
      expect(lines).toContain('picture replaced: test-mode (width 100)')
      expect(lines).toContain('repair animation replaced: star')
      expect(lines).toContain('picture same: star')

      writes = []
      await run('--replace', ...changed())
      expect(writes).toEqual([])
    })

    it('writes nothing on a dry run', async () => {
      await production('--write', '--tags', tags.join())
      const before = stored()
      writes = []
      lines = []
      await production('--replace', '--tags', tags.join(), ...changed())
      expect(writes).toEqual([])
      expect(stored()).toEqual(before)
      expect(lines).toContain('would replace picture: test-mode (width 100)')
      expect(lines).toContain('would replace repair animation: star')
      expect(lines.join('\n')).toMatch(/would update: game \d+ \(puzzle\) Repair the GIFTNET \(replaces settings\.testMode\)/)
    })

    it.each(['running', 'skipped', 'solved', 'ended-early'] as const)('refuses before writing once a game is %s', async (status) => {
      await run()
      const before = stored()
      const { id } = games()[1]
      if (status === 'skipped') repo.finale.skip(id)
      else {
        repo.finale.startRun(id, null)
        if (status !== 'running') repo.finale.endRun(id, status)
      }
      writes = []
      await expect(run('--replace', ...changed())).rejects.toThrow(`Played: Message from ELF (${status}).`)
      expect(writes).toEqual([])
      expect(stored()).toEqual(before)
    })
  })

  it('over the six there were, keeps their tags, gives the sixth to SCORE and makes two more', async () => {
    const draft = JSON.parse(readFileSync(join(ART, 'draft.json'), 'utf8'))
    const path = join(dir, 'six.json')
    const { decoys: _, ...memory } = draft.memory
    writeFileSync(path, JSON.stringify({ ...draft, memory: { ...memory, order: [...memory.order.slice(0, 5), 'NOSE'] } }))
    await run('--content', path)
    const settings = () => games()[4].settings as unknown as { items: { tag: string; label: string }[]; decoys?: { tag: string; label: string }[] }
    const before = settings().items.map((i) => i.tag)
    expect(settings().decoys).toBeUndefined()

    lines = []
    await run('--replace')
    expect(settings().items.map((i) => i.tag)).toEqual(before)
    expect(settings().items[5].label).toBe('SCORE')
    const made = settings().decoys!.map((d) => d.tag)
    expect(new Set([...before, ...made]).size).toBe(8)
    expect(lines).toContain(`  6. SCORE: /c/${before[5]}`)
    expect(lines).toContain(`  7. MANNERS (WRONG): /c/${made[0]}`)
    expect(lines).toContain(`  8. HUMOR (WRONG): /c/${made[1]}`)

    writes = []
    await run('--replace')
    expect(writes).toEqual([])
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
    await expect(production(...written, tags.slice(1).join(), ...pictures)).rejects.toThrow(/takes 8/)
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
    expect(repo.tags.listTags()).toHaveLength(16)
    expect(lines).toContain('picture added: test-mode (width 100)')
  })
})
