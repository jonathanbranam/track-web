import { describe, expect, it } from 'vitest'
import { askTv, holdBar, holdFor, type TvHold } from './xmasTvHold'

const A = 1
const B = 2
const T = Date.parse('2026-12-24T20:00:00Z')

// Each row is one press: at what second, by whom, whether it was let through,
// and who holds after it, since what second.
type Press = [second: number, who: number | null, allowed: boolean, holder: number | null, since?: number, how?: 'off' | 'new-step']

const TABLE: Record<string, Press[]> = {
  'A switching several times neither restarts nor ends it': [
    [0, A, true, A, 0],
    [5, A, true, A, 0],
    [10, A, true, A, 0, 'off'],
    [29, A, true, A, 0],
    [29, B, false, A, 0],
  ],
  'B is refused at 29 s and let in at 31 s': [
    [0, A, true, A, 0],
    [29, B, false, A, 0],
    [31, B, true, B, 31],
  ],
  'B is refused the machine too': [
    [0, A, true, A, 0],
    [15, B, false, A, 0, 'off'],
  ],
  'A at 31 s changes the page without a new hold': [
    [0, A, true, A, 0],
    [31, A, true, A, 0],
    [59, A, true, A, 0],
  ],
  'B takes it from A, and A takes it back once B has had theirs': [
    [0, A, true, A, 0],
    [35, B, true, B, 35],
    [36, A, false, B, 35],
    [66, A, true, A, 66],
  ],
  'A again after 60 s': [
    [0, A, true, A, 0],
    [60, A, true, A, 60],
    [61, B, false, A, 60],
  ],
  'putting the machine up starts nothing': [
    [0, A, true, null, undefined, 'off'],
    [1, B, true, B, 1],
  ],
  'two presses at once: the first wins': [
    [0, A, true, A, 0],
    [0, B, false, A, 0],
  ],
  'a new step clears it': [
    [0, A, true, A, 0],
    [5, B, true, B, 5, 'new-step'],
  ],
  'the Remote is always let through, and starts and ends nothing': [
    [0, null, true, null],
    [1, A, true, A, 1],
    [2, null, true, A, 1],
    [2, null, true, A, 1, 'off'],
  ],
}

describe('the hold on the TV', () => {
  it.each(Object.entries(TABLE))('%s', (_, presses) => {
    let hold: TvHold | null = null
    let scene = 'one'
    for (const [second, userId, allowed, holder, since, how] of presses) {
      if (how === 'new-step') scene = 'two'
      const asked: ReturnType<typeof askTv> = askTv(hold, { userId, show: how !== 'off', now: T + second * 1000, scene })
      hold = asked.hold
      expect([second, asked.allowed, hold?.userId ?? null]).toEqual([second, allowed, holder])
      if (since !== undefined) expect(Date.parse(hold!.at)).toBe(T + since * 1000)
    }
  })

  const held: TvHold = { userId: A, at: new Date(T).toISOString(), scene: 'one' }
  const at = (second: number) => T + second * 1000

  it('tells each player what binds them', () => {
    expect(holdFor(held, A, at(12), 'one')).toEqual({ mine: true, userId: A, open: false, seconds: 18 })
    expect(holdFor(held, B, at(12), 'one')).toEqual({ mine: false, userId: A, open: false, seconds: 18 })
    expect(holdFor(held, A, at(42), 'one')).toEqual({ mine: true, userId: A, open: true, seconds: 18 })
    expect(holdFor(held, B, at(42), 'one')).toBeNull()
    expect(holdFor(held, A, at(60), 'one')).toBeNull()
    expect(holdFor(held, B, at(12), 'two')).toBeNull()
  })

  it('has a bar only for the first 30 s', () => {
    expect(holdBar(held, at(15), 'one')).toEqual({ at: held.at, ms: 15_000 })
    expect(holdBar(held, at(30), 'one')).toBeNull()
    expect(holdBar(null, at(0), 'one')).toBeNull()
  })
})
