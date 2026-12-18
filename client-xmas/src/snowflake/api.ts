export interface SnowPuzzle {
  date: string
  centre: string
  /** The six letters around it. */
  outer: string[]
  /** How many clue words there are. */
  total: number
  /** With no clue words, the score that solves it. */
  goal: number | null
  /** Only the words this player has found. */
  clueWords: string[]
  bonusWords: string[]
  blizzards: string[]
  score: number
  solved: boolean
  unlock: string | null
  /** Lengths of the clue words still to find, once asked for. */
  hint: number[] | null
  taunts: { wrong: string[]; solved: string[] }
  solvedBy: string[]
  /** Easier mode: nothing shuffles by itself. */
  easier: boolean
}

export type SnowResult = 'clue' | 'bonus' | 'short' | 'letters' | 'centre' | 'found' | 'unknown'

export interface SnowSummary {
  date: string
  found: number
  total: number
  score: number
  goal: number | null
  started: boolean
  solved: boolean
  newPuzzle: boolean
  newClue: boolean
}

async function request<T>(url: string, body?: unknown): Promise<T> {
  const res = await fetch(url, {
    method: body === undefined ? 'GET' : 'POST',
    credentials: 'include',
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(typeof data.error === 'string' ? data.error : `Request failed (${res.status})`)
  return data as T
}

const url = (path: string, viewAs?: number) => `/api/xmas/snowflakes${path}${viewAs === undefined ? '' : `?viewAs=${viewAs}`}`

export const snowList = (viewAs?: number) => request<{ puzzles: SnowSummary[] }>(url('', viewAs))

/** What the game page plays against. */
export interface SnowPlay {
  load: () => Promise<SnowPuzzle>
  send: (word: string) => Promise<{ result: SnowResult; puzzle: SnowPuzzle }>
  hint: () => Promise<SnowPuzzle>
}

export const livePlay = (date: string, viewAs?: number): SnowPlay => {
  const path = `/${encodeURIComponent(date)}`
  return {
    load: async () => (await request<{ puzzle: SnowPuzzle }>(url(path, viewAs))).puzzle,
    send: (word) => request(url(`${path}/guesses`, viewAs), { word }),
    hint: async () => (await request<{ puzzle: SnowPuzzle }>(url(`${path}/hint`, viewAs), {})).puzzle,
  }
}

/** The admin's trial: the entries live here only, and the server writes nothing. */
export function trialPlay(date: string): SnowPlay {
  let words: string[] = []
  let hinted = false
  const play = async (next: string[], hint: boolean) => {
    const data = await request<{ result: SnowResult; puzzle: SnowPuzzle }>(
      `/api/xmas/admin/snowflakes/${encodeURIComponent(date)}/trial`,
      { words: next, hint }
    )
    words = next
    hinted = hint
    return data
  }
  return {
    load: async () => (await play([], false)).puzzle,
    send: (word) => play([...words, word], hinted),
    hint: async () => (await play(words, true)).puzzle,
  }
}
