import type { OrderItem } from './DragOrder'

export interface TagOrder {
  id: number
  total: number
  found: number
  /** The ones found, in the order to start from; once solved, the right order. */
  items: OrderItem[]
  solved: boolean
  /** The story puzzle this order solved, for its page. */
  puzzleId: number | null
  speaker: string
  message: string | null
  /** Seconds to wait after wrong orders. */
  retryIn: number | null
}

export interface Sent {
  /** Null when it was not looked at: still waiting. */
  correct: boolean | null
  taunt?: string
  order: TagOrder
}

async function request<T>(id: string, viewAs?: number, body?: unknown): Promise<T> {
  const res = await fetch(`/api/xmas/game/order/${encodeURIComponent(id)}${viewAs === undefined ? '' : `?viewAs=${viewAs}`}`, {
    method: body === undefined ? 'GET' : 'POST',
    credentials: 'include',
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const data = await res.json().catch(() => ({}))
  if (res.status === 429 && data.order) return { ...data, correct: null } as T
  if (res.status === 404) return null as T
  if (!res.ok) throw new Error(typeof data.error === 'string' ? data.error : `Request failed (${res.status})`)
  return data as T
}

export const getOrder = (id: string, viewAs?: number) => request<TagOrder | null>(id, viewAs)
export const sendOrder = (id: string, order: string[], viewAs?: number) => request<Sent | null>(id, viewAs, { order })
