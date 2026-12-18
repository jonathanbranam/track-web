import type { Kind } from './api'

export type Status = 'not-played' | 'running' | 'solved' | 'ended-early' | 'skipped'

export interface RemoteGame {
  id: number
  kind: Kind
  title: string
  text: string
  /** Whether this kind has screens yet. */
  playable: boolean
  restoreSystem: boolean
  status: Status
}

export interface RemoteView {
  on: boolean
  currentGameId: number | null
  nextGameId: number | null
  screen: 'off' | 'begun' | 'board' | 'game'
  games: RemoteGame[]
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
