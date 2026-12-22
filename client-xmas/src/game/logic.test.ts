import { describe, expect, it } from 'vitest'
import { clueNotice, huntSummary, orderBanners } from './logic'

describe('clueNotice', () => {
  const step = (isNew: boolean) => ({ state: 'answer' as const, isNew })

  it('says nothing when nothing is new', () => {
    expect(clueNotice({ clues: [step(false)], received: [{ isNew: false }] })).toBeNull()
  })

  it('counts new clues from every source in one line', () => {
    const received = (['word', 'connections', 'snowflake', 'hunt', 'tag'] as const).map((source) => ({ source, isNew: true }))
    expect(clueNotice({ clues: [step(true)], received })).toBe('5 new clues. Tap to see.')
    expect(clueNotice({ clues: [], received: [{ isNew: true }, { isNew: false }] })).toBe('1 new clue. Tap to see.')
  })

  it('does not call a step that only appeared a clue', () => {
    expect(clueNotice({ clues: [step(true)], received: [] })).toBe('NEW: a puzzle step is waiting in the hunt. Tap to open.')
  })
})

describe('huntSummary', () => {
  const clue = { used: false }
  const step = { state: 'answer' as const }

  it('gives only the open clues when nothing waits or is solved', () => {
    expect(huntSummary({ clues: [], received: [], solved: [] })).toBe('0 open clues')
    expect(huntSummary({ clues: [{ state: 'unlocked' }], received: [clue, { used: true }], solved: [] })).toBe('1 open clue')
  })

  it('adds answers and solved puzzles, singular and plural', () => {
    expect(huntSummary({ clues: [step], received: [clue, clue, clue], solved: [1, 2] })).toBe('3 open clues, 1 needs an answer, 2 solved')
    expect(huntSummary({ clues: [step, step], received: [], solved: [] })).toBe('0 open clues, 2 need an answer')
  })
})

describe('orderBanners', () => {
  it('shows nothing before the first find, or once solved (the server lists neither)', () => {
    expect(orderBanners([], '/')).toEqual([])
  })

  it('says to keep finding them, with the count, linking to the order page', () => {
    expect(orderBanners([{ id: 7, found: 2, total: 5 }], '/')).toEqual([
      { to: '/order/7', title: 'Keep finding them', detail: 'You have found 2 of 5.' },
    ])
  })

  it('says to put them in order once all are found, one banner for each puzzle', () => {
    const banners = orderBanners([{ id: 7, found: 5, total: 5 }, { id: 9, found: 1, total: 3 }], '/day/2026-12-22')
    expect(banners.map((b) => [b.to, b.title])).toEqual([
      ['/order/7', 'Put them in order'],
      ['/order/9', 'Keep finding them'],
    ])
  })

  it('leaves out the pages that already lead there', () => {
    const orders = [{ id: 7, found: 5, total: 5 }]
    for (const path of ['/hunt', '/order/7', '/c/abc']) expect(orderBanners(orders, path)).toEqual([])
  })
})
