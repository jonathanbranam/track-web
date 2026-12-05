// Rules of the daily Word Guess: scoring, Rudy's lie and the dictionary.
import { createHash } from 'crypto'
import { readFileSync } from 'fs'
import { formatInTimeZone } from 'date-fns-tz'

export const MAX_GUESSES = 6
export const MIN_LENGTH = 3
export const MAX_LENGTH = 8

/** hit: right place. near: in the word, wrong place. miss: not in the word. */
export type LetterMark = 'hit' | 'near' | 'miss'

/** The calendar date in US Eastern (a new puzzle at midnight, not the app's 4 AM day). */
export function easternDate(at: Date = new Date()): string {
  return formatInTimeZone(at, 'America/New_York', 'yyyy-MM-dd')
}

export function scoreGuess(guess: string, word: string): LetterMark[] {
  const marks: LetterMark[] = Array(guess.length).fill('miss')
  // Letters of the word not matched in place, each usable once.
  const spare: string[] = []
  for (let i = 0; i < word.length; i++) {
    if (guess[i] === word[i]) marks[i] = 'hit'
    else spare.push(word[i])
  }
  for (let i = 0; i < guess.length; i++) {
    const at = spare.indexOf(guess[i])
    if (marks[i] !== 'hit' && at >= 0) {
      marks[i] = 'near'
      spare.splice(at, 1)
    }
  }
  return marks
}

// A false "hit" would mislead the most, so an absent letter is only ever called "near".
const LIE: Record<LetterMark, LetterMark> = { hit: 'near', near: 'miss', miss: 'near' }

/**
 * Where Rudy lies in one player's game: one tile of one of the first three
 * guesses, the same every time it is asked.
 */
export function liePosition(wordId: number, userId: number, length: number): { guess: number; letter: number } {
  const hash = createHash('sha256').update(`${wordId}:${userId}`).digest()
  return { guess: hash[0] % 3, letter: hash[1] % length }
}

export function lieAbout(mark: LetterMark): LetterMark {
  return LIE[mark]
}

// The dictionary (an-array-of-english-words, MIT) is read the first time a length
// is asked for, and only that length is kept: the server has little memory.
const dictionary = new Map<number, Set<string>>()

export function isDictionaryWord(word: string): boolean {
  let words = dictionary.get(word.length)
  if (!words) {
    // Read, not required, so the full list is not held in the module cache.
    const all = JSON.parse(readFileSync(require.resolve('an-array-of-english-words'), 'utf-8')) as string[]
    words = new Set(all.filter((w) => w.length === word.length))
    dictionary.set(word.length, words)
  }
  return words.has(word)
}
