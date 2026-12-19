import { describe, it, expect } from 'vitest'
import { dropIndex, move } from './move'

describe('putting a list in order', () => {
  it('moves one item and leaves the list alone at the ends', () => {
    expect(move(['a', 'b', 'c'], 0, 2)).toEqual(['b', 'c', 'a'])
    expect(move(['a', 'b', 'c'], 2, 1)).toEqual(['a', 'c', 'b'])
    expect(move(['a', 'b'], 0, -1)).toEqual(['a', 'b'])
    expect(move(['a', 'b'], 1, 2)).toEqual(['a', 'b'])
  })

  it('lands a dragged row past the middles it has crossed', () => {
    const middles = [25, 85, 145]
    expect(dropIndex(middles, 0, 84)).toBe(0)
    expect(dropIndex(middles, 0, 86)).toBe(1)
    expect(dropIndex(middles, 0, 500)).toBe(2)
    expect(dropIndex(middles, 2, -10)).toBe(0)
    expect(dropIndex(middles, 1, 85)).toBe(1)
  })
})
