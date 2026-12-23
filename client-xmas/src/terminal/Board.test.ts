import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import Board, { StoryPuzzles } from './Board'

describe('Puzzles unlocked', () => {
  it('heads each column with the number alone, and "Puzzle" only for a screen reader', () => {
    const puzzles = { numbers: [1, 2, 3, 4, 5, 6], players: [{ name: 'Sam', solved: [1] }] }
    const html = renderToStaticMarkup(createElement(StoryPuzzles, { puzzles }))
    const headings = [...html.matchAll(/<th scope="col"[^>]*>(.*?)<\/th>/g)].map((m) => m[1])
    expect(headings).toEqual(puzzles.numbers.map((n) => `<span class="sr-only">Puzzle </span>${n}`))
  })
})

describe('the bar to the next screen', () => {
  it('is not there when nothing takes turns', () => {
    const board = { phase: 'prelaunch' as const, theme: 'crt' as const, stage: 1 as const, systemName: 'GIFTNET', today: '2026-12-01', daysLeft: 24, players: [], remaining: null, games: null }
    expect(renderToStaticMarkup(createElement(Board, { board, offline: false }))).not.toContain('tv-turn')
  })
})
