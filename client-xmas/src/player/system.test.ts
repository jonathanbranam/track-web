import { afterEach, describe, expect, it, vi } from 'vitest'
import { fillLine, flickerName, getSystem, statusPanels, swapLetters } from './system'

// A repeatable random source.
const draws = (...values: number[]) => {
  let i = 0
  return () => values[i++ % values.length]
}

afterEach(() => vi.unstubAllGlobals())

describe('getSystem', () => {
  it('asks without any tag, gift or viewed player', async () => {
    const fetch = vi.fn(async () => new Response('{"stage":1}'))
    vi.stubGlobal('fetch', fetch)
    await getSystem()
    expect(fetch).toHaveBeenCalledWith('/api/xmas/system', { credentials: 'include' })
  })
})

describe('flickerName', () => {
  it('can show every name it is given, and takes nothing about a gift', () => {
    const names = ['Ann', 'Bo', 'Cy']
    const shown = [0, 0.34, 0.67].map((pick) => flickerName(names, draws(0.9, pick)))
    expect(shown).toEqual(names)
  })

  it('shows noise some of the time, and always with no names', () => {
    expect(flickerName(['Ann'], draws(0.1))).not.toBe('Ann')
    expect(flickerName([], draws(0.9))).toHaveLength(7)
  })
})

describe('text effects', () => {
  it('swaps one pair of neighbours', () => {
    expect(swapLetters('ABCD', () => 0.5)).toBe('ACBD')
    expect(swapLetters('A')).toBe('A')
  })

  it('fills in the names', () => {
    expect(fillLine('{ai}! {system} is mine, {ai}.', { systemName: 'NET', goodAiName: 'ELF' })).toBe(
      'ELF! NET is mine, ELF.'
    )
  })

  it('is clean only at the last stage', () => {
    expect(statusPanels(4).some((p) => p.bad)).toBe(false)
    expect(statusPanels(1).every((p) => p.bad)).toBe(true)
  })
})
