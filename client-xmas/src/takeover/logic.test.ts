import { describe, expect, it } from 'vitest'
import { ELF_CUT_OFF, frameAt, lineAt, markSceneSeen, rudyClaim, sceneAllowed, sceneSeen, stageTurned, takenOver } from './logic'

describe('takeover', () => {
  it('is on only at stage 3 with the games on', () => {
    expect(takenOver(true, 3)).toBe(true)
    expect(takenOver(false, 3)).toBe(false)
    expect([1, 2, 4].some((s) => takenOver(true, s))).toBe(false)
  })

  it('keeps the scene off scan pages', () => {
    for (const path of ['/g/abc', '/c/abc', '/found/2', '/present/ab', '/play']) expect(sceneAllowed(path)).toBe(false)
    for (const path of ['/', '/hunt', '/day/2026-12-21', '/connections/1']) expect(sceneAllowed(path)).toBe(true)
  })

  it('remembers who has seen the scene', () => {
    const items = new Map<string, string>()
    const store = { getItem: (k: string) => items.get(k) ?? null, setItem: (k: string, v: string) => void items.set(k, v) }
    markSceneSeen(2, store)
    expect(sceneSeen(2, store)).toBe(true)
    expect(sceneSeen(3, store)).toBe(false)
  })

  it('plays on the TV only when the stage turns', () => {
    expect(stageTurned(2, 3)).toBe(true)
    expect(stageTurned(undefined, 3)).toBe(false)
    expect(stageTurned(3, 3)).toBe(false)
    expect(stageTurned(4, 3)).toBe(false)
    expect(stageTurned(2, 4)).toBe(false)
  })

  it('has no line when none is set', () => {
    expect(lineAt([], 0.5)).toBeUndefined()
    expect(lineAt(['a', 'b'], 0.99)).toBe('b')
  })

  it('cuts ELF off, then Rudy types, within 10 seconds', () => {
    const claim = rudyClaim('GIFTNET')
    expect(frameAt(0, claim)).toEqual({ step: 'elf', elf: '', rudy: '' })
    expect(frameAt(3600, claim)).toMatchObject({ step: 'break', elf: ELF_CUT_OFF })
    expect(frameAt(7000, claim).step).toBe('rudy')
    expect(frameAt(10_000, claim)).toMatchObject({ step: 'done', rudy: claim })
  })
})
