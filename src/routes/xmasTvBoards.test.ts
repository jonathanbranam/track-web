// The TV's "Today's best" and "First to solve" (openspec/specs/xmas-gifts).
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { setupTestDb } from '../test-utils/db'
import { SqliteXmasRepository } from '../repositories/sqlite/xmas.repository'
import { SqliteSocialRepository } from '../repositories/sqlite/social.repository'
import { createXmasGame } from './xmasGame'
import { terminalBoard } from './xmasTerminal'
import type { Board, GameBest } from '../../client-xmas/src/terminal/api'

describe("GIFTNET Terminal: today's best and first to solve", () => {
  const { db, userRepo } = setupTestDb()
  const repo = new SqliteXmasRepository(db)
  const game = createXmasGame(repo)
  let sam: number
  let kit: number
  let lee: number

  const at = (time: string, date = '2026-12-15') => vi.setSystemTime(new Date(`${date}T${time}:00.000Z`))
  const board = () => terminalBoard(repo, game) as unknown as Board
  const best = (kind: GameBest['kind']) => board().games!.best.find((g) => g.kind === kind)!
  const winners = (kind: GameBest['kind']) => best(kind).best.map((b) => b.name)
  const setPhase = (phase: 'prelaunch' | 'live' | 'opening') => repo.saveSystemSettings({ ...repo.getSystemSettings(), phase })

  beforeAll(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    at('12:00')
    userRepo.upsert('owner@example.com', 'x')
    ;[sam, kit, lee] = ['Sam', 'Kit', 'Lee'].map((name) => userRepo.createUser(`${name}@example.com`, 'x', name).id)
    const social = new SqliteSocialRepository(db)
    const group = social.createGroup('Branams', null, 1)
    for (const id of [sam, kit, lee]) social.addMember(group.id, id)
    setPhase('live')
  })
  afterAll(() => vi.useRealTimers())
  beforeEach(() => {
    at('12:00')
    for (const table of ['words', 'word_guesses', 'conn_puzzles', 'conn_guesses', 'snowflakes', 'snowflake_finds', 'snowflake_hints', 'snowflake_pattern_hints', 'hints', 'hints_opened', 'mystery_solves', 'mysteries', 'clue_attempts', 'clue_finds', 'tag_opens', 'tag_order_tries']) {
      db.exec(`DELETE FROM xmas_${table}`)
    }
  })

  const word = () => {
    repo.words.saveWord({ date: '2026-12-15', word: 'zebra', unlock: 'WORD-CLUE', rudyLies: false })
    return repo.words.listWords()[0].id
  }
  // `wrong` misses, a retry after every six, then the answer.
  const solveWord = (id: number, userId: number, time: string, wrong = 0) => {
    at(time)
    for (let i = 0; i < wrong; i++) {
      repo.words.addGuess(id, userId, 'okapi')
      if ((i + 1) % 6 === 0) repo.words.addRetry(id, userId)
    }
    repo.words.addGuess(id, userId, 'zebra')
  }
  const hint = (gameName: 'words' | 'connections' | 'snowflakes', key: string, userId: number) => {
    repo.hints.set(gameName, key, ['HINT-ONE', 'HINT-TWO'])
    repo.hints.openNext(gameName, key, userId, 2)
  }

  it('says when there are no games, and when nobody has solved one', () => {
    expect(board().games!.best).toEqual([])
    word()
    expect(board().games!.best).toEqual([{ kind: 'word', part: null, first: null, best: [] }])
    expect(board().games!.firstSolves).toEqual([])
  })

  it('takes the first by time alone, and the best by retries, then guesses, then hints', () => {
    const id = word()
    solveWord(id, sam, '11:00', 6) // first, after a retry
    expect(best('word').first).toEqual({ name: 'Sam', at: '2026-12-15T11:00:00.000Z' })
    expect(best('word').best).toEqual([{ name: 'Sam', count: 7, hints: 0, retries: 1 }])
    // No retry beats a retry, however many guesses.
    solveWord(id, kit, '11:10', 3)
    hint('words', '2026-12-15', kit)
    expect(best('word').best).toEqual([{ name: 'Kit', count: 4, hints: 1, retries: 0 }])
    // A hint with no miss beats misses with no hint.
    solveWord(id, lee, '11:20')
    hint('words', '2026-12-15', lee)
    expect(winners('word')).toEqual(['Lee'])
    expect(best('word').first!.name).toBe('Sam')
  })

  it('breaks a tie by hints, and names everyone still level', () => {
    const id = word()
    solveWord(id, sam, '11:00', 1)
    hint('words', '2026-12-15', sam)
    solveWord(id, kit, '11:10', 1)
    solveWord(id, lee, '11:20', 1)
    expect(winners('word')).toEqual(['Kit', 'Lee'])
  })

  const groups = ['a', 'b', 'c', 'd'].map((g) => ({ name: `NAME-${g}`, words: [1, 2, 3, 4].map((n) => `${g}word${n}`) }))
  const grid = (releaseDate = '2026-12-15') => {
    repo.connections.savePuzzle(null, { releaseDate, needsStart: false, unlock: null, retryMinutes: 0, groups, brokenWord: null })
    return repo.connections.listPuzzles().at(-1)!.id
  }
  const solveGrid = (id: number, userId: number, time: string, { wrong = 0, retry = false } = {}) => {
    at(time)
    const miss = () => repo.connections.addGuess(id, userId, ['aword1', 'bword1', 'cword1', 'dword1'], null)
    if (retry) {
      for (let i = 0; i < 4; i++) miss()
      repo.connections.addGuess(id, userId, null, null)
    }
    for (let i = 0; i < wrong; i++) miss()
    groups.forEach((g, level) => repo.connections.addGuess(id, userId, g.words, level))
  }

  it('ranks Connections by retries, then wrong guesses, then hints, each grid by itself', () => {
    const first = grid()
    const second = grid()
    solveGrid(first, sam, '11:00', { retry: true })
    expect(best('connections').best).toEqual([{ name: 'Sam', count: 4, hints: 0, retries: 1 }])
    solveGrid(first, kit, '11:10', { wrong: 3 })
    expect(winners('connections')).toEqual(['Kit'])
    solveGrid(first, lee, '11:20')
    hint('connections', String(first), lee)
    expect(best('connections').best).toEqual([{ name: 'Lee', count: 0, hints: 1, retries: 0 }])
    expect(board().games!.best.map((g) => [g.kind, g.part, g.first?.name ?? null])).toEqual([
      ['connections', 1, 'Sam'],
      ['connections', 2, null],
    ])
    solveGrid(second, kit, '11:30')
    expect(board().games!.best[1].best.map((b) => b.name)).toEqual(['Kit'])
  })

  it('ranks Snowflake by the score now, then hints, counted from every source', () => {
    const date = '2026-12-21'
    repo.snowflakes.savePuzzle({
      date, letters: 'tinselg', centre: 't', words: ['tinsel', 'silent'], clues: [], goal: null, accepted: ['gist', 'lint', 'tile', 'tinge'], unlock: null,
    })
    const find = (userId: number, time: string, ...words: string[]) => {
      at(time, date)
      for (const w of words) repo.snowflakes.addFind(date, userId, w)
    }
    // Tinsel and silent: 6 + 5 points each.
    find(sam, '13:00', 'tinsel', 'silent')
    repo.snowflakes.addHint(date, sam)
    repo.snowflakes.addPatternHint(date, sam, 'tinsel')
    hint('snowflakes', date, sam)
    expect(best('snowflake').best).toEqual([{ name: 'Sam', count: 12, hints: 3, retries: 0 }])
    // The same points with no hints bought: 12.
    find(kit, '13:10', 'lint', 'tile', 'gist', 'tinsel', 'silent')
    expect(best('snowflake').best).toEqual([{ name: 'Kit', count: 25, hints: 0, retries: 0 }])
    // Level on points, so fewer hints wins.
    find(lee, '13:20', 'lint', 'tile', 'gist', 'tinsel', 'silent')
    hint('snowflakes', date, lee)
    expect(winners('snowflake')).toEqual(['Kit'])
    expect(best('snowflake').first!.name).toBe('Sam')
  })

  it("drops yesterday's games at 6 AM, and shows none before their day", () => {
    const id = word()
    grid('2026-12-16')
    solveWord(id, sam, '11:00')
    at('10:59', '2026-12-16')
    expect(board().games!.best.map((g) => g.kind)).toEqual(['word'])
    at('11:00', '2026-12-16')
    expect(board().games!.best).toEqual([{ kind: 'connections', part: null, first: null, best: [] }])
  })

  const mystery = (solution: Parameters<typeof repo.mysteries.save>[1]['solution'] = { type: 'admin' }) =>
    repo.mysteries.save(null, {
      name: 'SECRET-NAME', note: 'SECRET-NOTE', solution, clues: [], opening: { always: true, at: null, after: null },
    })
  // A solve the player made, as `sync` records one.
  const solved = (id: number, userId: number, time: string, how: 'scan' | 'tag' | 'step') =>
    db.prepare('INSERT INTO xmas_mystery_solves (mystery_id, user_id, solved_at, how) VALUES (?, ?, ?, ?)')
      .run(id, userId, `2026-12-15T${time}:00.000Z`, how)

  it('names the first player to solve each story puzzle, newest first, leaving out marks', () => {
    const one = mystery({ type: 'scan' })
    const marked = mystery()
    mystery() // unsolved
    const four = mystery({ type: 'scan' })
    solved(one, kit, '11:30', 'scan')
    solved(one, sam, '11:00', 'scan')
    repo.mysteries.mark(marked, [sam, kit], '2026-12-15T09:00:00.000Z')
    repo.mysteries.mark(four, [lee], '2026-12-15T09:00:00.000Z')
    solved(four, kit, '11:40', 'scan')
    expect(board().games!.firstSolves).toEqual([
      { number: 4, name: 'Kit', at: '2026-12-15T11:40:00.000Z', wrong: 0 },
      { number: 1, name: 'Sam', at: '2026-12-15T11:00:00.000Z', wrong: 0 },
    ])
  })

  it('counts the wrong tries before the solve, of each kind', () => {
    const clue = (label: string) =>
      repo.game.saveClue(null, {
        kind: 'step', label, text: 'STEP-TEXT', prompt: 'STEP-PROMPT', answer: 'RIGHT-ANSWER\nOTHER-ANSWER', releaseAt: null,
        needsStart: false, requiresId: null, giftId: null, publicId: null, opensGiftId: null, texts: [],
      })
    clue('typed')
    const stepId = repo.game.listClues().at(-1)!.id
    const puzzle = (ordered: boolean) => {
      const tags = ['one', 'two', 'three'].map((name, i) => ({ publicId: repo.createClueTag(), name, label: '', message: '', from: '', correct: i === 0, used: false }))
      const id = repo.tags.savePuzzle(null, {
        opensAfter: null, opensAfterLost: false, name: `TAGS-${ordered}`, launchAt: '2026-12-14T09:00', tooEarly: null, ordered, tags,
      })
      return { id, tags: tags.map((t) => t.publicId) }
    }
    const single = puzzle(false)
    const order = puzzle(true)
    const typed = mystery({ type: 'step', id: stepId })
    const tagged = mystery({ type: 'tag', id: single.id })
    const ordered = mystery({ type: 'tag', id: order.id })

    at('11:00')
    repo.game.addAttempt(stepId, sam, 'WRONG-ANSWER')
    repo.game.addAttempt(stepId, sam, 'also wrong')
    repo.game.addAttempt(stepId, kit, 'wrong too')
    repo.game.addAttempt(stepId, sam, 'other answer')
    // A wrong tag opened again, as by a reload, is the same try.
    repo.tags.recordOpen(single.tags[1], sam, 'wrong')
    repo.tags.recordOpen(single.tags[1], sam, 'wrong')
    repo.tags.recordOpen(single.tags[2], sam, 'wrong')
    repo.tags.addOrderTry(order.id, sam, [...order.tags].reverse().join(' '))
    repo.tags.addOrderTry(order.id, sam, order.tags.join(' '))
    for (const [id, how] of [[typed, 'step'], [tagged, 'tag'], [ordered, 'tag']] as const) solved(id, sam, '11:00', how)
    // After the solve, nothing counts.
    at('11:05')
    repo.game.addAttempt(stepId, sam, 'late')
    repo.tags.addOrderTry(order.id, sam, [...order.tags].reverse().join(' '))

    expect(board().games!.firstSolves.map((s) => [s.number, s.wrong])).toEqual([[3, 1], [2, 2], [1, 2]])
  })

  it('tells nothing forbidden, and nothing of this outside the games', () => {
    const id = word()
    solveWord(id, sam, '11:00', 1)
    hint('words', '2026-12-15', sam)
    const gridId = grid()
    solveGrid(gridId, sam, '11:00', { wrong: 1 })
    solved(mystery({ type: 'scan' }), sam, '11:00', 'scan')
    const text = JSON.stringify(board()).toLowerCase()
    for (const secret of ['zebra', 'okapi', 'aword1', 'name-a', 'hint-one', 'secret']) expect(text).not.toContain(secret)
    for (const phase of ['prelaunch', 'opening'] as const) {
      setPhase(phase)
      expect(board().games).toBeNull()
      expect(JSON.stringify(board())).not.toMatch(/firstSolves|best/)
    }
    setPhase('live')
  })
})
