import { describe, expect, it } from 'vitest'
import type { ConnSummary } from './connections/api'
import type { SnowSummary } from './snowflake/api'
import { gameButton, gamesNotice, gridGames, snowGames, wordGames } from './unfinished'
import type { PuzzleSummary } from './words/api'

const TODAY = '2026-12-19'

const word = (date: string, over: Partial<PuzzleSummary> = {}): PuzzleSummary => ({
  date, length: 5, tries: 0, solved: false, over: false, playable: true, hasClue: false,
  newPuzzle: false, newClue: false, solvedBy: [], ...over,
})
const grid = (id: number, over: Partial<ConnSummary> = {}): ConnSummary => ({
  id, name: `Sat, Dec 19 (${id})`, guesses: 0, solved: false, failed: false, playable: true,
  hasClue: false, today: true, newPuzzle: false, newClue: false, solvedBy: [], ...over,
})
const flake = (date: string, over: Partial<SnowSummary> = {}): SnowSummary => ({
  date, found: 0, total: 3, score: 0, goal: null, started: false, solved: false,
  today: date === TODAY, newPuzzle: false, newClue: false, ...over,
})

describe('unfinished games', () => {
  it('counts not started and half done, not solved, locked or unreleased', () => {
    const games = wordGames(TODAY, [
      word('2026-12-18'),
      word('2026-12-17', { tries: 2 }),
      word('2026-12-16', { solved: true, over: true }),
      word('2026-12-15', { over: true, tries: 6 }),
      word('2026-12-20', { playable: false, hasClue: true }),
    ])
    expect(gameButton('/words', games)).toEqual({ alert: true, to: '/words', line: '2 unfinished', newToday: false })
  })

  it('leaves out a lost or solved grid and a solved Snowflake', () => {
    const grids = gridGames([grid(1, { failed: true }), grid(2, { solved: true }), grid(3, { guesses: 2 })])
    expect(gameButton('/connections', grids)).toMatchObject({ line: '1 unfinished: Sat, Dec 19 (3)', to: '/connections/3' })
    const flakes = snowGames([flake('2026-12-18', { started: true }), flake('2026-12-17', { solved: true })])
    expect(gameButton('/snowflake', flakes)).toMatchObject({ line: '1 unfinished: Fri, Dec 18', to: '/snowflake/2026-12-18' })
  })

  it('names the day and opens the game when only one is left', () => {
    expect(gameButton('/words', wordGames(TODAY, [word('2026-12-18')]))).toEqual({
      alert: true, to: '/words/2026-12-18', line: '1 unfinished: Fri, Dec 18', newToday: false,
    })
  })

  it('says all done, or nothing when none was released', () => {
    expect(gameButton('/words', wordGames(TODAY, [word('2026-12-18', { solved: true, over: true })]))).toEqual({
      alert: false, to: '/words', line: 'All done', newToday: false,
    })
    expect(gameButton('/words', [])).toMatchObject({ alert: false, line: null })
  })

  it('marks and announces only today\'s unopened games', () => {
    const words = wordGames(TODAY, [word(TODAY, { newPuzzle: true }), word('2026-12-18', { newPuzzle: true })])
    expect(gameButton('/words', words)).toMatchObject({ line: '2 unfinished', newToday: true })
    expect(gamesNotice(words)).toBe('1 new game to play. Tap to see.')
    const all = [
      ...words,
      ...gridGames([grid(1, { newPuzzle: true }), grid(2, { newPuzzle: true, today: false })]),
      ...snowGames([flake(TODAY, { newPuzzle: true }), flake('2026-12-18', { newPuzzle: true })]),
    ]
    expect(gamesNotice(all)).toBe('3 new games to play. Tap to see.')
    expect(gamesNotice(wordGames(TODAY, [word('2026-12-18', { newPuzzle: true }), word(TODAY)]))).toBeNull()
  })
})
