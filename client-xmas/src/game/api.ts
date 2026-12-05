export interface GameClue {
  id: number
  kind: 'gift' | 'place' | 'step' | 'timed'
  state: 'answer' | 'unlocked'
  prompt: string | null
  text: string | null
  /** The wrapping paper of a box that may now be opened. */
  openBox: string | null
  isNew: boolean
}

export interface Game {
  progress: { found: number; total: number; percent: number; startPercent: number; started: boolean }
  clues: GameClue[]
  leaderboard: {
    players: { name: string; scans: number; firsts: number }[]
    familyScans: number
    firsts: { number: number; name: string; at: string }[]
  }
}

async function request<T>(path: string, viewAs?: number, body?: unknown): Promise<T> {
  const res = await fetch(`/api/xmas/game${path}${viewAs === undefined ? '' : `?viewAs=${viewAs}`}`, {
    method: body === undefined ? 'GET' : 'POST',
    credentials: 'include',
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(typeof data.error === 'string' ? data.error : `Request failed (${res.status})`)
  return data as T
}

export const getGame = (viewAs?: number) => request<Game>('', viewAs)
export const markGameSeen = (viewAs?: number) => request<{ ok: boolean }>('/seen', viewAs, {})
export const sendAnswer = (id: number, answer: string, viewAs?: number) =>
  request<{ correct: boolean; game: Game }>(`/clues/${id}/answer`, viewAs, { answer })
