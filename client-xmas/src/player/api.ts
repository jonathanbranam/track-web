import { scansUrl } from '../viewAs'
import { scanOutcome, type ScanOutcome, type ScannedGift } from './logic'

export interface ScanResult {
  outcome: ScanOutcome
  /** A tag hidden somewhere, not a present. */
  place: boolean
  /** There is a clue to go and read. */
  unlocked: boolean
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

export async function phaseLive(viewAs?: number): Promise<boolean> {
  const res = await fetch(`/api/xmas/phase${viewAs === undefined ? '' : `?viewAs=${viewAs}`}`, { credentials: 'include' })
  if (!res.ok) throw new Error(`Request failed (${res.status})`)
  return ((await res.json()) as { live: boolean }).live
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
