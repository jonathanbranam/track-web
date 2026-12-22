import { randomInt } from 'crypto'

// bridle's ticket alphabet minus one of each pair that looks alike in
// handwriting (2/Z, 5/S, 6/B, 9/G/Q, U/V, 7/T): 24 characters.
export const XMAS_ID_ALPHABET = 'abcdefghjkmnprstvwxyz348'
export const XMAS_ID_LENGTH = 4

/** True when two IDs differ in fewer than 2 positions. */
export function tooClose(a: string, b: string): boolean {
  let differences = Math.abs(a.length - b.length)
  for (let i = 0; i < Math.min(a.length, b.length); i++) {
    if (a[i] !== b[i]) differences++
  }
  return differences < 2
}

/**
 * A random ID differing from every ID in `existing` (public and box IDs alike)
 * in at least 2 positions, so one miswritten character never finds another gift.
 */
export function generateXmasId(
  existing: Iterable<string>,
  random: (max: number) => number = randomInt
): string {
  const taken = [...existing]
  for (let attempt = 0; attempt < 1000; attempt++) {
    let id = ''
    for (let i = 0; i < XMAS_ID_LENGTH; i++) id += XMAS_ID_ALPHABET[random(XMAS_ID_ALPHABET.length)]
    if (!taken.some((other) => tooClose(id, other))) return id
  }
  throw new Error('Could not generate a free ID')
}

// An ID the admin chose. Stored in lower case, like the app's own.
export const XMAS_CHOSEN_ID = /^[a-z0-9-]{2,20}$/
export const XMAS_CHOSEN_MAX = 200

/** The chosen IDs trimmed and lower-cased, or why the list can't be taken. */
export function cleanChosenIds(typed: string[]): { ids: string[] } | { error: string } {
  if (typed.length < 1 || typed.length > XMAS_CHOSEN_MAX) return { error: `Give 1 to ${XMAS_CHOSEN_MAX} IDs` }
  const ids = typed.map((id) => id.trim().toLowerCase())
  const bad = typed.filter((_, i) => !XMAS_CHOSEN_ID.test(ids[i]))
  if (bad.length) {
    return { error: `Not an ID: ${bad.map((id) => `"${id}"`).join(', ')}. Use 2 to 20 letters, digits and dashes` }
  }
  return { ids }
}
