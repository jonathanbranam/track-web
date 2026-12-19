import { describe, it, expect, beforeEach } from 'vitest'
import { forgetGiftPath, pendingGiftPath, rememberGiftPath } from './returnPath'

const data = new Map<string, string>()
const store = {
  getItem: (k: string) => data.get(k) ?? null,
  setItem: (k: string, v: string) => void data.set(k, v),
  removeItem: (k: string) => void data.delete(k),
}

describe('returnPath', () => {
  beforeEach(() => data.clear())

  it('keeps a gift path until forgotten', () => {
    rememberGiftPath('/c/abcd', store)
    expect(pendingGiftPath(store)).toBe('/c/abcd')
    rememberGiftPath('/g/abcd', store)
    expect(pendingGiftPath(store)).toBe('/g/abcd')
    forgetGiftPath(store)
    expect(pendingGiftPath(store)).toBeNull()
  })

  it('keeps the Enter Clue ID page too', () => {
    rememberGiftPath('/clue', store)
    expect(pendingGiftPath(store)).toBe('/clue')
  })

  it('ignores paths that are not a gift', () => {
    for (const path of ['/', '/login', '/g/', '/g/a/b', '//evil.example']) {
      rememberGiftPath(path, store)
    }
    expect(pendingGiftPath(store)).toBeNull()
  })
})
