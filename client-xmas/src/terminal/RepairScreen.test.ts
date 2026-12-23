import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import type { TvScreen } from '../finale/api'
import type { PuzzleData } from '../finale/PuzzleStep'
import TvFinale from '../finale/TvFinale'
import { DIGITS, LAMPS, lampFrame, scoreFrame } from './frames'
import { lampLit } from './Machine'
import { linePath, machineCards, rowCards } from './RepairScreen'

const puzzle = (symbol: string, system: string, rest: Partial<PuzzleData['puzzles'][number]> = {}) => ({
  symbol, system, solved: false, by: null, typed: true, clue: `clue for ${system}`, hints: [], gives: null, ...rest,
})
const data: PuzzleData = {
  text: '',
  puzzles: [
    puzzle('star', 'POWER', { solved: true, by: 'Sam', gives: "Power's back! More to read." }),
    puzzle('bell', 'LAMPS', { hints: ['first hint', 'second hint', 'third hint'] }),
    puzzle('candle', 'SOUND', { locked: true, clue: '' }),
  ],
  jeer: { n: 1, line: 'RUDY: Wrong!' },
}
const memory = { id: '3', name: 'MEMORY', ok: false, locked: true, gives: null }

const screen = (d: PuzzleData): TvScreen => ({
  theme: {} as TvScreen['theme'],
  stage: 2,
  systemName: 'GIFTNET',
  finale: {
    screen: 'game', kind: 'puzzle', title: 'Repair the GIFTNET', solved: false, over: false, ending: false, data: d,
    restore: { percent: 20, band: 0, elfName: 'ELF', elf: '', rudy: '', reacts: 'elf', last: null, systems: [memory] },
  },
})
const shown = (d: PuzzleData) => renderToStaticMarkup(createElement(TvFinale, { screen: screen(d), offline: false }))

describe('the repair screen', () => {
  it('has a box for each system, with its name and state and nothing else', () => {
    const html = shown(data)
    for (const text of ['tv-machine', 'data-system="MEMORY"', 'FAULT', 'NOT OPEN', 'RUDY: Wrong!', 'SYSTEM RESTORE 20%'])
      expect(html).toContain(text)
    for (const text of ['clue for', 'Hint:', 'Solved by', 'Power&#x27;s back!']) expect(html).not.toContain(text)
  })

  it('says to use a phone while a system is open and broken', () => {
    const guide = 'Use your phone to solve one of the open problems.'
    expect(shown(data)).toContain(guide)
    expect(shown({ ...data, puzzles: [data.puzzles[0]] })).not.toContain(guide)
  })

  it('leaves the plain cards to a step the machine cannot show', () => {
    const other = { ...data, puzzles: [...data.puzzles, puzzle('tree', 'TOASTER')] }
    expect(machineCards(other)).toBeNull()
    expect(shown(other)).toContain('tv-puzzles')
  })

  it('keeps no lamp lit until LAMPS is repaired, and flickers them only with a fault', () => {
    expect([lampLit(undefined), lampLit('locked'), lampLit('fault'), lampLit('ok')]).toEqual([false, false, false, true])
    const closed = { ...data, puzzles: [puzzle('bell', 'LAMPS', { locked: true, clue: '' })] }
    expect(shown(closed)).not.toContain('machine-lamp-on')
    expect(shown(closed)).not.toContain('data-flicker')
  })

  it('draws a line from the card to its part, at the height the card has', () => {
    expect(linePath('SOUND', 400)).toBe('M470 400L562 400L562 287L676 287')
    expect(linePath('MEMORY', 900)).toBe('M1450 900L1400 900L1400 1022L1216 1022')
  })
})

describe('the memory step', () => {
  const rows = [
    { id: '1:star', name: 'POWER', ok: true, gives: null },
    { id: '1:test-mode', name: 'SELF-TEST', ok: true, gives: null },
    { id: '3', name: 'MEMORY', ok: false, gives: null },
  ]
  const memoryScreen = screen(data)
  const restore = { percent: 80, band: 3 as const, elfName: 'ELF', elf: '', rudy: '', reacts: 'elf' as const, last: null, systems: rows }
  const html = renderToStaticMarkup(
    createElement(TvFinale, {
      screen: {
        ...memoryScreen,
        finale: {
          screen: 'game', kind: 'scan-order', title: 'Memory modules', solved: false, over: false, ending: false, restore,
          data: { text: '', system: 'MEMORY', total: 6, right: 3, tries: 2, last: { name: 'Sam', result: 'right' }, elf: 'ELF', line: 'Who are you?' },
        },
      },
      offline: false,
    })
  )

  it('shows the machine, the modules, the count and the line', () => {
    for (const text of ['tv-machine', 'data-system="MEMORY"', 'repair-bay', 'aria-label="3 of 6 right"', 'RUDY: Who are you?', 'Sam: right!', '3 of 6 - try 2']) {
      expect(html).toContain(text)
    }
    expect(html).not.toContain('Use your phone')
  })

  it('draws every system OK once all is repaired', () => {
    expect(rowCards(rows, true)).toEqual([
      { system: 'POWER', state: 'ok', symbol: 'star' },
      { system: 'SELF-TEST', state: 'ok' },
      { system: 'MEMORY', state: 'ok' },
    ])
    expect(rowCards([...rows, { id: '4', name: 'TOASTER', ok: true, gives: null }])).toBeNull()
  })
})

// The puzzles' real readings: the score as it reads now and as it should, and the
// lamps still lit.
const NOW = ['bcfg', 'abc', 'acdfg']
const RIGHT = ['abcdfg', 'abcdef', 'acdefg']
const STILL_LIT = ['125,150', '42,215', '42,299', '42,341', '376,215', '376,309', '320,238', '240,288', '215,330', '88,440', '215,428', '215,472']

describe('the broken machine', () => {
  const frames = Array.from({ length: 5_000 }, (_, i) => i)

  it('never spells a digit on the score display, and drops out and blacks out', () => {
    const seen = frames.map(scoreFrame)
    for (const digits of seen) {
      for (const [place, lit] of digits.entries()) {
        expect(DIGITS).not.toContain(lit)
        expect([NOW[place], RIGHT[place]]).not.toContain(lit)
      }
    }
    expect(seen.some((d) => d.every((lit) => !lit))).toBe(true)
    expect(new Set(seen.map(String)).size).toBeGreaterThan(2_500)
  })

  it('never shows the pattern of the lamps that are really dead', () => {
    for (const frame of frames) {
      const lit = lampFrame(frame)
      const keys = LAMPS.map(([x, y]) => `${x},${y}`)
      expect(keys.filter((k, i) => lit[i] && !STILL_LIT.includes(k)).length).toBeGreaterThanOrEqual(4)
      expect(keys.filter((k, i) => !lit[i] && STILL_LIT.includes(k)).length).toBeGreaterThanOrEqual(4)
    }
  })

  it('draws neither reading in its first frame, which is also the still one', () => {
    const html = shown(data)
    const flickered = [...html.matchAll(/data-flicker="true"[^>]*opacity="([01])"/g)].map((m) => Number(m[1]))
    expect(flickered).toHaveLength(LAMPS.length)
    expect(flickered.map(Boolean)).toEqual(lampFrame(0))
  })
})
