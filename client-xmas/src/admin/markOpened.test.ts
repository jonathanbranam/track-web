import { describe, expect, it } from 'vitest'
import type { Gift } from './api'
import { markOpened, undoOpened } from './markOpened'

const AT = '2026-12-25T16:00:00.000Z'

/** A server of these presents; `fail` is the 1-based number of the write that gets no answer. */
function server(presents: (Partial<Gift> & { id: number; boxId: string })[], fail = 0) {
  const gifts = presents.map((p) => ({ recipient: 'Kim', paper: 'Red', retired: false, openWith: [], openAfter: null, openedAt: null, ...p }) as Gift)
  const calls: string[] = []
  const write = (call: string, ids: number[], openedAt: string | null) => {
    calls.push(call)
    if (calls.length === fail) throw new Error('Failed to fetch')
    for (const g of gifts) if (ids.includes(g.id)) g.openedAt = openedAt && (g.openedAt ?? openedAt)
    return { gift: gifts.find((g) => g.id === ids[0])! }
  }
  return {
    calls,
    opened: () => gifts.filter((g) => g.openedAt).map((g) => g.boxId),
    gifts: async () => ({ gifts: structuredClone(gifts) }),
    markOpened: async (id: number) => write(`mark ${id}`, [id], AT),
    clearOpened: async (id: number) => write(`clear ${id}`, [id], null),
    openPresent: async (boxId: string, wholeSet: boolean) => {
      const gift = gifts.find((g) => g.boxId === boxId)!
      write(`open ${boxId} ${wholeSet}`, [gift.id, ...gift.openWith.filter((id) => !gifts.find((g) => g.id === id)!.retired)], AT)
      return { present: {} as never, recorded: true }
    },
  }
}

const set = (first: Partial<Gift> = {}) => [
  { id: 1, boxId: 'AAAA', openWith: [2, 3], ...first },
  { id: 2, boxId: 'BBBB', openWith: [1, 3] },
  { id: 3, boxId: 'CCCC', openWith: [1, 2] },
  { id: 4, boxId: 'DDDD' },
]

describe('marking presents opened from the Opening screen', () => {
  it('marks a whole set in one request, and undoes it', async () => {
    const api = server(set())
    const { gifts, error } = await markOpened(['AAAA', 'BBBB', 'CCCC'], api)
    expect(error).toBeUndefined()
    expect(api.calls).toEqual(['open AAAA true'])
    expect(api.opened()).toEqual(['AAAA', 'BBBB', 'CCCC'])
    expect(await undoOpened(gifts, api)).toEqual({ left: [] })
    expect(api.opened()).toEqual([])
  })

  it('changes nothing on a repeat', async () => {
    const api = server(set())
    await markOpened(['DDDD'], api)
    expect(await markOpened(['DDDD'], api)).toMatchObject({ gifts: [], already: ['DDDD'] })
    expect(api.calls).toEqual(['mark 4'])
  })

  it('leaves the one of a set opened before it out of the mark and the undo', async () => {
    const api = server(set({ openedAt: AT }))
    const { gifts, already } = await markOpened(['AAAA', 'BBBB', 'CCCC'], api)
    expect(already).toEqual(['AAAA'])
    expect(gifts.map((g) => g.boxId)).toEqual(['BBBB', 'CCCC'])
    expect(api.opened()).toEqual(['AAAA', 'BBBB', 'CCCC'])
    await undoOpened(gifts, api)
    expect(api.opened()).toEqual(['AAAA'])
  })

  it('marks only the ones shown when the set has another', async () => {
    const api = server(set())
    await markOpened(['AAAA', 'BBBB'], api)
    expect(api.opened()).toEqual(['AAAA', 'BBBB'])
  })

  it('takes a box ID in any case and refuses an unknown, retired or opened one', async () => {
    const api = server([
      { id: 1, boxId: 'aaaa' },
      { id: 2, boxId: 'BBBB', openedAt: AT },
      { id: 3, boxId: 'CCCC', retired: true },
    ])
    expect(await markOpened(['zzzz'], api)).toMatchObject({ gifts: [], unknown: ['ZZZZ'] })
    expect(await markOpened(['cccc'], api)).toMatchObject({ gifts: [], unknown: ['CCCC'] })
    expect(await markOpened(['bbbb'], api)).toMatchObject({ gifts: [], already: ['BBBB'] })
    expect(api.calls).toEqual([])
    expect((await markOpened(['AaAa'], api)).gifts).toHaveLength(1)
  })

  it('marks one of a set or an order alone, and warns after', async () => {
    const api = server([
      { id: 1, boxId: 'AAAA', openAfter: 2, openWith: [3] },
      // Retired: what it waits for counts instead.
      { id: 2, boxId: 'BBBB', retired: true, openAfter: 4 },
      { id: 3, boxId: 'CCCC', openWith: [1], recipient: 'Sam' },
      { id: 4, boxId: 'DDDD', recipient: null },
    ])
    expect((await markOpened(['AAAA'], api)).warnings).toEqual([
      'AAAA was to wait for DDDD (No name).',
      'AAAA is to be opened together with CCCC (Sam).',
    ])
    expect(api.opened()).toEqual(['AAAA'])
  })

  it('says a failed mark or undo, and keeps what was not put back', async () => {
    const failed = server(set(), 1)
    expect(await markOpened(['AAAA', 'BBBB', 'CCCC'], failed)).toMatchObject({ gifts: [], error: 'Failed to fetch' })
    expect(failed.opened()).toEqual([])

    const api = server(set(), 3)
    const { gifts } = await markOpened(['AAAA', 'BBBB', 'CCCC'], api)
    const { left, error } = await undoOpened(gifts, api)
    expect(error).toBe('Failed to fetch')
    expect(left.map((g) => g.boxId)).toEqual(['BBBB', 'CCCC'])
    expect(await undoOpened(left, api)).toEqual({ left: [] })
    expect(api.opened()).toEqual([])
  })
})
