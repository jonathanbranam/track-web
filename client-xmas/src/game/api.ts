import type { Present } from '../player/api'
export interface GameClue {
  id: number
  kind: 'gift' | 'place' | 'step' | 'timed'
  state: 'answer' | 'unlocked'
  /** Set while the step is shown but takes no answer yet. */
  answerFrom: string | null
  /** Set during the wait after wrong answers: when it ends, and the seconds left. */
  retryAt: string | null
  retryIn: number | null
  prompt: string | null
  /** The player's own typed answers to a step, oldest first. */
  tried: string[]
  text: string | null
  /** The wrapping paper of a box that may now be opened. */
  openBox: string | null
  isNew: boolean
}

/** One clue the player has received, from any source. */
export interface ReceivedClue {
  source: 'word' | 'connections' | 'snowflake' | 'hunt' | 'tag'
  id: number
  label: string
  receivedAt: string
  prompt: string | null
  /** Only for what the player solved. */
  answer: string | null
  /** A solved step: the player's own typed answers. */
  tried?: string[]
  text: string | null
  openBox: string | null
  /** The page it came from. */
  link: string | null
  used: boolean
  isNew: boolean
}

/** A story puzzle this player has solved. */
export interface Solved {
  id: number
  name: string
  solvedAt: string
  /** Other family members, earliest first. */
  alsoSolvedBy: string[]
}

/** A story puzzle open to this player and unsolved. */
export interface OpenPuzzle {
  number: number
  solvedBy: string[]
}

export interface SolvedPuzzle extends Omit<Solved, 'id'> {
  /** What solving it gave. */
  reward: ReceivedClue[]
  clues: ReceivedClue[]
  /** What their solve let them open, opened ones too. */
  presents: Present[]
}

export interface Game {
  /** `yours` is how many of `total` this player scanned themselves. */
  progress: { found: number; total: number; percent: number; yours: number; startPercent: number; started: boolean }
  /** The hunt's clues and open steps. */
  clues: GameClue[]
  /** Every clue received, newest first. */
  received: ReceivedClue[]
  openPuzzles: OpenPuzzle[]
  /** Things to put in order, begun and not solved. */
  orders: { id: number; found: number; total: number }[]
  /** Newest first. */
  solved: Solved[]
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
  if (res.status === 429 && data.game) return { ...data, correct: null } as T
  if (!res.ok) throw new Error(typeof data.error === 'string' ? data.error : `Request failed (${res.status})`)
  return data as T
}

export const getGame = (viewAs?: number) => request<Game>('', viewAs)
export const markGameSeen = (viewAs?: number) => request<{ ok: boolean }>('/seen', viewAs, {})
/** `correct` is null when the answer was refused because of a wait; the game then shows the wait. */
export const sendAnswer = (id: number, answer: string, viewAs?: number) =>
  request<{ correct: boolean | null; game: Game }>(`/clues/${id}/answer`, viewAs, { answer })

export async function getSolved(id: string, viewAs?: number): Promise<SolvedPuzzle> {
  const res = await fetch(`/api/xmas/solved/${encodeURIComponent(id)}${viewAs === undefined ? '' : `?viewAs=${viewAs}`}`, {
    credentials: 'include',
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(typeof data.error === 'string' ? data.error : `Request failed (${res.status})`)
  return data as SolvedPuzzle
}
