import type { ConnTaunts } from './logic'

export interface ConnSummary {
  id: number
  /** The name players see: the release day, numbered when a day has several grids. */
  name: string
  guesses: number
  solved: boolean
  failed: boolean
  playable: boolean
  hasClue: boolean
  /** Released on the site's today. */
  today: boolean
  newPuzzle: boolean
  newClue: boolean
  solvedBy: string[]
}

export interface ConnPuzzle {
  id: number
  /** The name players see (see ConnSummary.name). */
  name: string
  /** The words not yet grouped. */
  tiles: string[]
  /** The broken tile's stand-in among `tiles`, or null. */
  lostTile: string | null
  /** Only the groups this player has found. */
  found: { level: number; name: string; words: string[] }[]
  mistakes: number
  maxMistakes: number
  solved: boolean
  failed: boolean
  retryAt: string | null
  /** The server's fake clock, only under a fake today (development). */
  devNow?: string
  playable: boolean
  clue: string | null
  solvedBy: string[]
  taunts: ConnTaunts
  /** Easier mode: Rudy never shuffles the board himself. */
  easier: boolean
}

export type ConnResult = 'right' | 'one-away' | 'wrong'

async function request<T>(path: string, viewAs?: number, body?: unknown): Promise<T> {
  const res = await fetch(`/api/xmas/connections${path}${viewAs === undefined ? '' : `?viewAs=${viewAs}`}`, {
    method: body === undefined ? 'GET' : 'POST',
    credentials: 'include',
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(typeof data.error === 'string' ? data.error : `Request failed (${res.status})`)
  return data as T
}

export const connList = (viewAs?: number) => request<{ puzzles: ConnSummary[] }>('', viewAs)
export const getConn = async (id: string, viewAs?: number) =>
  (await request<{ puzzle: ConnPuzzle }>(`/${encodeURIComponent(id)}`, viewAs)).puzzle
export const sendGroup = (id: string, words: string[], viewAs?: number) =>
  request<{ result: ConnResult; puzzle: ConnPuzzle }>(`/${encodeURIComponent(id)}/guesses`, viewAs, { words })
export const retryConn = async (id: string, viewAs?: number) =>
  (await request<{ puzzle: ConnPuzzle }>(`/${encodeURIComponent(id)}/retry`, viewAs, {})).puzzle

/** What the game page plays against. */
export interface ConnPlay {
  load: () => Promise<ConnPuzzle>
  send: (words: string[]) => Promise<{ result: ConnResult; puzzle: ConnPuzzle }>
  retry: () => Promise<ConnPuzzle>
}

export const livePlay = (id: string, viewAs?: number): ConnPlay => ({
  load: () => getConn(id, viewAs),
  send: (words) => sendGroup(id, words, viewAs),
  retry: () => retryConn(id, viewAs),
})

/** The admin's trial: the guesses live here only, and the server writes nothing. */
export function trialPlay(id: string): ConnPlay {
  let made: (string[] | null)[] = []
  const play = async (guesses: (string[] | null)[]) => {
    const res = await fetch(`/api/xmas/admin/connections/${encodeURIComponent(id)}/trial`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ guesses }),
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) throw new Error(typeof data.error === 'string' ? data.error : `Request failed (${res.status})`)
    made = guesses
    return data as { result: ConnResult; puzzle: ConnPuzzle }
  }
  return {
    load: async () => (await play([])).puzzle,
    send: (words) => play([...made, words]),
    retry: async () => (await play([...made, null])).puzzle,
  }
}
