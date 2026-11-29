import { scansUrl } from '../viewAs'
import { scanOutcome, type ScanOutcome, type ScannedGift } from './logic'

export async function recordScan(publicId: string, viewAs?: number): Promise<ScanOutcome> {
  const res = await fetch(scansUrl(viewAs), {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ publicId }),
  })
  return scanOutcome(res.status)
}

export async function myScans(viewAs?: number): Promise<ScannedGift[]> {
  const res = await fetch(scansUrl(viewAs), { credentials: 'include' })
  if (!res.ok) throw new Error(`Request failed (${res.status})`)
  return ((await res.json()) as { gifts: ScannedGift[] }).gifts
}
