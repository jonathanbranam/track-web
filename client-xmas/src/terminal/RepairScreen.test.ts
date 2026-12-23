import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import type { TvScreen } from '../finale/api'
import type { PuzzleData } from '../finale/PuzzleStep'
import TvFinale from '../finale/TvFinale'
import { LAMPS, lampLit } from './Machine'
import { linePath, machineCards } from './RepairScreen'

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
  it('has a card for each system, with what the site says of it', () => {
    const html = shown(data)
    for (const text of ['tv-machine', 'data-system="MEMORY"', 'FAULT', 'NOT OPEN', 'clue for LAMPS', 'Hint: third hint', 'Solved by Sam', 'Power&#x27;s back!', 'RUDY: Wrong!', 'SYSTEM RESTORE 20%'])
      expect(html).toContain(text)
    expect(html).not.toContain('More to read')
  })

  it('leaves the plain cards to a step the machine cannot show', () => {
    const other = { ...data, puzzles: [...data.puzzles, puzzle('tree', 'TOASTER')] }
    expect(machineCards(other)).toBeNull()
    expect(shown(other)).toContain('tv-puzzles')
  })

  it('keeps every lamp dark until LAMPS is open, then lights twelve', () => {
    const lit = (state: 'fault' | 'ok' | 'locked' | undefined) => LAMPS.filter(([x, y]) => lampLit(x, y, state)).length
    expect([lit(undefined), lit('locked'), lit('fault'), lit('ok')]).toEqual([0, 0, 12, LAMPS.length])
    const closed = { ...data, puzzles: [puzzle('bell', 'LAMPS', { locked: true, clue: '' })] }
    expect(shown(closed)).not.toContain('machine-lamp-on')
  })

  it('draws a line from the card to its part, at the height the card has', () => {
    expect(linePath('SOUND', 400)).toBe('M470 400L562 400L562 287L676 287')
    expect(linePath('MEMORY', 900)).toBe('M1450 900L1400 900L1400 1022L1216 1022')
  })
})
