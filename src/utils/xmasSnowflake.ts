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

export const SNOW_BONUS_POINTS = 5

/**
 * 1 point for a 4-letter word, 1 per letter for longer ones, 7 more for a
 * Blizzard and 5 more for one of the puzzle's bonus words.
 */
export const snowflakeScore = (words: string[], letters: string, bonus: string[] = []) =>
  words.reduce(
    (sum, w) =>
      sum +
      (w.length === SNOW_MIN_LENGTH ? 1 : w.length) +
      (isBlizzard(w, letters) ? 7 : 0) +
      (bonus.includes(w) ? SNOW_BONUS_POINTS : 0),
    0
  )

/**
 * Which of one player's words, in the order found, solved the puzzle: the last
 * bonus word, or with no bonus words the one that reached the goal. -1 if unsolved.
 */
export function snowflakeSolvingIndex(
  puzzle: { letters: string; words: string[]; goal: number | null },
  found: string[]
): number {
  const { letters, words, goal } = puzzle
  if (words.length) {
    let left = words.length
    return found.findIndex((w) => words.includes(w) && --left === 0)
  }
  let score = 0
  return goal === null ? -1 : found.findIndex((w) => (score += snowflakeScore([w], letters)) >= goal)
}

/**
 * Every dictionary word a puzzle accepts. Worked out once, when the puzzle is
 * saved, and nothing of the dictionary is kept: the server has little memory.
 */
export function snowflakeDictionaryWords(letters: string, centre: string): string[] {
  const all = JSON.parse(readFileSync(require.resolve('an-array-of-english-words'), 'utf-8')) as string[]
  const only = new RegExp(`^[${letters}]{${SNOW_MIN_LENGTH},}$`)
  return all.filter((w) => w.includes(centre) && only.test(w))
}
