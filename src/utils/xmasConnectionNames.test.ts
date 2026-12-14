import { describe, it, expect } from 'vitest'
import { gridNames, puzzleDay } from './xmasConnections'

describe('grid names', () => {
  it('writes the release day as client-xmas does', () => {
    expect(puzzleDay('2026-12-13')).toBe('Sun, Dec 13')
  })

  it('names a grid by its day, and numbers two grids on one day in id order', () => {
    const names = gridNames([
      { id: 5, releaseDate: '2026-12-14' },
      { id: 2, releaseDate: '2026-12-13' },
      { id: 3, releaseDate: '2026-12-14' },
    ])
    expect(names.get(2)).toEqual({ name: 'Sun, Dec 13', part: null })
    expect(names.get(3)).toEqual({ name: 'Mon, Dec 14 (1)', part: 1 })
    expect(names.get(5)).toEqual({ name: 'Mon, Dec 14 (2)', part: 2 })
  })

  it('numbers only the grids it is given, so hidden grids never change a number', () => {
    const shown = gridNames([{ id: 7, releaseDate: '2026-12-14' }])
    expect(shown.get(7)).toEqual({ name: 'Mon, Dec 14', part: null })
  })
})
