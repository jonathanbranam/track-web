import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { PRESS_MS as SERVER_PRESS_MS } from '../../../src/utils/xmasTestMode'
import TestPlay, { PRESS_MS, playedState } from './TestPlay'

const systems = [
  { name: 'Power', ok: true },
  { name: 'LAMPS', ok: false, locked: true },
  { name: 'SELF-TEST', ok: true },
]
const draw = (test: Parameters<typeof TestPlay>[0]['test']) => renderToStaticMarkup(createElement(TestPlay, { test, name: 'GIFTNET' }))

describe("the service panel's entry on the TV", () => {
  it('keeps time with the server', () => expect(PRESS_MS).toBe(SERVER_PRESS_MS))

  it('names the press being played', () => {
    const html = draw({ screen: 'test', phase: 'playing', run: 't', pressed: ['coin', 'left'], systems })
    expect(html).toContain('test-press-coin')
    expect(html).toContain('>COIN</tspan>')
    expect(html).not.toContain('FLIPPER</tspan>')
  })

  it('says only NO RESPONSE to a wrong one', () => {
    const html = draw({ screen: 'test', phase: 'noresponse', systems })
    expect(html).toContain('NO RESPONSE')
    expect(html).not.toContain('test-press-')
  })

  it('draws the systems as they stand, never with the self-test passed, and all of them for a right one', () => {
    expect(playedState(systems)).toEqual({ POWER: 'ok', LAMPS: 'locked', 'SELF-TEST': 'fault' })
    expect(draw({ screen: 'test', phase: 'running', lit: true })).toContain('SELF-TEST')
  })
})
