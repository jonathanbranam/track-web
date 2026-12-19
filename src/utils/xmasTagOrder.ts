// Putting a tag puzzle in order: what a player is first shown, and Rudy's lines.
import { createHash } from 'node:crypto'

/**
 * A shuffle that stays the same for one player (`seed`), and is never the right
 * order. It is made from the IDs alone, so says nothing of the order.
 */
export function startingOrder(right: string[], seed: string): string[] {
  const rank = (id: string) => createHash('sha256').update(`${seed}:${id}`).digest('hex')
  const shuffled = [...right].sort((a, b) => rank(a).localeCompare(rank(b)))
  return shuffled.every((id, i) => id === right[i]) ? [...shuffled.slice(1), shuffled[0]] : shuffled
}

const TAUNTS = [
  'Ha! Ha! Ha! That is not the order.',
  'Wrong. My filing system laughs at you.',
  'Scrambled, like your circuits. Try again.',
  'Nope. I could do this all night.',
]

/** `n`: how many orders the player sent before, so the line changes each time. */
export const orderTaunt = (n: number) => TAUNTS[n % TAUNTS.length]
