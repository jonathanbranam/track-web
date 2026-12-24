import type { Kind } from './api'

export type Status = 'not-played' | 'running' | 'solved' | 'ended-early' | 'skipped'

export interface RemoteGame {
  id: number
  kind: Kind
  title: string
  text: string
  /** Whether this kind has screens yet. */
  playable: boolean
  /** The systems this game repairs. */
  systems: string[]
  restoreSystem: boolean
  /** False for a game that is just for fun: no part of the restore progress. */
  counts: boolean
  status: Status
  step: number | null
}

export interface RemoteView {
  on: boolean
  currentGameId: number | null
  nextGameId: number | null
  /**
   * The step on the screen is solved: what comes next, and in how many seconds it
   * starts by itself (null when it waits for Next).
   */
  after: null | { done: string; next: string | null; seconds: number | null }
  /** Starting everything over turns the system restore off again. */
  restoredByFinale: boolean
  screen: 'off' | 'begun' | 'restore' | 'board' | 'game'
  /** What the family's screens show of the system restore. */
  restorePercent: number
  games: RemoteGame[]
  /** The test mode the family has, if any, and whether it is on the TV. */
  test: null | { title: string; up: boolean }
  /** Every picture reached, and the one on the TV. */
  pictures: { gameId: number; title: string; symbol: string; system?: string; v: string; shown: boolean }[]
  picture: { gameId: number; symbol: string } | null
  /** A pick waits for a repair animation or story screen. */
  tvWaiting: boolean
  /** The repair animation the TV is playing. */
  repair: { gameId: number; symbol: string; system?: string } | null
  /** The game on the screen is getting ready: who is still missing. */
  ready: null | { waiting: string[] }
  /** A scan-in-order game on the screen; `next` is the admin's label. */
  scan: null | { right: number; total: number; tries: number; next: string | null; decoys: string[] }
  /** A first-scan game on the screen. `number` is 0 before the first round. */
  first: null | {
    number: number
    total: number
    phase: 'ready' | 'open' | 'found' | 'skipped'
    winner: string | null
    clue: string | null
    hints: string[]
    nextHint: string | null
  }
  /** A puzzle step on the screen. */
  puzzle: null | {
    puzzles: {
      symbol: string
      system: string | null
      /** Symbols it still waits on. */
      waiting: string[]
      solved: boolean
      by: string | null
      solve: 'answer' | 'scan' | 'test' | 'remote'
      clue: string
      hints: string[]
      /** Every written hint, sent or not; `hints` are those sent, as sent. */
      written: { text: string; sent: boolean }[]
    }[]
    /** Every typed answer, newest first. */
    attempts: { symbol: string; answer: string; right: boolean; name: string | null }[]
  }
  /** A scan-together game on the screen. */
  together: null | {
    limit: number
    /** Null until this try's first scan. */
    secondsLeft: number | null
    tries: number
    players: { userId: number; name: string; in: boolean; excused: boolean }[]
  }
  /** Where the running game on the screen is, for a kind played in steps. */
  round: null | {
    phase: 'pick' | 'answer' | 'guess' | 'reveal' | 'final'
    number: number
    total: number
    /** Who has still to answer. */
    waiting: string[]
    endsAt: string | null
  }
}

export async function remoteRequest<T = unknown>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const res = await fetch(`/api/xmas/admin${path}`, {
    method,
    credentials: 'include',
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(8000),
  })
  const answer = (await res.json().catch(() => ({}))) as { error?: unknown }
  if (!res.ok) throw new Error(typeof answer.error === 'string' ? answer.error : `Request failed (${res.status})`)
  return answer as T
}
