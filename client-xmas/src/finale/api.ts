import type { Theme } from '../theme'

export type Kind = 'message' | 'roll-call' | 'quiz' | 'how-well' | 'scan-order' | 'scan-together' | 'first-scan' | 'puzzle'

/** What the TV is told of the finale (src/routes/xmasFinalePlay.ts). */
export type TvFinale =
  | { screen: 'begun' | 'board' }
  | { screen: 'game'; kind: Kind; title: string; solved: boolean; data: unknown }

/** The Terminal's answer while the finale has the screen. */
export interface TvScreen {
  theme: Theme
  stage: 1 | 2 | 3 | 4
  systemName: string
  finale: TvFinale
}

/** What this player's phone can do now. */
export type PlayView =
  | { screen: 'watch' }
  | { screen: 'game'; gameId: number; run: string; step: number; kind: Kind; title: string; solved: boolean; data: unknown }

/** Null when there is no such page: the finale is off, or the caller doesn't play. */
export async function getPlay(): Promise<PlayView | null> {
  const res = await fetch('/api/xmas/play', { credentials: 'include', signal: AbortSignal.timeout(8000) })
  if (res.status === 404) return null
  if (!res.ok) throw new Error(`Request failed (${res.status})`)
  return (await res.json()) as PlayView
}

export async function sendAction(view: Extract<PlayView, { screen: 'game' }>, value: string): Promise<void> {
  const { gameId, run, step } = view
  const res = await fetch('/api/xmas/play', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ gameId, run, step, value }),
    signal: AbortSignal.timeout(8000),
  })
  // 404: the finale was switched off, which the next poll finds.
  if (!res.ok && res.status !== 404) throw new Error(`Request failed (${res.status})`)
}

/** What a tag's page is told while the finale is on. */
export type TagScan =
  | { counted: false }
  | { counted: true; result: 'right' | 'wrong' | 'repeat' | 'found'; game: Extract<PlayView, { screen: 'game' }> | { screen: 'watch' } }

export async function scanTag(publicId: string): Promise<TagScan> {
  const res = await fetch('/api/xmas/play/scan', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ publicId }),
    signal: AbortSignal.timeout(8000),
  })
  // Switched off since the page was asked for.
  if (res.status === 404) return { counted: false }
  if (!res.ok) throw new Error(`Request failed (${res.status})`)
  return (await res.json()) as TagScan
}
