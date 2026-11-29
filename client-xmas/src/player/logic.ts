// Pure logic for the player screens. A player is never shown a public ID,
// box ID, recipient or note.

export interface ScannedGift {
  publicId: string
  firstScannedAt: string
  lastScannedAt: string
}

export interface MyGift {
  number: number
  firstScannedAt: string
  lastScannedAt: string
}

/**
 * Number the gifts in the order the player first found them, so a gift keeps its
 * number when scanned again. The given order is kept, and the public ID dropped.
 */
export function numberGifts(gifts: ScannedGift[]): MyGift[] {
  const found = [...gifts].sort((a, b) => a.firstScannedAt.localeCompare(b.firstScannedAt))
  return gifts.map((g) => ({
    number: found.indexOf(g) + 1,
    firstScannedAt: g.firstScannedAt,
    lastScannedAt: g.lastScannedAt,
  }))
}

export type ScanOutcome = 'saved' | 'not-a-gift' | 'not-in-use'

/** 200 is the admin viewing as a player (nothing recorded). 404 is a blank or unknown tag, 410 a retired one, 422 a URL too long to be one. Anything else failed. */
export function scanOutcome(status: number): ScanOutcome {
  if (status === 200 || status === 201) return 'saved'
  if (status === 404 || status === 422) return 'not-a-gift'
  if (status === 410) return 'not-in-use'
  throw new Error(`Request failed (${status})`)
}
