// Whose turn is next in present opening (openspec/specs/xmas-gifts, "Whose turn").
// Pure and greedy: a suggestion worked out one turn at a time, never a search for
// the best. It must always answer, whatever the orders and sets say.
import { XMAS_DOGS, XMAS_EVERYONE } from './xmasStatus'

export interface TurnGift {
  id: number
  /** Its recipient in lowercase; '' is none. */
  who: string
  /** `waiting` is neither opened nor counted as a present to open (not wrapped yet). */
  state: 'left' | 'opened' | 'waiting'
  /** The earlier presents of its open-after chain, nearest first, opened ones too. */
  earlier: number[]
  /** The others of its open-together set. */
  openWith: number[]
  paper: string | null
  boxId: string
}

/** A round of turns, fixed once something has been opened in it. */
export interface TurnRound {
  /** Who is in it, in order, and how many each opens. */
  people: { who: string; count: number }[]
  /** Whose turn it is. */
  turn: string
  /** The presents opened before it began, and those opened in it. */
  before: number[]
  opened: number[]
  /** What each person was last told to open on their next turn. */
  suggested: Record<string, number[]>
}

export interface Turn {
  who: string
  /** They have already opened some in this round. */
  more: boolean
  /** What to open, in order: each a present alone or a whole open-together set. */
  units: number[][]
}

/** How many presents (a set is one) are told of after the turn now, while there are as many. */
export const AHEAD = 5

/** Not anyone's: opened once nobody else has any that can be. */
const LAST = [XMAS_EVERYONE.toLowerCase(), '']
const DOGS = XMAS_DOGS.map((d) => d.toLowerCase())

/**
 * The turns to come, the one now first: until everyone with presents left has had
 * one, and at least AHEAD presents on, into the next rounds if need be. And the round to keep for next time (null once nothing is left). `order`
 * is the turn order, in lowercase; anyone it lacks comes after it.
 */
export function nextTurns(gifts: TurnGift[], order: string[], saved: TurnRound | null): { round: TurnRound | null; turns: Turn[] } {
  const byId = new Map(gifts.map((g) => [g.id, g]))
  // Grows as the turns to come are played through below.
  const opened = new Set(gifts.filter((g) => g.state === 'opened').map((g) => g.id))
  const ordered = new Set(gifts.flatMap((g) => (g.earlier.length ? [g.id, ...g.earlier] : [])))
  const places = [...new Set([...order, ...gifts.map((g) => g.who)])].filter((who) => !LAST.includes(who))
  const place = (who: string) => (LAST.includes(who) ? places.length + LAST.indexOf(who) : places.indexOf(who))

  const isLeft = (id: number) => byId.get(id)?.state === 'left' && !opened.has(id)
  const left = () => gifts.filter((g) => isLeft(g.id))
  const leftOf = (who: string) => left().filter((g) => g.who === who)
  const whoIn = (unit: number[]) => unit.map((id) => byId.get(id)!.who)

  /** A present with what is left of its set. */
  const unitOf = (id: number) => [id, ...byId.get(id)!.openWith.filter((other) => other !== id && isLeft(other))].sort((a, b) => a - b)
  const blocker = (id: number) => byId.get(id)!.earlier.find((e) => !opened.has(e))
  const isFree = (unit: number[]) => unit.every((id) => {
    const first = blocker(id)
    return first === undefined || unit.includes(first)
  })
  const unitsOf = (who: string) => [...new Map(leftOf(who).map((g) => unitOf(g.id)).map((u) => [u[0], u])).values()]
  const canOpen = (who: string) => unitsOf(who).some(isFree)

  const openedIn = (round: TurnRound) => [...opened].filter((id) => !round.before.includes(id))
  const toGo = (round: TurnRound, who: string) =>
    (round.people.find((p) => p.who === who)?.count ?? 0) - openedIn(round).filter((id) => byId.get(id)!.who === who).length

  /** A new round, from what is left now. */
  const plan = (): TurnRound => {
    const people = places.filter((who) => leftOf(who).length > 0)
    const counts = people.map((who) => leftOf(who).length)
    // Someone who has opened all theirs has none left, which ends the wait for them.
    const persons = places.filter((who) => !DOGS.includes(who) && gifts.some((g) => g.who === who && g.state !== 'waiting'))
    const fewest = persons.length ? Math.min(...persons.map((who) => leftOf(who).length)) : 0
    const rounds = Math.max(1, Math.ceil(Math.max(0, ...counts) / 2), fewest)
    const last = LAST.filter((who) => leftOf(who).length > 0)
    const lastNow = people.some(canOpen) ? [] : last.filter(canOpen)
    const chosen = lastNow.length || !people.length
      ? (lastNow.length ? lastNow : last).map((who) => ({ who, count: 1 }))
      : people.map((who, i) => ({ who, count: Math.ceil(counts[i] / rounds) }))
    return { people: chosen, turn: chosen[0].who, before: [...opened], opened: [], suggested: {} }
  }

  /** The round with its turn on whoever is to open now; null when it is over. */
  const settle = (round: TurnRound): TurnRound | null => {
    const at = Math.max(0, round.people.findIndex((p) => p.who === round.turn))
    const around = [...round.people.slice(at), ...round.people.slice(0, at)].map((p) => p.who).filter((who) => toGo(round, who) > 0)
    // Orders and sets that contradict each other leave nothing free: then anyone's will do.
    const stuck = !left().some((g) => isFree(unitOf(g.id)))
    const turn = around.find((who) => (stuck ? leftOf(who).length > 0 : canOpen(who)))
    return turn === undefined ? null : { ...round, turn, opened: openedIn(round) }
  }

  const current = (round: TurnRound | null): TurnRound | null => {
    if (!left().length) return null
    // Until something is opened in it a round has not begun, so a changed order or list still counts.
    const begun = round && openedIn(round).length > 0 ? settle(round) : null
    return begun ?? settle(plan())
  }

  /**
   * How many more rounds the presents waiting for this one take, by the longest
   * chain. `used` is how many of the same person's this turn has already had.
   */
  const behind = (round: TurnRound) => {
    const followers = new Map<number, number[]>()
    for (const { id } of left()) {
      const first = blocker(id)
      if (first !== undefined) followers.set(first, [...(followers.get(first) ?? []), id])
    }
    const each = (who: string) => round.people.find((p) => p.who === who)?.count ?? 1
    const known = new Map<string, number>()
    const rounds = (unit: number[], used: number): number => {
      const key = `${unit[0]}:${used}`
      const found = known.get(key)
      if (found !== undefined) return found
      // Until worked out, so that a contradiction does not go round for ever.
      known.set(key, 0)
      const people = whoIn(unit)
      const lengths = unit
        .flatMap((id) => followers.get(id) ?? [])
        .filter((id) => !unit.includes(id))
        .map((id) => {
          const next = unitOf(id)
          const same = whoIn(next).filter((who) => people.includes(who))
          const thisRound = same.length
            ? used < Math.min(...same.map(each))
            : Math.max(...whoIn(next).map(place)) > Math.min(...people.map(place))
          return thisRound ? rounds(next, same.length ? used + 1 : 1) : 1 + rounds(next, 1)
        })
      const longest = Math.max(0, ...lengths)
      known.set(key, longest)
      return longest
    }
    return (unit: number[]) => rounds(unit, 1)
  }

  /** The one with the least room to spare first; then one in an order; then by paper and box ID. */
  const best = (round: TurnRound, who: string, units: number[][]) => {
    const rounds = behind(round)
    const ranked = units.map((unit) => {
      const own = unit.map((id) => byId.get(id)!).filter((g) => g.who === who)
      return { unit, own: own[0], rounds: rounds(unit), ordered: own.some((g) => ordered.has(g.id)) }
    })
    return ranked.sort(
      (x, y) =>
        y.rounds - x.rounds ||
        Number(y.ordered) - Number(x.ordered) ||
        (x.own.paper ?? '').localeCompare(y.own.paper ?? '') ||
        x.own.boxId.localeCompare(y.own.boxId)
    )[0]?.unit
  }

  /** What to open on the turn it is now, keeping to what was suggested. Marks it opened. */
  const play = (round: TurnRound, suggested: number[]): Turn => {
    const { turn: who } = round
    const need = toGo(round, who)
    const more = openedIn(round).some((id) => byId.get(id)!.who === who)
    const units: number[][] = []
    const take = (unit: number[]) => {
      units.push(unit)
      unit.forEach((id) => opened.add(id))
    }
    const taken = () => units.flatMap(whoIn).filter((w) => w === who).length
    const stuck = !canOpen(who)
    for (const id of suggested) {
      if (taken() >= need || (stuck && units.length)) break
      if (isLeft(id) && byId.get(id)!.who === who && (stuck || isFree(unitOf(id)))) take(unitOf(id))
    }
    while (taken() < need && !(stuck && units.length)) {
      const unit = best(round, who, unitsOf(who).filter((u) => stuck || isFree(u)))
      if (!unit) break
      take(unit)
    }
    return { who, more, units }
  }

  if (saved) {
    // A mark taken back: as if it had never been opened. Whoever has had their turn gets it back.
    const { people } = saved
    const at = (who: string) => people.findIndex((p) => p.who === who)
    const putBack = saved.opened.filter((id) => byId.has(id) && !opened.has(id))
    const undone = putBack.map((id) => byId.get(id)!.who)
    // It is what they have at hand, so it is what they are told to open.
    for (const id of putBack) {
      const { who } = byId.get(id)!
      saved.suggested = { ...saved.suggested, [who]: [id, ...(saved.suggested[who] ?? [])] }
    }
    saved = { ...saved, before: saved.before.filter((id) => opened.has(id)) }
    const [back] = undone.filter((who) => at(who) >= 0 && at(who) < at(saved!.turn) && toGo(saved!, who) > 0).sort((x, y) => at(x) - at(y))
    if (back !== undefined) saved.turn = back
  }
  const round = current(saved)
  if (!round) return { round: null, turns: [] }

  const turns: Turn[] = []
  const suggested: Record<string, number[]> = {}
  const unseen = () => {
    const ahead = turns.slice(1).reduce((sum, turn) => sum + turn.units.length, 0)
    return ahead < AHEAD || left().some((g) => !(g.who in suggested) && !LAST.includes(g.who))
  }
  // Every turn opens at least one, so this ends.
  for (let now: TurnRound | null = round; now && unseen(); now = current(now)) {
    const turn = play(now, now.turn in suggested ? [] : (saved?.suggested[now.turn] ?? []))
    turns.push(turn)
    suggested[turn.who] ??= turn.units.map((unit) => unit.find((id) => byId.get(id)!.who === turn.who)!)
  }
  return { round: { ...round, suggested }, turns }
}
