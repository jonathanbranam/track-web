// Pairing codes for the GIFTNET Terminal. Anyone may ask for one, so they are
// held in memory, capped in number and limited per address. A code only lets the
// admin name a waiting screen; the screen proves itself with its own secret.
import { randomInt } from 'crypto'
import { hashSessionToken, mintSessionToken } from './session'

/** No look-alikes: no 0, O, 1, I or L. */
export const CODE_ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ'
const CODE_LENGTH = 6
export const CODE_TTL_MS = 10 * 60_000
/** Time for an approved screen to ask, if approved at the last moment. */
const CLAIM_GRACE_MS = 60_000
export const MAX_WAITING = 100
export const MAX_WAITING_PER_ADDRESS = 5
export const MAX_STARTS_PER_MINUTE = 10

interface Waiting {
  code: string
  secretHash: string
  address: string
  expiresAt: number
  approved: boolean
}

export class PairingCodes {
  /** Oldest first. */
  private waiting: Waiting[] = []
  private starts = new Map<string, number[]>()

  private prune(now: number): void {
    this.waiting = this.waiting.filter((w) => w.expiresAt > now)
    for (const [address, times] of this.starts) {
      const recent = times.filter((t) => t > now - 60_000)
      if (recent.length) this.starts.set(address, recent)
      else this.starts.delete(address)
    }
  }

  /** A new code for a screen, or null when this address or everyone has had too many. */
  start(address: string): { code: string; secret: string } | null {
    const now = Date.now()
    this.prune(now)
    const recent = this.starts.get(address) ?? []
    if (recent.length >= MAX_STARTS_PER_MINUTE) return null
    // An address at its cap gives up its oldest, so a reloaded screen is never shut out.
    const mine = this.waiting.filter((w) => w.address === address)
    if (mine.length >= MAX_WAITING_PER_ADDRESS) this.waiting.splice(this.waiting.indexOf(mine[0]), 1)
    if (this.waiting.length >= MAX_WAITING) return null

    let code: string
    do {
      code = Array.from({ length: CODE_LENGTH }, () => CODE_ALPHABET[randomInt(CODE_ALPHABET.length)]).join('')
    } while (this.waiting.some((w) => w.code === code))
    const secret = mintSessionToken()
    this.waiting.push({ code, secretHash: hashSessionToken(secret), address, expiresAt: now + CODE_TTL_MS, approved: false })
    this.starts.set(address, [...recent, now])
    return { code, secret }
  }

  /** The admin's yes, any case, spaces ignored. False when no screen is waiting on that code. */
  approve(typed: string): boolean {
    const now = Date.now()
    this.prune(now)
    const code = typed.replace(/\s/g, '').toUpperCase()
    const found = this.waiting.find((w) => w.code === code && !w.approved)
    if (!found) return false
    found.approved = true
    found.expiresAt = Math.max(found.expiresAt, now + CLAIM_GRACE_MS)
    return true
  }

  /** The screen asking after its code. 'approved' is answered once. */
  claim(secret: string): 'waiting' | 'approved' | 'gone' {
    this.prune(Date.now())
    const hash = hashSessionToken(secret)
    const index = this.waiting.findIndex((w) => w.secretHash === hash)
    if (index < 0) return 'gone'
    if (!this.waiting[index].approved) return 'waiting'
    this.waiting.splice(index, 1)
    return 'approved'
  }
}
