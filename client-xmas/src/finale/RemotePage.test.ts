import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { EndButtons } from './RemotePage'
import type { RemoteGame } from './remoteApi'

const buttons = (kind: RemoteGame['kind'], last: boolean) =>
  [...renderToStaticMarkup(
    createElement(EndButtons, { game: { kind, step: 0 } as RemoteGame, last, disabled: false, finish: () => {}, end: () => {} })
  ).matchAll(/<button[^>]*>([^<]*)<\/button>/g)].map((m) => m[1])

describe('the buttons that end the game on the TV', () => {
  it('are Next, with a small End early, for a message', () => {
    expect(buttons('message', false)).toEqual(['Next', 'End early'])
  })
  it('are just Done for a message that is last', () => {
    expect(buttons('message', true)).toEqual(['Done'])
  })
  it('stay three for a puzzle, last or not', () => {
    for (const last of [false, true]) expect(buttons('puzzle', last)).toEqual(['Finish (solved)', 'End early', 'End and go to the next'])
  })
})
