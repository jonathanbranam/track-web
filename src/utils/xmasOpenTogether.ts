// Opening an open-together set as one event on the phones and the Terminal
// (openspec/specs/xmas-gifts, "Opening together"). One at a time, held in memory
// like the pairing codes, so a server restart ends it.
import type { IXmasRepository, XmasGift } from '../repositories/interfaces'
import { xmasRecipientLabel } from './xmasStatus'

/** Between the last Ready and the 5, so that every screen has asked before the count starts. */
export const LEAD_MS = 1_000
export const COUNT_MS = 5_000
/** How long OPEN! stays up. */
export const OPEN_FOR_MS = 15_000
/** With nobody pressing anything for this long, it ends. */
export const IDLE_MS = 10 * 60_000

const isToOpen = (gift: XmasGift | null): gift is XmasGift => !!gift && !gift.retired && !gift.openedAt
const keyOf = (name: string | null) => name?.toLowerCase() ?? ''

interface Event {
  id: number
  giftIds: number[]
  begunBy: number
  /** Who has pressed Ready, by `keyOf`. */
  ready: Set<string>
  lastPress: number
  /** When it says OPEN; null until the countdown begins. */
  openAt: number | null
  opened: boolean
}

export interface TogetherPerson {
  /** Null for gifts with no recipient. */
  name: string | null
  /** Null when there is nobody to press Ready: the dogs, Everyone, no recipient. */
  ready: boolean | null
  gifts: { boxId: string; paper: string | null; size: XmasGift['size'] }[]
}

/** What every screen is told, the Terminal too. */
export interface TogetherView {
  id: number
  stage: 'finding' | 'countdown' | 'open'
  /** Until OPEN, only in the countdown: more than 5000 is still "get ready". */
  msLeft: number | null
  /** Those with gifts of the set still to open; empty at OPEN. */
  people: TogetherPerson[]
}

export class OpenTogether {
  private event: Event | null = null
  private timer: ReturnType<typeof setTimeout> | undefined
  // From the clock, so that a page open across a restart can't take a new event for its old one.
  private lastId = Date.now()

  constructor(private repo: IXmasRepository) {}

  /** Whether the phase and the finale leave room for one. */
  allowed(): boolean {
    return this.repo.getSystemSettings().phase === 'opening' && !this.repo.finale.isOn()
  }

  /** Those who can press Ready, by the names gifts are for: the family and Dad. */
  private players(): Set<string> {
    const names = (this.repo.listFamily() ?? []).map((p) => xmasRecipientLabel(p.name, null))
    return new Set(['Dad', ...names].map(keyOf))
  }

  keyFor(userId: number): string {
    if (userId === 1) return keyOf('Dad')
    const name = this.repo.listFamily()?.find((p) => p.userId === userId)?.name
    return keyOf(name ? xmasRecipientLabel(name, null) : null)
  }

  private people(giftIds: number[], ready: Set<string> = new Set()): (TogetherPerson & { key: string })[] {
    const players = this.players()
    const people = new Map<string, TogetherPerson & { key: string }>()
    const ids = new Set(giftIds)
    // One query for them all: every screen asks each second.
    for (const gift of this.repo.listGifts().filter((g) => ids.has(g.id) && isToOpen(g))) {
      const key = keyOf(gift.recipient)
      const person = people.get(key) ?? { key, name: gift.recipient, ready: players.has(key) ? ready.has(key) : null, gifts: [] }
      person.gifts.push({ boxId: gift.boxId.toUpperCase(), paper: gift.paper, size: gift.size })
      people.set(key, person)
    }
    for (const { gifts } of people.values()) gifts.sort((a, b) => a.boxId.localeCompare(b.boxId))
    return [...people.values()].sort(
      (a, b) => Number(a.ready === null) - Number(b.ready === null) || (a.name ?? '~').localeCompare(b.name ?? '~')
    )
  }

  /** Whether this present's page offers to begin: unopened gifts for two or more who can press Ready. */
  offered(gift: XmasGift): boolean {
    if (!isToOpen(gift) || gift.openWith.length === 0 || !this.allowed()) return false
    return this.people([gift.id, ...gift.openWith]).filter((p) => p.ready !== null).length >= 2
  }

  /**
   * Brings the event up to date: ends it when its time or its phase is over,
   * starts the countdown when nobody is missing, and marks the set opened at
   * OPEN. Run on every request about it and by its own timer.
   */
  current(): TogetherView | null {
    clearTimeout(this.timer)
    this.timer = undefined
    this.advance()
    const event = this.event
    if (!event) return null
    const now = Date.now()
    const next = event.openAt === null ? event.lastPress + IDLE_MS : event.opened ? event.openAt + OPEN_FOR_MS : event.openAt
    this.wake(next - now)
    return {
      id: event.id,
      stage: event.opened ? 'open' : event.openAt === null ? 'finding' : 'countdown',
      msLeft: event.openAt === null || event.opened ? null : event.openAt - now,
      people: event.opened ? [] : this.people(event.giftIds, event.ready).map(({ key: _, ...person }) => person),
    }
  }

  private wake(ms: number): void {
    this.timer = setTimeout(() => {
      try {
        this.current()
      } catch (e) {
        // Nobody is there to catch it, and it must not stop the server. Try again soon.
        console.error('xmas open together:', e)
        this.wake(1_000)
      }
    }, Math.max(1, ms))
    this.timer.unref()
  }

  private advance(): void {
    const event = this.event
    if (!event) return
    const now = Date.now()
    if (!this.allowed()) {
      this.event = null
      return
    }
    if (event.openAt === null) {
      const people = this.people(event.giftIds, event.ready)
      // Every gift was opened by the present pages' own button, or left alone.
      if (people.length === 0 || now >= event.lastPress + IDLE_MS) this.event = null
      else if (event.ready.size > 0 && people.every((p) => p.ready !== false)) event.openAt = now + LEAD_MS + COUNT_MS
      return
    }
    if (!event.opened && now >= event.openAt) {
      this.repo.markOpened(event.giftIds, event.begunBy)
      event.opened = true
      // As after any request that opens a present.
      this.repo.mysteries.sync()
    }
    if (event.opened && now >= event.openAt + OPEN_FOR_MS) this.event = null
  }

  /** The names of those opening together now, for whoever wants to begin another. */
  private who(): string {
    const names = this.people(this.event!.giftIds)
      .filter((p) => p.ready !== null)
      .map((p) => p.name)
    return names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : (names[0] ?? 'Others')
  }

  /** Begins for this present's set; its error when it can't. A set already begun is joined. */
  begin(gift: XmasGift, userId: number): string | null {
    const now = this.current()
    if (now?.stage === 'open') return 'A set has only just been opened. Try again in a few seconds.'
    if (now && this.event!.giftIds.includes(gift.id)) return null
    if (now) return `Already opening together: ${this.who()}. Wait until they have finished.`
    if (!this.offered(gift)) return "This present can't be opened together now"
    this.event = {
      id: ++this.lastId,
      giftIds: [gift.id, ...gift.openWith].filter((id) => isToOpen(this.repo.getGift(id))),
      begunBy: userId,
      ready: new Set(),
      lastPress: Date.now(),
      openAt: null,
      opened: false,
    }
    return null
  }

  /** What this person may do in the event now on. `ready` is null when they have no gift in it. */
  me(userId: number): { ready: boolean | null; canStart: boolean; canCancel: boolean } {
    const event = this.event
    if (!event) return { ready: null, canStart: false, canCancel: false }
    const key = this.keyFor(userId)
    const mine = this.people(event.giftIds, event.ready).find((p) => p.key === key)
    const inIt = !!mine || event.begunBy === userId
    return {
      ready: mine?.ready ?? null,
      canStart: inIt && event.openAt === null,
      canCancel: (inIt || userId === 1) && !event.opened,
    }
  }

  // Call these only after `current()` and `me()` have said they may.
  ready(userId: number): void {
    const event = this.event!
    if (event.openAt !== null) return
    event.ready.add(this.keyFor(userId))
    event.lastPress = Date.now()
  }

  /** Start anyway: straight to the countdown. */
  start(): void {
    this.event!.openAt ??= Date.now() + LEAD_MS + COUNT_MS
  }

  cancel(): void {
    this.event = null
  }
}

// One for each database: the phones' routes and the Terminal's share it.
const events = new WeakMap<IXmasRepository, OpenTogether>()
export function openTogether(xmasRepo: IXmasRepository): OpenTogether {
  const found = events.get(xmasRepo) ?? new OpenTogether(xmasRepo)
  events.set(xmasRepo, found)
  return found
}
