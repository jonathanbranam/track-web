// The xmas site's day boundary, in one place (openspec/specs/xmas-gifts): a date
// begins at 6 AM by the Eastern clock and runs to 5:59 the next morning. The
// time app's 4 AM day (utils/date) is its own.
import { formatInTimeZone, fromZonedTime } from 'date-fns-tz'

const ZONE = 'America/New_York'
const DAY_START = '06:00'

/** The 'YYYY-MM-DD' some days after (or, negative, before) another. */
export const addDays = (date: string, days: number): string =>
  new Date(Date.parse(`${date}T00:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10)

/** The xmas date an instant belongs to. */
export function xmasDate(at: Date = new Date()): string {
  const date = formatInTimeZone(at, ZONE, 'yyyy-MM-dd')
  return formatInTimeZone(at, ZONE, 'HH:mm') < DAY_START ? addDays(date, -1) : date
}

/** When an xmas date begins, as ISO 8601 UTC. */
export const xmasDayStart = (date: string): string => fromZonedTime(`${date}T${DAY_START}:00`, ZONE).toISOString()

/** The instant 'HH:mm' Eastern names within an xmas date: before 6 AM is the next calendar morning. */
export const xmasInstant = (date: string, time: string): Date =>
  fromZonedTime(`${time < DAY_START ? addDays(date, 1) : date}T${time}:00`, ZONE)

/** The Eastern time of day of an instant, as 'HH:mm'. */
export const easternClock = (at: Date): string => formatInTimeZone(at, ZONE, 'HH:mm')

/** The instant with this Eastern time of day that falls on an xmas date. */
export function atTimeOfDay(date: string, time: Date): Date {
  const clock = formatInTimeZone(time, ZONE, 'HH:mm:ss.SSS')
  return fromZonedTime(`${clock < DAY_START ? addDays(date, 1) : date}T${clock}`, ZONE)
}
