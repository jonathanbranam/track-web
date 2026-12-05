export interface ConnSummary {
  id: number
  guesses: number
  solved: boolean
  failed: boolean
  playable: boolean
  hasClue: boolean
  newPuzzle: boolean
  newClue: boolean
  solvedBy: string[]
}

export interface ConnPuzzle {
  id: number
  /** The words not yet grouped. */
  tiles: string[]
  /** Only the groups this player has found. */
  found: { level: number; name: string; words: string[] }[]
  mistakes: number
  maxMistakes: number
  solved: boolean
  failed: boolean
  retryAt: string | null
  playable: boolean
  clue: string | null
  solvedBy: string[]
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
