import { describe, expect, it } from 'vitest'
import { nextTurns, type TurnGift, type TurnRound } from './xmasTurns'

// Presents are named by whose they are and a number: a1 is Ann's first, `lola1` a dog's.
type Links = { after?: Record<string, string>; sets?: string[][]; opened?: string[]; waiting?: string[] }

function family(names: string[], { after = {}, sets = [], opened = [], waiting = [] }: Links = {}, order = ['a', 'b', 'c', 'd', 'e', 'f', 'beckett', 'lola']) {
  const id = (name: string) => names.indexOf(name) + 1
  const gifts = names.map((name): TurnGift => {
    const earlier: number[] = []
    for (let at = after[name]; at && !earlier.includes(id(at)); at = after[at]) earlier.push(id(at))
    return {
      id: id(name),
      who: name.replace(/\d+$/, '').replace('none', ''),
      state: opened.includes(name) ? 'opened' : waiting.includes(name) ? 'waiting' : 'left',
      earlier,
      openWith: (sets.find((s) => s.includes(name)) ?? []).filter((n) => n !== name).map(id),
      paper: null,
      boxId: name,
    }
  })
  let saved: TurnRound | null = null
  const read = () => {
    const { round, turns } = nextTurns(gifts, order, saved)
    // As it is kept: through JSON.
    saved = JSON.parse(JSON.stringify(round))
    return turns.map((t) => ({ ...t, units: t.units.map((u) => u.map((i) => names[i - 1])) }))
  }
  const mark = (state: TurnGift['state']) => (...which: string[]) => which.forEach((n) => (gifts[id(n) - 1].state = state))
  return {
    read,
    now: () => read()[0],
    open: mark('opened'),
    unopen: mark('left'),
    counts: () => Object.fromEntries((read(), saved)!.people.map((p) => [p.who, p.count])),
    reorder: (next: string[]) => void (order = next),
    /** Opens every turn it offers: each as "who: presents". */
    playAll() {
      const played: string[] = []
      for (let turn = read()[0]; turn; turn = read()[0]) {
        expect(turn.units.length).toBeGreaterThan(0)
        expect(played.length).toBeLessThan(names.length)
        mark('opened')(...turn.units.flat())
        played.push(`${turn.who}: ${turn.units.map((u) => u.join('+')).join(' ')}`)
      }
      expect(gifts.filter((g) => g.state === 'left')).toEqual([])
      return played
    },
  }
}
const some = (who: string, count: number) => Array.from({ length: count }, (_, i) => `${who}${i + 1}`)

describe('whose turn is next', () => {
  it('goes round in order, one each, when all have as many', () => {
    expect(family([...some('a', 3), ...some('b', 3), ...some('c', 3)]).playAll()).toEqual([
      'a: a1', 'b: b1', 'c: c1', 'a: a2', 'b: b2', 'c: c2', 'a: a3', 'b: b3', 'c: c3',
    ])
  })

  it('evens out 2, 3 and 4 in two rounds', () => {
    expect(family([...some('a', 2), ...some('b', 3), ...some('c', 4)]).playAll()).toEqual([
      'a: a1', 'b: b1 b2', 'c: c1 c2', 'a: a2', 'b: b3', 'c: c3 c4',
    ])
  })

  it('takes five rounds for 4 and 10, the first done after four', () => {
    const played = family([...some('a', 4), ...some('b', 10)]).playAll()
    expect(played.filter((t) => t[0] === 'a')).toHaveLength(4)
    expect(played.filter((t) => t[0] === 'b')).toHaveLength(5)
    expect(played.filter((t) => t[0] === 'b').every((t) => t.split(' ').length === 3)).toBe(true)
  })

  it('leaves someone who never had any out of the evening out', () => {
    expect(family([...some('a', 3), ...some('b', 3)], {}, ['nobody', 'a', 'b']).counts()).toEqual({ a: 1, b: 1 })
  })

  it('never gives more than two but in a set', () => {
    for (let n = 1; n < 12; n++) {
      const f = family([...some('a', n), ...some('b', 5), ...some('c', 2)])
      for (const turn of f.playAll()) expect(turn.split(' ').length).toBeLessThanOrEqual(3)
    }
  })

  it('shows what each person opens on their next turn', () => {
    const turns = family([...some('a', 2), ...some('b', 3), ...some('c', 4)]).read().slice(0, 3)
    expect(turns.map((t) => [t.who, t.units.flat()])).toEqual([['a', ['a1']], ['b', ['b1', 'b2']], ['c', ['c1', 'c2']]])
  })

  it('tells of five presents after the turn now, into the next rounds, while there are as many', () => {
    const ahead = (f: ReturnType<typeof family>) => f.read().slice(1).flatMap((t) => t.units).length
    expect(ahead(family([...some('a', 6), ...some('b', 1)]))).toBeGreaterThanOrEqual(5)
    expect(ahead(family(some('a', 4)))).toBe(3)
    expect(ahead(family(['a', 'b', 'c', 'd', 'e', 'f'].flatMap((p) => some(p, 3))))).toBe(5)
  })

  describe('a fixed round', () => {
    it('passes over someone who opened theirs early', () => {
      const f = family([...some('a', 2), ...some('b', 2), ...some('c', 2)])
      f.read()
      f.open('b1')
      expect(f.now().who).toBe('a')
      f.open('a1')
      expect(f.now().who).toBe('c')
    })

    it('offers one more to someone with two who opened one early', () => {
      const f = family([...some('a', 2), ...some('b', 4), ...some('c', 2)])
      expect(f.read()[1]).toMatchObject({ who: 'b', more: false, units: [['b1'], ['b2']] })
      f.open('b1')
      expect(f.read()[1]).toMatchObject({ who: 'b', more: true, units: [['b2']] })
      f.open('a1')
      expect(f.now()).toMatchObject({ who: 'b', more: true, units: [['b2']] })
      f.open('b2')
      expect(f.now().who).toBe('c')
    })

    it('stays with someone until both of two are opened', () => {
      const f = family([...some('a', 4), ...some('b', 2)])
      expect(f.now()).toMatchObject({ who: 'a', more: false, units: [['a1'], ['a2']] })
      f.open('a2')
      expect(f.now()).toMatchObject({ who: 'a', more: true, units: [['a1']] })
    })

    it('is done with someone who opens more than their number, and plans the next from what is left', () => {
      const f = family([...some('a', 4), ...some('b', 4), ...some('c', 4)], {}, ['a', 'b', 'c'])
      expect(f.counts()).toEqual({ a: 1, b: 1, c: 1 })
      f.open('a1', 'a2', 'a3')
      expect(f.now().who).toBe('b')
      expect(f.counts()).toEqual({ a: 1, b: 1, c: 1 })
      f.open('b1')
      f.read()
      f.open('c1')
      // Ann has 1, the others 3.
      expect(f.counts()).toEqual({ a: 1, b: 2, c: 2 })
      expect(f.now().who).toBe('a')
    })

    it('counts another of their own as the turn, and keeps what was suggested', () => {
      const f = family([...some('a', 3), ...some('b', 3)])
      expect(f.now().units).toEqual([['a1']])
      f.open('a3')
      const turns = f.read()
      expect(turns[0].who).toBe('b')
      expect(turns.find((t) => t.who === 'a')!.units).toEqual([['a1']])
    })

    it('gives a turn back when it is marked unopened', () => {
      const f = family([...some('a', 2), ...some('b', 2), ...some('c', 2)])
      f.read()
      f.open('a1')
      f.read()
      f.open('b1')
      expect(f.now().who).toBe('c')
      f.unopen('b1')
      expect(f.now()).toMatchObject({ who: 'b', units: [['b1']] })
      f.open('b1')
      expect(f.now().who).toBe('c')
    })

    it('does not give a turn to someone who takes back one opened early', () => {
      const f = family([...some('a', 2), ...some('b', 2), ...some('c', 2)])
      f.read()
      f.open('a1', 'c1')
      expect(f.now().who).toBe('b')
      f.unopen('c1')
      expect(f.now().who).toBe('b')
    })

    it('takes a new order from the next round, or at once when nothing has been opened', () => {
      const f = family([...some('a', 2), ...some('b', 2), ...some('c', 2)])
      expect(f.now().who).toBe('a')
      f.reorder(['c', 'b', 'a'])
      expect(f.now().who).toBe('c')
      f.open('c1')
      f.reorder(['a', 'c', 'b'])
      expect(f.now().who).toBe('b')
    })

    it('starts a new one when the plan is lost', () => {
      const f = family([...some('a', 2), ...some('b', 2)], { opened: ['a1'] })
      expect(f.now().who).toBe('a')
    })
  })

  describe('orders', () => {
    it('starts a chain at once and leaves the loose one for last', () => {
      const f = family([...some('a', 4), ...some('b', 4)], { after: { a3: 'a2', a4: 'a3' } })
      expect(f.playAll().filter((t) => t[0] === 'a')).toEqual(['a: a2', 'a: a3', 'a: a4', 'a: a1'])
    })

    it('takes two of one chain in one turn', () => {
      const f = family([...some('a', 4), ...some('b', 2)], { after: { a2: 'a1', a3: 'a2', a4: 'a3' } })
      expect(f.playAll()).toEqual(['a: a1 a2', 'b: b1', 'a: a3 a4', 'b: b2'])
    })

    it('finishes a chain through two people in the rounds left', () => {
      const f = family([...some('a', 3), ...some('b', 3)], { after: { b3: 'a3', a2: 'b3', b2: 'a2', a1: 'b2' } })
      expect(f.playAll()).toEqual(['a: a3', 'b: b3', 'a: a2', 'b: b2', 'a: a1', 'b: b1'])
    })

    it('starts the tighter of two chains first', () => {
      const f = family([...some('a', 5), ...some('b', 5)], { after: { a2: 'a1', a4: 'a3', a5: 'a4' } })
      expect(f.now().units).toEqual([['a3']])
    })

    it('opens first what another person is waiting for', () => {
      const f = family([...some('a', 2), ...some('b', 2)], { after: { b1: 'a2', b2: 'b1' } })
      expect(f.playAll()).toEqual(['a: a2', 'b: b1', 'a: a1', 'b: b2'])
    })

    it('runs over with a chain longer than the rounds left', () => {
      const f = family(['a1', 'b1', 'b2', 'b3', 'a2'], { after: { b1: 'a1', a2: 'b1', b2: 'a2', b3: 'b2' } }, ['b', 'a'])
      expect(f.playAll().map((t) => t.slice(3)).join(' ')).toBe('a1 b1 a2 b2 b3')
    })

    it('passes over someone with nothing that can be opened, and lists what is coming', () => {
      const f = family([...some('a', 1), ...some('b', 1)], { after: { a1: 'b1' } })
      expect(f.read().map((t) => t.units.flat())).toEqual([['b1'], ['a1']])
    })
  })

  describe('sets', () => {
    it('offers a set whole, counting for each of its people', () => {
      const people = ['a', 'b', 'c', 'd', 'e', 'f']
      const f = family(people.flatMap((p) => some(p, 2)), { sets: [people.flatMap((p) => some(p, 2))] })
      expect(f.now().units[0]).toHaveLength(12)
      expect(f.playAll()).toHaveLength(1)
    })

    it('keeps its people in their own places in the round', () => {
      const f = family([...some('a', 2), ...some('b', 2), ...some('c', 2)], { sets: [['a1', 'c1']] })
      expect(f.playAll()).toEqual(['a: a1+c1', 'b: b1', 'a: a2', 'b: b2', 'c: c2'])
    })

    it('does not offer one that waits for a present outside it', () => {
      const f = family([...some('a', 2), ...some('b', 2)], { sets: [['a1', 'b1']], after: { b1: 'a2' } })
      expect(f.now().units).toEqual([['a2']])
      expect(f.playAll()).toEqual(['a: a2', 'b: a1+b1', 'b: b2'])
    })

    it('opens a set in which one waits for another', () => {
      expect(family(['a1', 'b1'], { sets: [['a1', 'b1']], after: { b1: 'a1' } }).playAll()).toEqual(['a: a1+b1'])
    })
  })

  it('offers one anyway when the orders and sets contradict each other', () => {
    const f = family(['a1', 'b1', 'c1'], { sets: [['a1', 'b1']], after: { c1: 'a1', b1: 'c1' } })
    expect(f.now()).toMatchObject({ who: 'a', units: [['a1', 'b1']] })
    expect(f.playAll()).toHaveLength(2)
  })

  it('offers one that waits for a present not wrapped yet, after the others', () => {
    const f = family(['a1', 'b1', 'c1'], { after: { a1: 'c1' }, waiting: ['c1'] })
    expect(f.playAll()).toEqual(['b: b1', 'a: a1'])
  })

  it("gives dogs turns, and Everyone's and no one's last", () => {
    const f = family(['everyone1', 'none1', 'a1', 'lola1', 'b1'])
    expect(f.read().map((t) => t.who)).toEqual(['a', 'b', 'lola', 'everyone', ''])
    expect(f.playAll()).toEqual(['a: a1', 'b: b1', 'lola: lola1', 'everyone: everyone1', ': none1'])
  })

  it("opens Everyone's before the end when the rest wait for it", () => {
    expect(family(['everyone1', 'a1'], { after: { a1: 'everyone1' } }).playAll()).toEqual(['everyone: everyone1', 'a: a1'])
  })

  it('ends with the last present', () => {
    const f = family(['a1'])
    expect(f.now()).toMatchObject({ who: 'a', units: [['a1']] })
    f.open('a1')
    expect(f.read()).toEqual([])
    f.unopen('a1')
    expect(f.now().who).toBe('a')
  })

  it('always ends with none left, however tangled', () => {
    // A fixed sequence, so a failure can be run again.
    let seed = 7
    const upTo = (n: number) => (seed = (seed * 1103515245 + 12345) % 2147483648) % n
    for (let run = 0; run < 150; run++) {
      const names = ['a', 'b', 'c', 'lola', 'everyone', 'none'].flatMap((who) => some(who, upTo(7)))
      const after: Record<string, string> = {}
      const loose = [...names]
      const sets: string[][] = []
      for (const name of names) if (upTo(3) === 0) after[name] = names[upTo(names.length)]
      for (let i = 0; i < 3 && loose.length > 4; i++) sets.push(loose.splice(upTo(loose.length - 3), 2 + upTo(3)))
      family(names, { after, sets }).playAll()
    }
  })

  it('is quick enough to be asked every second', () => {
    const people = ['a', 'b', 'c', 'd', 'e', 'f', 'lola', 'beckett']
    const names = people.flatMap((p) => some(p, 15))
    const f = family(names, { after: { a2: 'a1', a3: 'a2', b4: 'a3', c5: 'b4' }, sets: [['a9', 'b9', 'c9', 'd9']] })
    f.read()
    const start = performance.now()
    for (let i = 0; i < 10; i++) f.read()
    expect((performance.now() - start) / 10).toBeLessThan(100)
  })
})
