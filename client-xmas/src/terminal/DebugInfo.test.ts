import { describe, expect, it } from 'vitest'
import { formatEastern, resolutionRows } from './DebugInfo'

describe('the debug popup', () => {
  it('gives the page, the screen, the ratio and the page times the ratio', () => {
    const sizes = { innerWidth: 1280, innerHeight: 720, screen: { width: 1366, height: 768 }, devicePixelRatio: 1.5 }
    expect(resolutionRows(sizes)).toEqual([
      ['Page', '1280 x 720'],
      ['Screen', '1366 x 768'],
      ['Pixel ratio', '1.5'],
      ['Page x ratio', '1920 x 1080'],
    ])
  })

  it('shows times in US Eastern, and a dash for none', () => {
    expect(formatEastern('2026-12-23T13:05:09Z')).toBe('Dec 23, 2026, 8:05:09 AM')
    expect(formatEastern(null)).toBe('-')
  })
})
