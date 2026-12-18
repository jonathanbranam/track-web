import type { Mark, WordTaunts } from './logic'

export interface PuzzleSummary {
  date: string
  length: number
  tries: number
  solved: boolean
  over: boolean
  playable: boolean
  hasClue: boolean
  newPuzzle: boolean
  newClue: boolean
  solvedBy: string[]
}

export interface Puzzle {
  date: string
  length: number
  maxGuesses: number
  /** `lied` is the tile Rudy lied about, told once the game is over. */
  guesses: { guess: string; marks: Mark[]; lied: number | null }[]
  solved: boolean
  over: boolean
  playable: boolean
  rudyMayLie: boolean
  clue: string | null
  solvedBy: string[]
  taunts: WordTaunts
}

const url = (path: string, viewAs?: number) =>
  `/api/xmas${path}${viewAs === undefined ? '' : `?viewAs=${viewAs}`}`

async function request<T>(path: string, viewAs?: number, body?: unknown): Promise<T> {
  const res = await fetch(url(path, viewAs), {
    method: body === undefined ? 'GET' : 'POST',
    credentials: 'include',
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(typeof data.error === 'string' ? data.error : `Request failed (${res.status})`)
  return data as T
}

export const wordList = (viewAs?: number) => request<{ today: string; puzzles: PuzzleSummary[] }>('/words', viewAs)

export const getPuzzle = async (date: string, viewAs?: number) =>
  (await request<{ puzzle: Puzzle }>(`/words/${encodeURIComponent(date)}`, viewAs)).puzzle

export const sendGuess = async (date: string, guess: string, viewAs?: number) =>
  (await request<{ puzzle: Puzzle }>(`/words/${encodeURIComponent(date)}/guesses`, viewAs, { guess })).puzzle

/** What the game page plays against. */
export interface WordPlay {
  load: () => Promise<Puzzle>
  guess: (guess: string) => Promise<Puzzle>
  /** Absent where a failed game cannot be started over (View As, a trial). */
  retry?: () => Promise<Puzzle>
}

export const livePlay = (date: string, viewAs?: number): WordPlay => ({
  load: () => getPuzzle(date, viewAs),
  guess: (guess) => sendGuess(date, guess, viewAs),
  retry:
    viewAs === undefined
      ? async () => (await request<{ puzzle: Puzzle }>(`/words/${encodeURIComponent(date)}/retry`, undefined, {})).puzzle
      : undefined,
})

/** The admin's trial: the guesses live here only, and the server writes nothing. */
export function trialPlay(date: string): WordPlay {
  let made: string[] = []
  const play = async (guesses: string[]) => {
    const path = `/admin/words/${encodeURIComponent(date)}/trial`
    const { puzzle } = await request<{ puzzle: Puzzle }>(path, undefined, { guesses })
    made = guesses
    return puzzle
  }
  return { load: () => play([]), guess: (guess) => play([...made, guess]) }
}

/** Tracking only, so a failure is ignored. The server records nothing for a non-player. */
export const recordVisit = (opened: boolean) => {
  request('/visits', undefined, { opened }).catch(() => {})
}
