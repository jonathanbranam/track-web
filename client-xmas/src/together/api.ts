import type { PresentRef } from '../player/api'

export interface TogetherPerson {
  /** Null for gifts with no recipient. */
  name: string | null
  /** Null when there is nobody to press Ready: the dogs, Everyone, no recipient. */
  ready: boolean | null
  gifts: Omit<PresentRef, 'recipient'>[]
}

/** A set being opened together, as the Terminal has it (src/utils/xmasOpenTogether.ts). */
export interface Together {
  id: number
  stage: 'finding' | 'countdown' | 'open'
  /** Until OPEN, only in the countdown: more than 5000 is still "get ready". */
  msLeft: number | null
  people: TogetherPerson[]
}

/** And as a phone has it. */
export interface MyTogether extends Together {
  people: (TogetherPerson & { mine: boolean })[]
  /** `ready` is null for someone with no gift in the set. */
  me: { ready: boolean | null; canStart: boolean; canCancel: boolean }
}

export type Press = 'ready' | 'start' | 'cancel'

async function ask(path: string, viewAs: number | undefined, method = 'GET'): Promise<MyTogether | null> {
  const res = await fetch(`/api/xmas/presents${path}${viewAs === undefined ? '' : `?viewAs=${viewAs}`}`, {
    method,
    credentials: 'include',
    // One that hangs must not hold up the next.
    signal: AbortSignal.timeout(8000),
  })
  const body = (await res.json().catch(() => ({}))) as { event?: MyTogether | null; error?: string }
  if (!res.ok) throw new Error(body.error ?? `Request failed (${res.status})`)
  return body.event ?? null
}

/** The set being opened together now, or null. */
export const getTogether = (viewAs?: number) => ask('/together', viewAs)
export const beginTogether = (boxId: string, viewAs?: number) => ask(`/box/${encodeURIComponent(boxId)}/together`, viewAs, 'POST')
export const pressTogether = (id: number, press: Press, viewAs?: number) => ask(`/together/${id}/${press}`, viewAs, 'POST')
