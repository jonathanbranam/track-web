import { describe, expect, it } from 'vitest'
import { huntNotice, huntSummary } from './logic'

describe('huntNotice', () => {
  it('says nothing when nothing is new', () => {
    expect(huntNotice([{ state: 'unlocked', isNew: false }])).toBeNull()
  })

  it('does not call a step that only appeared unlocked', () => {
    expect(huntNotice([{ state: 'answer', isNew: true }, { state: 'unlocked', isNew: false }])).toBe(
      'NEW: a puzzle step is waiting in the hunt. Tap to open.'
    )
  })

  it('says unlocked when anything new is', () => {
    expect(huntNotice([{ state: 'answer', isNew: true }, { state: 'unlocked', isNew: true }])).toBe(
      'NEW: something was unlocked in the hunt. Tap to open.'
    )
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
