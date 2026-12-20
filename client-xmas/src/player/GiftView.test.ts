import { createElement, type ComponentProps } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { GiftLinks, ScannedClue } from './GiftView'

const clue: ComponentProps<typeof ScannedClue>['clue'] = {
  source: 'hunt', id: 1, label: 'From gift 2', receivedAt: '2026-12-20T15:00:00.000Z', prompt: null, answer: null,
  text: 'CLUETEXT', openBox: null, link: '/found/7', used: false, isNew: false,
}
const render = (child: ReturnType<typeof createElement>) =>
  renderToStaticMarkup(createElement(MemoryRouter, null, child))

describe('a scanned gift with an open clue', () => {
  it('says it is listed, then shows the clue, then links to Clues and puzzles', () => {
    const html = render(createElement(ScannedClue, { clue }))
    const at = ['It is on your list.', 'CLUETEXT', 'href="/hunt"'].map((s) => html.indexOf(s))
    expect(at.every((i) => i >= 0)).toBe(true)
    expect(at).toEqual([...at].sort((a, b) => a - b))
    expect(html).toContain('border-yellow-300')
    expect(html).not.toContain('/found/7')
  })
})

describe('the links under a gift without a clue', () => {
  it('are only Home', () => {
    const html = render(createElement(GiftLinks, {}))
    expect(html).toContain('href="/"')
    expect(html).not.toContain('/hunt')
  })
})
