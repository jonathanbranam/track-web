import { describe, expect, it } from 'vitest'
import { answerBanners, clueNotice, huntSummary } from './logic'

describe('clueNotice', () => {
  it('says nothing when nothing is new', () => {
    expect(clueNotice({ received: [{ isNew: false }] })).toBeNull()
    expect(clueNotice({ received: [] })).toBeNull()
  })

  it('counts new clues from every source in one line', () => {
    const received = (['word', 'connections', 'snowflake', 'hunt', 'tag'] as const).map((source) => ({ source, isNew: true }))
    expect(clueNotice({ received })).toBe('5 new clues. Tap to see.')
    expect(clueNotice({ received: [{ isNew: true }, { isNew: false }] })).toBe('1 new clue. Tap to see.')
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

describe('answerBanners', () => {
  const step = { state: 'answer' as const, answerFrom: null }
  const one = { to: '/hunt', title: 'A question needs your answer', detail: 'Tap to answer.' }

  it('shows nothing with nothing waiting', () => {
    expect(answerBanners({ clues: [], orders: [] }, '/')).toEqual([])
  })

  it('shows a typed step open to answer, seen or not, until it is solved', () => {
    expect(answerBanners({ clues: [step], orders: [] }, '/')).toEqual([one])
    expect(answerBanners({ clues: [{ state: 'unlocked', answerFrom: null }], orders: [] }, '/')).toEqual([])
  })

  it('leaves out a step that takes no answer yet', () => {
    const early = { state: 'answer' as const, answerFrom: '2030-01-01T11:00:00.000Z' }
    expect(answerBanners({ clues: [early], orders: [] }, '/')).toEqual([])
    expect(answerBanners({ clues: [early, step], orders: [] }, '/')).toEqual([one])
  })

  it('counts several typed steps in one box', () => {
    expect(answerBanners({ clues: [step, step], orders: [] }, '/')).toEqual([{ ...one, title: '2 questions need your answers' }])
  })

  it('says to keep finding them, with the count, linking to the order page', () => {
    expect(answerBanners({ clues: [], orders: [{ id: 7, found: 2, total: 5 }] }, '/')).toEqual([
      { to: '/order/7', title: 'Keep finding them', detail: 'You have found 2 of 5.' },
    ])
  })

  it('says to put them in order once all are found, one box for each puzzle, after the typed steps', () => {
    const orders = [{ id: 7, found: 5, total: 5 }, { id: 9, found: 1, total: 3 }]
    const banners = answerBanners({ clues: [step], orders }, '/day/2030-01-01')
    expect(banners.map((b) => [b.to, b.title])).toEqual([
      ['/hunt', 'A question needs your answer'],
      ['/order/7', 'Put them in order'],
      ['/order/9', 'Keep finding them'],
    ])
  })

  it('leaves out the pages that already lead there', () => {
    const game = { clues: [step], orders: [{ id: 7, found: 5, total: 5 }] }
    for (const path of ['/hunt', '/c/abc']) expect(answerBanners(game, path)).toEqual([])
    expect(answerBanners(game, '/order/7')).toEqual([one])
  })
})
