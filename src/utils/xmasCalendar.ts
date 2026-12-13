// Dates of the players' advent calendar. All are Eastern YYYY-MM-DD, which compare as strings.

export const XMAS_CALENDAR_START = '2026-12-13'
export const XMAS_CALENDAR_END = '2026-12-25'
/** The earliest start the admin can set, so the grid stays a reasonable size. */
export const XMAS_CALENDAR_MIN_START = '2026-11-01'

const DAY_MS = 24 * 60 * 60_000
const at = (date: string) => Date.parse(`${date}T00:00:00Z`)

export const daysBetween = (from: string, to: string) => Math.round((at(to) - at(from)) / DAY_MS)

/** Every date from `start` to `end`, both included. */
export const datesFrom = (start: string, end: string): string[] =>
  Array.from({ length: daysBetween(start, end) + 1 }, (_, i) => new Date(at(start) + i * DAY_MS).toISOString().slice(0, 10))

/** A real calendar date the admin may start on. */
export const isCalendarStart = (date: string) =>
  date >= XMAS_CALENDAR_MIN_START &&
  date <= XMAS_CALENDAR_END &&
  !Number.isNaN(at(date)) &&
  new Date(at(date)).toISOString().slice(0, 10) === date
