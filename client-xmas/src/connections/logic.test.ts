import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AWAY_MS, IDLE_MS, IDLE_SPREAD_MS, SETTLE_MS, garble, idleShuffler, keepOrder, rudyShuffles, shuffle, tapGuard, tileFontSize } from './logic'

describe('connections helpers', () => {
  it('shuffles without losing words', () => {
    expect(shuffle(['a', 'b', 'c'], () => 0).sort()).toEqual(['a', 'b', 'c'])
  })

  it('keeps the order as words leave and return', () => {
    expect(keepOrder(['c', 'a', 'b'], ['a', 'c', 'd'])).toEqual(['c', 'a', 'd'])
  })

  it('garbles without changing the length', () => {
    expect(garble('snow', () => 0)).toBe('####')
    expect(garble('snow', () => 0.9)).toBe('snow')
  })

  it('shrinks long words', () => {
    expect(tileFontSize('gingerbreadman')).toContain('2.43vw')
  })
})

describe('tap guard', () => {
  it('selects nothing for a press that starts before a shuffle and ends after it', () => {
    const guard = tapGuard()
    guard.move(2000, 10_000)
    expect(guard.allows(9_900, 20_000)).toBe(false)
  })

  it('ignores taps while tiles move and just after', () => {
    const guard = tapGuard()
    guard.move(1000, 10_000)
    const open = 11_000 + SETTLE_MS
    expect(guard.allows(10_500, 10_600)).toBe(false)
    expect(guard.allows(undefined, open - 1)).toBe(false)
    expect(guard.allows(open - 1, open + 50)).toBe(false)
    expect(guard.allows(open, open + 50)).toBe(true)
    expect(guard.allows(undefined, open)).toBe(true)
  })

  it('is not reopened early by a shorter move', () => {
    const guard = tapGuard()
    guard.move(2000, 10_000)
    guard.move(0, 10_100)
    expect(guard.allows(undefined, 11_000)).toBe(false)
  })
})

describe('idle shuffler', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  const start = (hidden = () => false) => {
    const act = vi.fn()
    const idle = idleShuffler(act, hidden, () => 0)
    idle.touch()
    return { act, idle }
  }

  it('waits for a quiet spell that every touch starts again', () => {
    const { act, idle } = start()
    vi.advanceTimersByTime(IDLE_MS - 1)
    idle.touch()
    vi.advanceTimersByTime(IDLE_MS - 1)
    expect(act).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1)
    expect(act).toHaveBeenCalledTimes(1)
  })

  it('stops once the player is long away, and starts again when they are back', () => {
    const { act, idle } = start()
    vi.advanceTimersByTime(AWAY_MS * 3)
    const times = Math.floor((AWAY_MS - 1) / IDLE_MS)
    expect(act).toHaveBeenCalledTimes(times)
    idle.touch()
    vi.advanceTimersByTime(IDLE_MS + IDLE_SPREAD_MS)
    expect(act).toHaveBeenCalledTimes(times + 1)
  })

  it('does nothing while the page is hidden, or once stopped', () => {
    let hidden = false
    const { act, idle } = start(() => hidden)
    hidden = true
    idle.touch()
    vi.advanceTimersByTime(AWAY_MS)
    hidden = false
    idle.touch()
    idle.stop()
    vi.advanceTimersByTime(AWAY_MS)
    expect(act).not.toHaveBeenCalled()
  })
})

describe('rudyShuffles', () => {
  const inPlay = { playable: true, solved: false, failed: false, easier: false }

  it('runs on a game in play, never in easier mode', () => {
    expect(rudyShuffles(inPlay)).toBe(true)
    expect(rudyShuffles({ ...inPlay, easier: true })).toBe(false)
  })

  it('stops with the game', () => {
    for (const over of [{ playable: false }, { solved: true }, { failed: true }]) {
      expect(rudyShuffles({ ...inPlay, ...over })).toBe(false)
    }
  })
})
