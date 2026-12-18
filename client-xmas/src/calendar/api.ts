export type DayState = 'future' | 'empty' | 'untouched' | 'partial' | 'done'

export interface CalendarDay {
  date: string
  state: DayState
}

export interface Calendar {
  today: string
  daysLeft: number
  days: CalendarDay[]
}

export type ItemStatus = 'new' | 'started' | 'done'

export type DayItem = { status: ItemStatus } & (
  | { kind: 'word' | 'clue' | 'snowflake' }
  | { kind: 'connections'; id: number; part: number | null }
)

async function request<T>(path: string, viewAs?: number): Promise<T> {
  const res = await fetch(`/api/xmas/calendar${path}${viewAs === undefined ? '' : `?viewAs=${viewAs}`}`, { credentials: 'include' })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(typeof data.error === 'string' ? data.error : `Request failed (${res.status})`)
  return data as T
}

export const getCalendar = (viewAs?: number) => request<Calendar>('', viewAs)
export const getDay = (date: string, viewAs?: number) =>
  request<{ date: string; items: DayItem[] }>(`/${encodeURIComponent(date)}`, viewAs)
