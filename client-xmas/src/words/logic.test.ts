import { describe, expect, it } from 'vitest'
import { letterMarks, puzzleDay, tauntSet } from './logic'

describe('word guess helpers', () => {
  it('keeps each letter at its best mark', () => {
    expect(
      letterMarks([
        { guess: 'aab', marks: ['near', 'miss', 'miss'] },
        { guess: 'cab', marks: ['miss', 'hit', 'miss'] },
      ])
    ).toEqual({ a: 'hit', b: 'miss', c: 'miss' })
  })

  it('names the day without shifting it', () => {
    expect(puzzleDay('2026-12-10')).toBe('Thu, Dec 10')
  })

  it('taunts by how the game stands', () => {
    const taunts = { levels: [['0'], ['1'], ['2'], ['3'], ['4'], ['5']], solved: ['won'], locked: ['lost'] }
    expect([0, 1, 5].map((tries) => tauntSet(taunts, tries, false, false))).toEqual([['0'], ['1'], ['5']])
    expect(tauntSet(taunts, 2, true, true)).toEqual(['won'])
    expect(tauntSet(taunts, 6, false, true)).toEqual(['lost'])
  })
})
