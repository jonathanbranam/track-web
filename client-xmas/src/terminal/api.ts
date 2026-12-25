import type { TvScreen } from '../finale/api'
import type { Theme } from '../theme'
import type { Together } from '../together/api'

export interface Puzzle {
  kind: 'word' | 'connections' | 'snowflake'
  /** Which grid, when the day has several. */
  part: number | null
  /** First solver first. */
  solvers: string[]
}

/** Today's first and best solves of one game. */
export interface GameBest {
  kind: Puzzle['kind']
  part: number | null
  /** Null when nobody has solved it. */
  first: { name: string; at: string } | null
  /** Everyone who ties. `count`: password guesses, Connections wrong guesses, or Snowflake points. */
  best: { name: string; count: number; hints: number; retries: number }[]
}

/** A story puzzle's first solver, and their wrong tries before the solve. */
export interface FirstSolve {
  number: number
  name: string
  at: string
  wrong: number
}

export interface BoardDay {
  date: string
  state: 'future' | 'empty' | 'open'
  /** How many of the family have finished it. */
  done: number
}

export interface ShownPresent {
  name: string | null
  boxId: string
  paper: string | null
  size: 'S' | 'M' | 'L' | null
}

/** Someone's turn in present opening. */
export interface Turn {
  /** Null for presents with no recipient. */
  name: string | null
  /** They have already opened some in this round. */
  more: boolean
  /** What to open, in order: each one present, or a whole open-together set. */
  items: (ShownPresent & { waitsFor: ShownPresent | null })[][]
}

/** What the server tells the TV (src/routes/xmasTerminal.ts). */
export interface Board {
  /** Only while the finale is on and the board is asked for. */
  finale?: { screen: 'board' }
  phase: 'prelaunch' | 'live' | 'opening'
  theme: Theme
  stage: 1 | 2 | 3 | 4
  systemName: string
  today: string
  daysLeft: number
  players: { name: string; gifts: number }[]
  /** Presents still to open; only in present opening. */
  remaining: number | null
  /** Only in present opening: whose present is whose, never what it is. */
  opening?: {
    opened: number
    /** Every recipient, dogs and Everyone included; a null name is a present with none. */
    people: { name: string | null; left: number }[]
    /** The turns to come, the one now first. */
    next: Turn[]
    /** The open-together sets still to be opened: how many each person has in each. */
    together: { name: string | null; count: number }[][]
    /** The last opened, newest first. */
    latest: ShownPresent[]
  }
  /** Only while a set is being opened together, in present opening. */
  together?: Together
  /** Only while the games are on. */
  games: null | {
    familySize: number
    progress: { found: number; total: number; percent: number }
    calendar: BoardDay[]
    leaderboard: { name: string; games: number; gifts: number }[]
    puzzles: Puzzle[]
    best: GameBest[]
    clues: { found: number; latest: { name: string | null } | null; shared: string[] }
    /** Story puzzles unlocked for anyone, by number, and which each has solved. */
    storyPuzzles: { numbers: number[]; players: { name: string; solved: number[] }[] }
    /** Newest puzzle first; only those a player solved. */
    firstSolves: FirstSolve[]
    goodAiName: string
    lines: string[]
  }
}

/** Null when this browser may not see the board: no pass, or it was disconnected. */
export async function getBoard(preview: boolean): Promise<Board | TvScreen | null> {
  const res = await fetch(preview ? '/api/xmas/admin/terminal/board' : '/api/xmas/terminal', {
    credentials: 'include',
    // A request that hangs must count as unreachable.
    signal: AbortSignal.timeout(8000),
  })
  if (res.status === 401 || res.status === 403) return null
  if (!res.ok) throw new Error(`Request failed (${res.status})`)
  return (await res.json()) as Board | TvScreen
}

async function post<T>(path: string, body?: unknown): Promise<T> {
  const res = await fetch(`/api/xmas/terminal${path}`, {
    method: 'POST',
    credentials: 'include',
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(8000),
  })
  if (!res.ok) throw new Error(`Request failed (${res.status})`)
  return (await res.json()) as T
}

/** A code to show, and the secret this screen alone holds. */
export const startPairing = () => post<{ code: string; secret: string }>('/pair')
/** 'approved' comes with the pass cookie. */
export const claimPairing = (secret: string) => post<{ status: 'waiting' | 'approved' | 'gone' }>('/pair/claim', { secret })
