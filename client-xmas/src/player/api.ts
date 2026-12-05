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
