import { describe, expect, it } from 'vitest'
import { garble, keepOrder, shuffle, tileFontSize } from './logic'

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
