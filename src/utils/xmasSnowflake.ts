// Rules of Snowflake (openspec/specs/xmas-gifts): seven letters, one of them in
// the centre, and words made from them.
import { readFileSync } from 'fs'

export const SNOW_MIN_LENGTH = 4

/** Long enough, made of the seven letters only, and using the centre one. */
export function snowflakeFault(word: string, letters: string, centre: string): 'short' | 'letters' | 'centre' | null {
  if (word.length < SNOW_MIN_LENGTH) return 'short'
  if (![...word].every((l) => letters.includes(l))) return 'letters'
  return word.includes(centre) ? null : 'centre'
}

/** A Blizzard uses all seven letters. */
export const isBlizzard = (word: string, letters: string) => [...letters].every((l) => word.includes(l))

/** 1 point for a 4-letter word, 1 per letter for longer ones, and 7 more for a Blizzard. */
export const snowflakeScore = (words: string[], letters: string) =>
  words.reduce((sum, w) => sum + (w.length === SNOW_MIN_LENGTH ? 1 : w.length) + (isBlizzard(w, letters) ? 7 : 0), 0)

/**
 * Every dictionary word a puzzle accepts. Worked out once, when the puzzle is
 * saved, and nothing of the dictionary is kept: the server has little memory.
 */
export function snowflakeDictionaryWords(letters: string, centre: string): string[] {
  const all = JSON.parse(readFileSync(require.resolve('an-array-of-english-words'), 'utf-8')) as string[]
  const only = new RegExp(`^[${letters}]{${SNOW_MIN_LENGTH},}$`)
  return all.filter((w) => w.includes(centre) && only.test(w))
}
