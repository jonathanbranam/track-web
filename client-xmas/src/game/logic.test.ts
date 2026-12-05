import { describe, expect, it } from 'vitest'
import { huntNotice } from './logic'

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
