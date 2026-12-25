import { describe, expect, it } from 'vitest'
import { howMany, whoseTurn } from './turns'

const p = (name: string | null) => ({ name, boxId: 'ABCD', paper: null, size: null, waitsFor: null })

describe('the words of a turn', () => {
  it('says how many to open', () => {
    expect(howMany({ more: false, items: [[p('Ann')]] })).toBe('')
    expect(howMany({ more: true, items: [[p('Ann')]] })).toBe('1 more')
    expect(howMany({ more: false, items: [[p('Ann')], [p('Ann')]] })).toBe('Open 2 this round')
    expect(howMany({ more: false, items: [[p('Ann'), p('Bob')]] })).toBe('Open together')
  })
  it('names whose turn', () => {
    expect([whoseTurn('Ann'), whoseTurn(null)]).toEqual(["Ann's turn", 'A present with no name'])
  })
})
