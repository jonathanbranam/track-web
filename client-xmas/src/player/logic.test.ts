import { describe, it, expect } from 'vitest'
import { numberGifts, scanOutcome } from './logic'

describe('numberGifts', () => {
  it('numbers by first scan, keeps the given order and drops the public ID', () => {
    const gifts = [
      // Found first, scanned again last.
      { publicId: 'aaaa', firstScannedAt: '2026-12-01T10:00:00.000Z', lastScannedAt: '2026-12-03T10:00:00.000Z' },
      { publicId: 'bbbb', firstScannedAt: '2026-12-02T10:00:00.000Z', lastScannedAt: '2026-12-02T10:00:00.000Z' },
    ]
    expect(numberGifts(gifts)).toEqual([
      { number: 1, firstScannedAt: gifts[0].firstScannedAt, lastScannedAt: gifts[0].lastScannedAt },
      { number: 2, firstScannedAt: gifts[1].firstScannedAt, lastScannedAt: gifts[1].lastScannedAt },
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
