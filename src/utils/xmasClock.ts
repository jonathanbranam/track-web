// The xmas site's "now". Every read of the current date that decides what a
// player sees goes through here, and so does the stamp on what a player does, so
// a fake "today" set in development applies to all of them alike
// (openspec/specs/xmas-gifts). Sessions, short timers and the admin's edit times
// stay on the real clock.
import type { IXmasRepository, XmasDevToday } from '../repositories/interfaces'
import { env } from '../env'
import { atTimeOfDay, easternClock, xmasDate } from './xmasDay'

// Always null outside development, whatever is stored.
const faked = (repo: IXmasRepository): XmasDevToday | null => (env.isDev ? repo.devToday.get() : null)

const clockOf = (fake: XmasDevToday | null): Date => {
  const real = new Date()
  if (!fake) return real
  return fake.offsetMs === null ? atTimeOfDay(fake.date, real) : new Date(real.getTime() + fake.offsetMs)
}

/**
 * Now. Under a fake today: the real Eastern time of day within that xmas day, or
 * with a time set, a clock running on from it.
 */
export const xmasNow = (repo: IXmasRepository): Date => clockOf(faked(repo))

/** The fake xmas date the clock is on (a set time can run past it), or null. */
export function fakeToday(repo: IXmasRepository): string | null {
  const fake = faked(repo)
  return fake && xmasDate(clockOf(fake))
}

/** The fake clock's Eastern 'HH:mm' when a time was set, else null. */
export function fakeTime(repo: IXmasRepository): string | null {
  const fake = faked(repo)
  return fake?.time ? easternClock(clockOf(fake)) : null
}
