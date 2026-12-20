import type { ReceivedClue } from '../game/api'

/** A clue that opens only once every player has been here. */
export interface EveryoneStatus {
  scanned: string[]
  waiting: string[]
  /** Empty until it opens. */
  clues: { boxId: string; clue: ReceivedClue }[]
}

export interface ClueAnswer {
  result: 'early' | 'right' | 'wrong' | 'found'
  /** Who says it; absent when it is too early. */
  speaker?: string
  message: string
  /** For 'found': one of several to put in order. */
  order?: { id: number; found: number; total: number }
  everyone?: EveryoneStatus
}

/** Open a clue. Null when there is nothing at that ID. */
export async function openClue(publicId: string, viewAs?: number): Promise<ClueAnswer | null> {
  const query = viewAs === undefined ? '' : `?viewAs=${viewAs}`
  const res = await fetch(`/api/xmas/clue-tags/${encodeURIComponent(publicId)}${query}`, { method: 'POST', credentials: 'include' })
  if (res.status === 404) return null
  if (!res.ok) throw new Error(`Request failed (${res.status})`)
  return (await res.json()) as ClueAnswer
}

/** Who has been here by now; records no visit. */
export async function everyoneStatus(publicId: string, viewAs?: number): Promise<EveryoneStatus> {
  const query = viewAs === undefined ? '' : `?viewAs=${viewAs}`
  const res = await fetch(`/api/xmas/clue-tags/${encodeURIComponent(publicId)}/everyone${query}`, { method: 'POST', credentials: 'include' })
  if (!res.ok) throw new Error(`Request failed (${res.status})`)
  return (await res.json()) as EveryoneStatus
}
