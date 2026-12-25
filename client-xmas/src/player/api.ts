import { publishDevToday } from '../devToday'
import type { ReceivedClue } from '../game/api'
import type { Turn } from '../terminal/api'
import { scansUrl } from '../viewAs'
import { scanOutcome, type ScanOutcome, type ScannedGift } from './logic'

export interface ScanResult {
  outcome: ScanOutcome
  /** A tag hidden somewhere, not a present. */
  place: boolean
  /** There is a clue to go and read. */
  unlocked: boolean
  /** A gift's open clue, to show on its scan page. */
  clue?: ReceivedClue
}

/** What this player has now: the games and clues, or present opening. */
export interface Phase {
  /** Games on: banners, the takeover and the rest that is for that phase only. */
  live: boolean
  /** The game and clue pages work: games on, or present opening. */
  playing: boolean
  opening: boolean
  /** Set only while the finale is on, for those who play it. */
  finale?: boolean
  /** With `finale`: the game on the screen is just for fun. */
  funGame?: boolean
  /** Set only for a player the admin lets type a code. */
  typeCode?: boolean
  /** Development only, while a fake today is set. */
  devToday?: string
  devTime?: string
}

/** By the tag opened, or the box ID typed for a present with no tag. */
export async function recordScan(key: { publicId: string } | { boxId: string }, viewAs?: number): Promise<ScanResult> {
  const res = await fetch(scansUrl(viewAs), {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(key),
  })
  const body = (await res.json().catch(() => ({}))) as { place?: boolean; unlocked?: boolean; idle?: boolean; clue?: ReceivedClue }
  const outcome = body.idle ? 'idle' : scanOutcome(res.status)
  return { outcome, place: !!body.place, unlocked: !!body.unlocked, clue: body.clue }
}

export async function myScans(viewAs?: number): Promise<{ gifts: ScannedGift[]; openedOthers: number }> {
  const res = await fetch(scansUrl(viewAs), { credentials: 'include' })
  if (!res.ok) throw new Error(`Request failed (${res.status})`)
  return (await res.json()) as { gifts: ScannedGift[]; openedOthers: number }
}

export async function getPhase(viewAs?: number): Promise<Phase> {
  const res = await fetch(`/api/xmas/phase${viewAs === undefined ? '' : `?viewAs=${viewAs}`}`, { credentials: 'include' })
  if (!res.ok) throw new Error(`Request failed (${res.status})`)
  const phase = (await res.json()) as Phase
  publishDevToday(phase.devToday ?? null, phase.devTime ?? null)
  return phase
}

/** Open a gift from My gifts. Records nothing. Null when it is not on the list. */
export async function openGift(ref: string, viewAs?: number): Promise<{ unlocked: boolean } | null> {
  const res = await fetch(scansUrl(viewAs, ref), { credentials: 'include' })
  if (res.status === 404) return null
  if (!res.ok) throw new Error(`Request failed (${res.status})`)
  return { unlocked: !!((await res.json()) as { unlocked?: boolean }).unlocked }
}

export type FoundCode = { kind: 'gift' | 'clue'; publicId: string } | { kind: 'box'; boxId: string }

/** Which page a typed code opens. Null when nothing has it. Records nothing. */
export async function findCode(code: string, viewAs?: number): Promise<FoundCode | null> {
  const as = viewAs === undefined ? '' : `&viewAs=${viewAs}`
  const res = await fetch(`/api/xmas/codes?code=${encodeURIComponent(code)}${as}`, { credentials: 'include' })
  if (res.status === 404) return null
  if (!res.ok) throw new Error(`Request failed (${res.status})`)
  return (await res.json()) as FoundCode
}

/** Each family member's scan count. Open in every phase. */
export async function leaderboard(viewAs?: number): Promise<{ name: string; scans: number }[]> {
  const res = await fetch(`/api/xmas/leaderboard${viewAs === undefined ? '' : `?viewAs=${viewAs}`}`, { credentials: 'include' })
  if (!res.ok) throw new Error(`Request failed (${res.status})`)
  return ((await res.json()) as { players: { name: string; scans: number }[] }).players
}

export interface PresentRef {
  boxId: string
  paper: string | null
  size: 'S' | 'M' | 'L' | null
  recipient: string | null
}

export interface Present extends PresentRef {
  opened: boolean
  /** Earlier presents still to be opened. Null is "another present", not yet unlocked for this viewer. */
  openFirst: (PresentRef | null)[]
  /** The others of its set still to be opened, at the same time; null as above. */
  openWith: (PresentRef | null)[]
  /** Set when its set can be opened together as an event on the phones and the TV. */
  canBegin?: true
}

/** By the box ID written on it, by its tag, or by its reference on My gifts. */
export type PresentKey = { boxId: string } | { publicId: string } | { ref: string }

const presentUrl = (key: PresentKey, viewAs?: number, action = '') => {
  const [by, value] =
    'boxId' in key ? ['box', key.boxId] : 'publicId' in key ? ['tag', key.publicId] : ['scan', key.ref]
  const path = `${by}/${encodeURIComponent(value)}`
  return `/api/xmas/presents/${path}${action}${viewAs === undefined ? '' : `?viewAs=${viewAs}`}`
}

/** A status instead of a present: 404 none there, 410 a tag not in use, 'idle' a finale game's own tag. */
export async function findPresent(key: PresentKey, viewAs?: number): Promise<Present | 404 | 410 | 'idle'> {
  const res = await fetch(presentUrl(key, viewAs), { credentials: 'include' })
  if (res.status === 404 && ((await res.json().catch(() => ({}))) as { idle?: boolean }).idle) return 'idle'
  if (res.status === 404 || res.status === 410) return res.status
  if (!res.ok) throw new Error(`Request failed (${res.status})`)
  return ((await res.json()) as { present: Present }).present
}

export async function openPresent(boxId: string, wholeSet: boolean, viewAs?: number): Promise<{ present: Present; recorded: boolean }> {
  const res = await fetch(presentUrl({ boxId }, viewAs, '/open'), {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ wholeSet }),
  })
  if (!res.ok) throw new Error(`Request failed (${res.status})`)
  return (await res.json()) as { present: Present; recorded: boolean }
}

export async function unopenPresent(boxId: string, viewAs?: number): Promise<{ present: Present; recorded: boolean }> {
  const res = await fetch(presentUrl({ boxId }, viewAs, '/open'), { method: 'DELETE', credentials: 'include' })
  if (!res.ok) throw new Error(`Request failed (${res.status})`)
  return (await res.json()) as { present: Present; recorded: boolean }
}

export interface ListedPresent extends PresentRef {
  /** Its opening order: presents of one chain share `group` and are listed together. */
  order?: { group: number; number: number }
  /** The unopened presents of its open-together set, itself included, by person. */
  together?: { name: string; count: number }[]
}

/** `next` is straight after the turn now. */
export type MyTurn = Pick<Turn, 'more' | 'items'> & { when: 'now' | 'next' | 'later' }

export interface MyPresents {
  /** The caller's own presents still to be opened, in the order to show them. */
  mine: ListedPresent[]
  /** The family's presents still to be opened; null outside present opening, when `mine` is what was unlocked early. */
  remaining: number | null
  /** Present opening only: everyone else with presents to open, a null name being those with no recipient. */
  others?: { name: string | null; presents: ListedPresent[] }[]
  /** Present opening only: whose turn it is, and what is suggested for the caller's own next; null once none is left. */
  turns?: { now: string | null; mine: MyTurn | null } | null
}

export async function myPresents(viewAs?: number): Promise<MyPresents> {
  const res = await fetch(`/api/xmas/presents${viewAs === undefined ? '' : `?viewAs=${viewAs}`}`, { credentials: 'include' })
  if (!res.ok) throw new Error(`Request failed (${res.status})`)
  return (await res.json()) as MyPresents
}

/** Whose list it is, as the home page's button and the `?list=` of its links name them. */
export const listName = (name: string | null) => name ?? 'No recipient'

/** The list `?list=` names: someone else's, or one's own when there is no such one. */
export function chosenList(data: MyPresents, list: string | null) {
  const other = data.others?.find((o) => listName(o.name) === list)
  return { other, presents: other?.presents ?? data.mine, search: other ? `?list=${encodeURIComponent(list!)}` : '' }
}
