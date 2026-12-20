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
