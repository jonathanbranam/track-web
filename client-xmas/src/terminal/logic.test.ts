import { describe, expect, it } from 'vitest'
import {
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
    expect(start).toEqual({ shown: 0, paused: false, until: 1000 + PANEL_MS })
    expect(turnEnded({ ...start, shown: 3 }, 4, 5000)).toEqual({ shown: 0, paused: false, until: 5000 + PANEL_MS })
  })

  it('goes next and previous by hand, wrapping, and stays 60 seconds', () => {
    expect(turnBy(start, -1, 4, 2000)).toEqual({ shown: 3, paused: false, until: 2000 + HAND_MS })
    expect(turnBy({ ...start, shown: 3 }, 1, 4, 2000).shown).toBe(0)
    expect(HAND_MS).toBe(60_000)
    // Then the 20 second turns go on.
    const after = turnEnded(turnBy(start, 1, 4, 2000), 4, 2000 + HAND_MS)
    expect(after).toEqual({ shown: 2, paused: false, until: 2000 + HAND_MS + PANEL_MS })
  })

  it('pauses for at most 5 minutes, and plays again at once', () => {
    const paused = togglePause(start, 2000)
    expect(paused).toEqual({ shown: 0, paused: true, until: 2000 + 5 * 60_000 })
    expect(togglePause(paused, 3000)).toEqual({ shown: 0, paused: false, until: 3000 + PANEL_MS })
    expect(turnEnded(paused, 4, paused.until)).toEqual({ shown: 1, paused: false, until: paused.until + PANEL_MS })
  })

  it('stays paused when changed by hand, with 5 minutes afresh', () => {
    expect(turnBy(togglePause(start, 2000), 1, 4, 9000)).toEqual({ shown: 1, paused: true, until: 9000 + PAUSE_MS })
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
