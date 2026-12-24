import { describe, expect, it } from 'vitest'
import type { TvFinale, TvRestore } from './api'
import { cue, look, type Look } from './cue'

const restore = (ok = false, percent = 50): TvRestore => ({ percent, band: 2, elfName: 'ELF', elf: '', rudy: '', reacts: 'elf', last: null, systems: [{ id: 'a', name: 'DOOR', ok, gives: null }] })
const step = (data: unknown = {}, over: object = {}) =>
  ({ screen: 'game', kind: 'puzzle', title: 'T', solved: false, over: false, ending: false, data, restore: restore(), ...over }) as TvFinale
const picture: TvFinale = { screen: 'picture', picture: { gameId: 1, symbol: 's', width: 50, v: '1' } }

/** The sounds of one look after another. */
const sounds = (...looks: Look[]) => {
  let seen: Look | null = null
  return looks.map((next) => {
    const result = cue(seen, next)
    seen = result.seen
    return result.sound
  })
}

describe("the TV's sounds", () => {
  it('has none for the first screen or an unchanged poll', () => {
    expect(sounds(look(step()), look(step()))).toEqual([null, null])
  })

  it('chimes for another screen', () => {
    const begun: TvFinale = { screen: 'begun', restore: restore() }
    expect(sounds(look(begun), look(step()), look(picture), look(step()), look(step({}, { over: true })))).toEqual([null, 'chime', 'chime', 'chime', 'chime'])
  })

  it('buzzes for a new wrong answer only, not one seen before a picture', () => {
    const jeered = step({ jeer: { n: 1, line: 'no' } })
    expect(sounds(look(step()), look(jeered), look(jeered), look(picture), look(jeered))).toEqual([null, 'buzz', null, 'chime', 'chime'])
  })

  it('is happy for a solve, a repair and its story, and a module scanned right', () => {
    const solved = step({}, { solved: true, restore: restore(true) })
    expect(sounds(look(step()), look(solved, 'r'), look(solved, undefined, 'a'), look(solved))).toEqual([null, 'happy', 'happy', 'chime'])
    const scan = (right: number) => look(step({ right }, { kind: 'scan-order' }))
    expect(sounds(scan(0), scan(1))).toEqual([null, 'happy'])
  })

  it('buzzes for NO RESPONSE and leaves the presses to the machine', () => {
    const playing: TvFinale = { screen: 'test', phase: 'playing', run: '1', pressed: ['left'], systems: [] }
    const silent: TvFinale = { screen: 'test', phase: 'noresponse', systems: [] }
    expect(sounds(look(step()), look(playing), look(silent))).toEqual([null, null, 'buzz'])
  })

  it('blips when a player checks in', () => {
    const roll = (here: boolean) => look(step({ players: [{ name: 'a', here }] }, { kind: 'roll-call' }))
    expect(sounds(roll(false), roll(true))).toEqual([null, 'press'])
  })
})
