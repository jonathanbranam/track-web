import { describe, it, expect } from 'vitest'
import { loadViewAs, saveViewAs, scansUrl } from './viewAs'

const store = () => {
  const items = new Map<string, string>()
  return {
    getItem: (k: string) => items.get(k) ?? null,
    setItem: (k: string, v: string) => void items.set(k, v),
    removeItem: (k: string) => void items.delete(k),
  }
}

describe('viewAs', () => {
  it('is kept until cleared', () => {
    const s = store()
    expect(loadViewAs(s)).toBeNull()
    saveViewAs({ userId: 3, name: 'Sam' }, s)
    expect(loadViewAs(s)).toEqual({ userId: 3, name: 'Sam' })
    saveViewAs(null, s)
    expect(loadViewAs(s)).toBeNull()
  })

  it('ignores a damaged value', () => {
    const s = store()
    for (const bad of ['nope', '{}', '{"userId":"3","name":"Sam"}']) {
      s.setItem('xmas.viewAs', bad)
      expect(loadViewAs(s)).toBeNull()
    }
  })

  it('adds the player to the scans URL only while viewing as', () => {
    expect(scansUrl()).toBe('/api/xmas/scans')
    expect(scansUrl(3)).toBe('/api/xmas/scans?viewAs=3')
  })
})
