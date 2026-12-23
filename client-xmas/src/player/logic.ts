// Pure logic for the player screens. A player is never shown a public ID,
// box ID, recipient or note.
import type { FoundCode } from './api'

export interface ScannedGift {
  /** Opens the gift again; says nothing about it. */
  ref: number
  paper: string | null
  firstScannedAt: string
  lastScannedAt: string
  opened: boolean
}

export interface MyGift extends ScannedGift {
  number: number
}

/**
 * Number the gifts in the order the player first found them, so a gift keeps its
 * number when scanned again. The given order is kept.
 */
export function numberGifts(gifts: ScannedGift[]): MyGift[] {
  const found = [...gifts].sort((a, b) => a.firstScannedAt.localeCompare(b.firstScannedAt))
  return gifts.map((g) => ({ ...g, number: found.indexOf(g) + 1 }))
}

export type ScanOutcome = 'saved' | 'not-a-gift' | 'not-in-use' | 'idle'

/** 200 is the admin viewing as a player (nothing recorded). 404 is a blank or unknown tag, 410 a retired one, 422 a URL too long to be one. Anything else failed. */
export function scanOutcome(status: number): ScanOutcome {
  if (status === 200 || status === 201) return 'saved'
  if (status === 404 || status === 422) return 'not-a-gift'
  if (status === 410) return 'not-in-use'
  throw new Error(`Request failed (${status})`)
}

/** The page a typed code's answer opens. With `clueOnly`, only a clue's. Null is as for an unknown code. */
export function codePath(found: FoundCode | null, clueOnly?: boolean): string | null {
  if (!found || (clueOnly && found.kind !== 'clue')) return null
  if (found.kind === 'box') return `/box/${found.boxId}`
  return `/${found.kind === 'clue' ? 'c' : 'g'}/${found.publicId}`
}
