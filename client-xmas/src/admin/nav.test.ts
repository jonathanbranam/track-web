import { describe, expect, it } from 'vitest'
import { findNav, NAV } from './nav'

describe('findNav', () => {
  it('finds each page by its own address', () => {
    for (const g of NAV) for (const p of g.pages) expect(findNav(p.to)).toEqual({ group: g, page: p })
  })
  it('keeps a sub-address in its page', () => {
    expect(findNav('/gifts/12')?.page.label).toBe('Gifts')
    expect(findNav('/puzzles/2026-12-01/try')?.group.label).toBe('Daily games')
    expect(findNav('/system/preview/2')?.page.label).toBe('Story')
    expect(findNav('/story-puzzles')?.page.label).toBe('Puzzles')
  })
  it('has nothing for an address outside the ribbon', () => {
    expect(findNav('/hunt')).toBeUndefined()
  })
})
