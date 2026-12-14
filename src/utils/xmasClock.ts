// The xmas site's "now". Every read of the current date that decides what a
// player sees goes through here, so a fake "today" set in development applies to
// all of them alike (openspec/specs/xmas-gifts). Timestamps that are stored, and
// short timers compared with them, stay on the real clock.
import { formatInTimeZone, fromZonedTime } from 'date-fns-tz'
import type { IXmasRepository } from '../repositories/interfaces'
import { env } from '../env'

const ZONE = 'America/New_York'

/** The fake Eastern date in force. Always null outside development, whatever is stored. */
export function fakeToday(repo: IXmasRepository): string | null {
  return env.isDev ? repo.devToday.get() : null
}

/** Now; under a fake today, the real Eastern time of day on that date. */
export function xmasNow(repo: IXmasRepository): Date {
  const real = new Date()
  const date = fakeToday(repo)
  return date ? fromZonedTime(`${date}T${formatInTimeZone(real, ZONE, 'HH:mm:ss.SSS')}`, ZONE) : real
}
