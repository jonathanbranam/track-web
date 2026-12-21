import { describe, it, expect } from 'vitest'
import { codePath, numberGifts, scanOutcome } from './logic'

describe('numberGifts', () => {
  it('numbers by first scan, keeps the given order', () => {
    const gifts = [
      // Found first, scanned again last.
      { ref: 1, paper: 'Gold stars', firstScannedAt: '2026-12-01T10:00:00.000Z', lastScannedAt: '2026-12-03T10:00:00.000Z', opened: false },
      { ref: 3, paper: null, firstScannedAt: '2026-12-02T10:00:00.000Z', lastScannedAt: '2026-12-02T10:00:00.000Z', opened: true },
    ]
    expect(numberGifts(gifts)).toEqual([
      { number: 1, ...gifts[0] },
      { number: 2, ...gifts[1] },
    ])
    expect(numberGifts([...gifts].reverse()).map((g) => g.number)).toEqual([2, 1])
  })
})

describe('scanOutcome', () => {
  it('tells a saved scan from a tag with no gift', () => {
    expect(scanOutcome(201)).toBe('saved')
    expect(scanOutcome(200)).toBe('saved')
    expect(scanOutcome(404)).toBe('not-a-gift')
    expect(scanOutcome(422)).toBe('not-a-gift')
  })

  it('knows a retired tag', () => {
    expect(scanOutcome(410)).toBe('not-in-use')
  })

  it('throws on a failure, so the scan can be retried', () => {
    expect(() => scanOutcome(401)).toThrow()
    expect(() => scanOutcome(500)).toThrow()
  })
})

describe('codePath', () => {
  it('opens the page of what was found', () => {
    expect(codePath({ kind: 'gift', publicId: 'abcd' })).toBe('/g/abcd')
    expect(codePath({ kind: 'clue', publicId: 'wxyz' }, true)).toBe('/c/wxyz')
    expect(codePath(null)).toBeNull()
  })

  it('refuses a present (a box code too) where only a clue is taken', () => {
    expect(codePath({ kind: 'gift', publicId: 'abcd' }, true)).toBeNull()
  })
})
