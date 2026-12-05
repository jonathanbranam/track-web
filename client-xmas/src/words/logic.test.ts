import { describe, expect, it } from 'vitest'
import { letterMarks, puzzleDay, taunt } from './logic'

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
    expect(taunt(2, true, true)).toContain('How did you get in')
    expect(taunt(6, false, true)).toContain('LOCKED')
  })
})
