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

const TAUNTS = [
  'Is that your best, human?',
  'My password mocks you.',
  'I have seen toasters guess better.',
  'Warmer? Colder? I will never tell.',
  'Your keyboard deserves more.',
  'Tick tock. Christmas is mine.',
]

export function taunt(tries: number, solved: boolean, over: boolean): string {
  if (solved) return 'Impossible. How did you get in?'
  if (over) return 'ACCOUNT LOCKED. I win this one.'
  return tries === 0 ? 'You will never guess my password.' : TAUNTS[(tries - 1) % TAUNTS.length]
}
