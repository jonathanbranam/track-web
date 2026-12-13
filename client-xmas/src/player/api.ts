import { scansUrl } from '../viewAs'
import { scanOutcome, type ScanOutcome, type ScannedGift } from './logic'

export interface ScanResult {
  outcome: ScanOutcome
  /** A tag hidden somewhere, not a present. */
  place: boolean
  /** There is a clue to go and read. */
  unlocked: boolean
}

/** What this player has now: the games and clues, or present opening. */
export interface Phase {
  live: boolean
  opening: boolean
}

export async function recordScan(publicId: string, viewAs?: number): Promise<ScanResult> {
  const res = await fetch(scansUrl(viewAs), {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ publicId }),
  })
  const outcome = scanOutcome(res.status)
  const body = (await res.json().catch(() => ({}))) as { place?: boolean; unlocked?: boolean }
  return { outcome, place: !!body.place, unlocked: !!body.unlocked }
}

export async function myScans(viewAs?: number): Promise<ScannedGift[]> {
  const res = await fetch(scansUrl(viewAs), { credentials: 'include' })
  if (!res.ok) throw new Error(`Request failed (${res.status})`)
  return ((await res.json()) as { gifts: ScannedGift[] }).gifts
}

export async function getPhase(viewAs?: number): Promise<Phase> {
  const res = await fetch(`/api/xmas/phase${viewAs === undefined ? '' : `?viewAs=${viewAs}`}`, { credentials: 'include' })
  if (!res.ok) throw new Error(`Request failed (${res.status})`)
  return (await res.json()) as Phase
}

/** Open a gift from My gifts. Records nothing. Null when it is not on the list. */
export async function openGift(ref: string, viewAs?: number): Promise<{ unlocked: boolean } | null> {
  const res = await fetch(scansUrl(viewAs, ref), { credentials: 'include' })
  if (res.status === 404) return null
  if (!res.ok) throw new Error(`Request failed (${res.status})`)
  return { unlocked: !!((await res.json()) as { unlocked?: boolean }).unlocked }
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
  /** Earlier presents still to be opened. */
  openFirst: PresentRef[]
  /** The others of its set still to be opened, at the same time. */
  openWith: PresentRef[]
}

/** By the box ID written on it, or by its tag. */
export type PresentKey = { boxId: string } | { publicId: string }

const presentUrl = (key: PresentKey, viewAs?: number, action = '') => {
  const path = 'boxId' in key ? `box/${encodeURIComponent(key.boxId)}` : `tag/${encodeURIComponent(key.publicId)}`
  return `/api/xmas/presents/${path}${action}${viewAs === undefined ? '' : `?viewAs=${viewAs}`}`
}

/** A status instead of a present: 404 none there, 410 a tag not in use. */
export async function findPresent(key: PresentKey, viewAs?: number): Promise<Present | 404 | 410> {
  const res = await fetch(presentUrl(key, viewAs), { credentials: 'include' })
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
