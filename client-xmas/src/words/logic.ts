export type Mark = 'hit' | 'near' | 'miss'

const RANK: Record<Mark, number> = { miss: 0, near: 1, hit: 2 }

/** Each used letter's best mark so far, for the on-screen keyboard. */
export function letterMarks(rows: { guess: string; marks: Mark[] }[]): Record<string, Mark> {
  const best: Record<string, Mark> = {}
  for (const { guess, marks } of rows) {
    marks.forEach((mark, i) => {
      const letter = guess[i]
      if (!best[letter] || RANK[mark] > RANK[best[letter]]) best[letter] = mark
    })
  }
  return best
}

/** '2026-12-10' as 'Thu, Dec 10', the same in every time zone. */
export function puzzleDay(date: string): string {
  return new Date(`${date}T12:00:00Z`).toLocaleDateString('en-US', {
    timeZone: 'UTC',
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })
}

/** Rudy's lines, as the server sends them with a puzzle. */
export interface WordTaunts {
  /** By guesses used: before the first, then after 1 to 5. */
  levels: string[][]
  solved: string[]
  locked: string[]
}

/** The set of lines for where the game stands. */
export function tauntSet(taunts: WordTaunts, tries: number, solved: boolean, over: boolean): string[] {
  if (solved) return taunts.solved
  if (over) return taunts.locked
  return taunts.levels[Math.min(tries, taunts.levels.length - 1)]
}
