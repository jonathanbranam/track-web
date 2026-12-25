import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import type { TvScreen } from './api'
import TvFinale from './TvFinale'

// A game played and solved with the system at this percentage.
const solved = (percent: number): TvScreen => ({
  theme: {} as TvScreen['theme'],
  stage: 4,
  systemName: 'SYSTEM',
  finale: {
    screen: 'game', kind: 'message', title: 'Just for fun', solved: true, over: false, ending: false, data: { text: 'Hi' },
    restore: { percent, band: 3, elfName: 'ELF', elf: 'ELFLINE', rudy: 'RUDYLINE', reacts: 'elf', last: null },
  },
})
const shown = (percent: number) => renderToStaticMarkup(createElement(TvFinale, { screen: solved(percent), offline: false }))

describe('the reaction to a solved game', () => {
  it('shows while the system is being restored and not once it is', () => {
    expect(shown(75)).toContain('ELFLINE')
    expect(shown(100)).not.toContain('ELFLINE')
    expect(shown(100)).toContain('tv-restore-edge')
  })
})

describe('a game just for fun', () => {
  const html = (finale: object) => renderToStaticMarkup(createElement(TvFinale, { screen: { ...solved(75), finale: { screen: 'game', kind: 'how-well', title: 'Our family', solved: false, over: false, ...finale } as TvScreen['finale'] }, offline: false }))
  const scores = [{ name: 'Ann', points: 2 }]

  it('has its title and itself on the screen, and nothing of the finale', () => {
    for (const [finale, words] of [
      [{ data: null, ready: { questions: 9, players: [{ name: 'Ann', ready: true }] } }, '1 of 1 ready'],
      [{ data: { phase: 'final', scores }, solved: true }, 'Final scores'],
      [{ data: { scores }, over: true }, 'Game over'],
    ] as const) {
      const shown = html(finale)
      expect(shown).toContain('Our family')
      expect(shown).toContain(words)
      for (const gone of ['SYSTEM', 'tv-header', 'restore', 'systems']) expect(shown).not.toContain(gone)
    }
  })
})

describe("MEMORY's screen", () => {
  const scan = (right: number, over: { solved?: boolean; system?: string } = {}) => {
    const { solved = false, system = 'MEMORY' } = over
    const data = { text: '', total: 6, right, tries: 1, last: null, elf: 'ELF', system }
    const screen: TvScreen = { theme: {} as TvScreen['theme'], stage: 1, systemName: 'S', finale: { screen: 'game', kind: 'scan-order', title: 'Memory modules', solved, over: false, ending: false, data, restore: { percent: 50, band: 2, elfName: 'ELF', elf: '', rudy: '', reacts: 'elf', last: null } } }
    return renderToStaticMarkup(createElement(TvFinale, { screen, offline: false }))
  }
  const count = (html: string, name: string) => html.split(name).length - 1

  it('draws six modules, each going dark as it is scanned', () => {
    expect(count(scan(0), 'module-lit')).toBe(6)
    expect(count(scan(2), 'module-dark')).toBe(2)
    expect(count(scan(2), 'module-lit')).toBe(4)
    expect(count(scan(6, { solved: true }), 'module-dark')).toBe(0)
  })

  it('leaves any other scan game its lights', () => {
    const html = scan(1, { system: 'DOOR' })
    expect(html).not.toContain('memory-modules')
    expect(html).toContain('tv-lights')
  })
})
