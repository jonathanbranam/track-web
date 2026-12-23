import { describe, expect, it } from 'vitest'
import type { SystemRow, TvRepair } from './api'
import { advance, firstShow, onScreen, without, type Show } from './show'

const rows = (...ok: string[]): SystemRow[] =>
  ['1:star', '1:bell', '1:candle'].map((id) => ({ id, name: id, ok: ok.includes(id), gives: null, ...(ok.includes(id) && { rudy: 'Hm.' }) }))
const repair = (symbol: string, at = 't1', cut?: boolean): TvRepair => ({ gameId: 1, symbol, width: 100, v: 'v', at, ...(cut && { cut }) })
const keys = (show: Show) => show.queue.map((i) => i.key)
/** The screen has watched from before anything was solved. */
const watching = () => advance(firstShow(), [], rows())

describe('what a solve puts on the TV', () => {
  it('plays the animation and then the story screen', () => {
    const show = advance(watching(), [repair('star')], rows('1:star'))
    expect(keys(show)).toEqual(['1:star@t1', 'story:1:star'])
    expect(onScreen(show, rows('1:star'))!.kind).toBe('repair')
    expect(onScreen(without(show, show.queue[0].key), rows('1:star'))!.kind).toBe('story')
    expect(advance(show, [repair('star')], rows('1:star'))).toBe(show)
  })

  it('plays two solves in a row in order, losing neither', () => {
    let show = advance(watching(), [repair('star')], rows('1:star'))
    show = advance(show, [repair('star'), repair('bell', 't2')], rows('1:star', '1:bell'))
    expect(keys(show)).toEqual(['1:star@t1', 'story:1:star', '1:bell@t2', 'story:1:bell'])
  })

  it('goes straight to the story screen for a puzzle without one', () => {
    const show = advance(watching(), [], rows('1:candle'))
    expect(keys(show)).toEqual(['story:1:candle'])
  })

  it('plays over a picture, the story screen waiting for the list', () => {
    const show = advance(watching(), [repair('star')], undefined)
    expect(onScreen(show, undefined)!.kind).toBe('repair')
    const back = advance(without(show, show.queue[0].key), [repair('star')], rows('1:star'))
    expect(keys(back)).toEqual(['story:1:star'])
  })

  it('brings the story screen also to a screen that has had only a picture', () => {
    const show = advance(firstShow(), [], undefined)
    expect(keys(advance(show, [repair('star')], rows('1:star')))).toEqual(['1:star@t1', 'story:1:star'])
    const under = advance(show, [repair('star')], undefined)
    expect(keys(advance(under, [repair('star')], rows('1:star')))).toEqual(['1:star@t1', 'story:1:star'])
  })

  it('does not replay after a reload', () => {
    const show = advance(firstShow([repair('star')]), [repair('star')], rows('1:star'))
    expect(show.queue).toEqual([])
  })

  it('plays again after a start-over', () => {
    let show = advance(firstShow([repair('star')]), [repair('star')], rows('1:star'))
    show = advance(show, [], rows())
    show = advance(show, [repair('star', 't2')], rows('1:star'))
    expect(keys(show)).toEqual(['1:star@t2', 'story:1:star'])
  })

  it('drops one cut short, and keeps its story screen', () => {
    const show = advance(watching(), [repair('star')], rows('1:star'))
    const cut = advance(show, [repair('star', 't1', true)], rows('1:star'))
    expect(keys(cut)).toEqual(['story:1:star'])
  })

  it('drops a story screen held behind a picture once something newer is solved', () => {
    let show = advance(watching(), [repair('star')], rows('1:star'))
    show = without(show, show.queue[0].key)
    show = advance(show, [repair('star')], undefined)
    expect(keys(show)).toEqual(['story:1:star'])
    expect(advance(show, [repair('star')], undefined)).toBe(show)
    show = advance(show, [repair('star'), repair('bell', 't2')], rows('1:star', '1:bell'))
    expect(keys(show)).toEqual(['1:bell@t2', 'story:1:bell'])
  })

  it('drops a story screen the server has no line for any more', () => {
    let show = advance(watching(), [], rows('1:candle'))
    show = advance(show, [], rows('1:candle').map(({ rudy: _, ...row }) => row))
    expect(show.queue).toEqual([])
  })
})
