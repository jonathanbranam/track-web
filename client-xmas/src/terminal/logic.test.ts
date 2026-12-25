import { describe, expect, it } from 'vitest'
import {
  barMs,
  CLUE_SCALES,
  fitClues,
  HAND_MS,
  largestFit,
  messageAt,
  PANEL_MS,
  PAUSE_MS,
  puzzleName,
  startTurns,
  togglePause,
  turnBy,
  turnEnded,
  bestDetail,
  solveClock,
  solveWhen,
  wrongTries,
} from './logic'

describe('Terminal messages', () => {
  it('takes turns between Rudy and ELF, going round each list', () => {
    const said = [0, 1, 2, 3, 4].map((n) => messageAt(n, 'ELF', ['one', 'two'], false))
    expect(said.map((m) => m.from)).toEqual(['Rudy', 'ELF', 'Rudy', 'ELF', 'Rudy'])
    expect([said[0].text, said[2].text, said[4].text]).toEqual(['one', 'two', 'one'])
    expect(said[1].text).not.toBe(said[3].text)
  })

  it('is only ELF when Rudy has no lines', () => {
    expect([0, 1].map((n) => messageAt(n, 'ELF', [], false).from)).toEqual(['ELF', 'ELF'])
    expect(messageAt(7, 'ELF', [], true).text).toBeTruthy()
  })
})

describe('puzzle names', () => {
  it('numbers grids only when there are several', () => {
    expect(puzzleName({ kind: 'connections', part: null, solvers: [] })).toBe('Connections')
    expect(puzzleName({ kind: 'connections', part: 2, solvers: [] })).toBe('Connections 2')
    expect(puzzleName({ kind: 'word', part: null, solvers: [] })).toBe('Password')
  })
})

describe('screen turns', () => {
  const start = startTurns(1000)

  it('goes on every 20 seconds, wrapping', () => {
    expect(start).toEqual({ shown: 0, paused: false, until: 1000 + PANEL_MS, ms: PANEL_MS })
    expect(turnEnded({ ...start, shown: 3 }, 4, 5000)).toEqual({ shown: 0, paused: false, until: 5000 + PANEL_MS, ms: PANEL_MS })
  })

  it('goes next and previous by hand, wrapping, and stays 60 seconds', () => {
    expect(turnBy(start, -1, 4, 2000)).toEqual({ shown: 3, paused: false, until: 2000 + HAND_MS, ms: HAND_MS })
    expect(turnBy({ ...start, shown: 3 }, 1, 4, 2000).shown).toBe(0)
    expect(HAND_MS).toBe(60_000)
    // Then the 20 second turns go on.
    const after = turnEnded(turnBy(start, 1, 4, 2000), 4, 2000 + HAND_MS)
    expect(after).toEqual({ shown: 2, paused: false, until: 2000 + HAND_MS + PANEL_MS, ms: PANEL_MS })
  })

  it('pauses for at most 15 minutes, and plays again at once', () => {
    const paused = togglePause(start, 2000)
    expect(paused).toEqual({ shown: 0, paused: true, until: 2000 + 15 * 60_000, ms: PAUSE_MS })
    expect(togglePause(paused, 3000)).toEqual({ shown: 0, paused: false, until: 3000 + PANEL_MS, ms: PANEL_MS })
    expect(turnEnded(paused, 4, paused.until)).toEqual({ shown: 1, paused: false, until: paused.until + PANEL_MS, ms: PANEL_MS })
  })

  it('stays paused when changed by hand, with 15 minutes afresh', () => {
    expect(turnBy(togglePause(start, 2000), 1, 4, 9000)).toEqual({ shown: 1, paused: true, until: 9000 + PAUSE_MS, ms: PAUSE_MS })
  })
})

describe('the bar to the next screen', () => {
  const start = startTurns(1000)
  // What the bar takes to fill is what the screen has left when it comes up.
  const fills = (turns: typeof start, at: number) => expect(barMs(turns)).toBe(turns.until - at)

  it("takes as long as the turn: by itself, after a hand change and after Play", () => {
    fills(start, 1000)
    fills(turnEnded(start, 4, 21_000), 21_000)
    fills(turnBy(start, 1, 4, 2000), 2000)
    fills(turnBy(start, -1, 4, 2000), 2000)
    fills(togglePause(togglePause(start, 2000), 9000), 9000)
    expect(barMs(turnBy(start, 1, 4, 2000))).toBe(HAND_MS)
  })

  it('is not there while paused, also after a hand change', () => {
    expect(barMs(togglePause(start, 2000))).toBeNull()
    expect(barMs(turnBy(togglePause(start, 2000), 1, 4, 9000))).toBeNull()
  })
})

describe('fitting', () => {
  it('finds the largest size that fits', () => {
    expect(largestFit(1, 2, () => true)).toBe(2)
    expect(largestFit(1, 2, () => false)).toBe(1)
    expect(largestFit(1, 2, (v) => v <= 1.5)).toBeCloseTo(1.5, 2)
  })

  it('makes clues smaller before showing fewer, and cuts only a lone one', () => {
    expect(fitClues(3, () => true)).toEqual({ shown: 3, scale: 1, cut: false })
    expect(fitClues(3, (_, scale) => scale < 0.8)).toEqual({ shown: 3, scale: 0.75, cut: false })
    expect(fitClues(3, (shown) => shown < 3)).toEqual({ shown: 2, scale: 1, cut: false })
    expect(fitClues(3, () => false)).toEqual({ shown: 1, scale: 0.75, cut: true })
    expect(fitClues(0, () => false)).toEqual({ shown: 0, scale: 0.75, cut: false })
    expect(Math.min(...CLUE_SCALES)).toBeGreaterThanOrEqual(0.75)
  })
})

describe("today's best and first to solve", () => {
  const solver = { name: 'Sam', count: 1, hints: 0, retries: 0 }

  it('words the details, leaving out no hints and no retries', () => {
    expect(bestDetail('word', solver)).toBe('1 guess')
    expect(bestDetail('word', { ...solver, count: 9, hints: 2, retries: 1 })).toBe('9 guesses, 2 hints, 1 retry')
    expect(bestDetail('connections', { ...solver, count: 0 })).toBe('no mistakes')
    expect(bestDetail('connections', { ...solver, retries: 2 })).toBe('1 wrong, 2 retries')
    expect(bestDetail('snowflake', { ...solver, count: 84, hints: 1 })).toBe('84 points, 1 hint')
    expect([wrongTries(0), wrongTries(1), wrongTries(2)]).toEqual(['', '1 wrong try', '2 wrong tries'])
  })

  it('tells when in Eastern time, with the date after 6 days', () => {
    expect(solveClock('2026-12-19T12:12:00.000Z')).toBe('7:12 AM')
    expect(solveWhen('2026-12-19T12:12:00.000Z', '2026-12-25')).toBe('Sat 7:12 AM')
    expect(solveWhen('2026-12-19T12:12:00.000Z', '2026-12-26')).toBe('Sat, Dec 19, 7:12 AM')
    // Late evening is still that day in Eastern time.
    expect(solveWhen('2026-12-20T02:00:00.000Z', '2026-12-19')).toBe('Sat 9:00 PM')
  })
})
