import type { CalendarDay, DayItem } from './api'

const weekday = (date: string) => new Date(`${date}T12:00:00Z`).getUTCDay()

/** The days as Sunday-to-Saturday rows, with null for the blanks before the first and after the last. */
export function calendarCells<T extends { date: string }>(days: T[]): (T | null)[] {
  if (days.length === 0) return []
  const blanks = (length: number): null[] => Array.from({ length }, () => null)
  return [...blanks(weekday(days[0].date)), ...days, ...blanks(6 - weekday(days[days.length - 1].date))]
}

/** Whether a day has something to open. */
export const hasDayPage = ({ state }: CalendarDay) => state === 'untouched' || state === 'partial' || state === 'done'

export const countdown = (daysLeft: number) =>
  daysLeft === 0 ? 'Merry Christmas!' : `${daysLeft} ${daysLeft === 1 ? 'day' : 'days'} until Christmas`

export function itemLink(item: DayItem, date: string): { to: string; name: string } {
  if (item.kind === 'word') return { to: `/words/${date}`, name: "Rudy's password" }
  // Numbered like the grid's name when its day has several (see the server's gridNames).
  if (item.kind === 'snowflake') return { to: `/snowflake/${date}`, name: "Rudy's Snowflake" }
  if (item.kind === 'connections') {
    return { to: `/connections/${item.id}`, name: `Rudy's files (Connections)${item.part ? ` (${item.part})` : ''}` }
  }
  // Clues have no page of their own.
  return { to: '/hunt', name: 'A clue' }
}
