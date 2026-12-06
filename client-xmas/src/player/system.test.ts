import { afterEach, describe, expect, it, vi } from 'vitest'
import { errorLine, fillLine, flickerName, getSystem, recoveryAt, statusPanels, swapLetters } from './system'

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

describe('Last error', () => {
  const kinds = ['recipient', 'title', 'tear', 'reboot', 'rogue'] as const

  it('gives each kind of glitch its own number', () => {
    const numbers = kinds.map((k) => errorLine(1, k, () => 0).split(' ')[1])
    expect(new Set(numbers).size).toBe(kinds.length)
  })

  it('varies the recipient number within its family only', () => {
    expect(errorLine(1, 'recipient', () => 0)).toBe('ERR 0x1225 RECIPIENT LOOKUP FAILED')
    expect(errorLine(1, 'recipient', () => 0.99)).toBe('ERR 0x1229 RECIPIENT LOOKUP FAILED')
    expect(errorLine(1, 'tear', () => 0.99)).toBe(errorLine(1, 'tear', () => 0))
  })

  it('speaks as the rogue AI at stage 3', () => {
    expect(errorLine(3, 'rogue')).toBe('ERR 0xC01D I AM TALKING NOW')
  })
})

describe('recoveryAt', () => {
  const bar = (full: number) => '█'.repeat(full) + '░'.repeat(10 - full)

  it('starts at the stage number, climbs, falls and climbs again', () => {
    expect(recoveryAt(1, 0)).toBe(`${bar(6)} 61%`)
    expect(recoveryAt(2, 0)).toBe(`${bar(3)} 34%`)
    const percents = Array.from({ length: 9 }, (_, i) => parseInt(recoveryAt(1, i).split(' ')[1]))
    const steps = percents.slice(1).map((p, i) => Math.sign(p - percents[i]))
    expect(steps).toEqual([1, 1, 1, 1, -1, -1, 1, 1])
  })

  it('is erratic and unknown at stage 3, full and still at stage 4', () => {
    expect(recoveryAt(3, 1, () => 0.9)).toBe(`${bar(9)} ??%`)
    expect(recoveryAt(3, 2, () => 0.1)).toBe(`${bar(1)} ??%`)
    expect(recoveryAt(4, 7)).toBe(`${bar(10)} 100%`)
  })
})
