// Whose turn it is to switch the finale's TV from a phone. A player who shows
// something holds the TV for a while, whatever they switch it to; then anyone
// else may take it for a while, and after that anyone. The Remote is never asked.

/** How long the holder alone may switch the TV. */
export const HOLD_MS = 30_000
/** And how long after that only the others can start a hold of their own. */
export const OPEN_MS = 30_000

export interface TvHold {
  userId: number
  /** When it began, ISO 8601 UTC. */
  at: string
  /** What was on: a new step, or anything solved, makes it another and ends the hold. */
  scene: string
}

export interface TvAsk {
  /** Null for the Remote. */
  userId: number | null
  /** Shows a system, not the machine: only that starts a hold. */
  show: boolean
  now: number
  scene: string
}

const age = (hold: TvHold | null, scene: string, now: number) =>
  hold && hold.scene === scene ? now - Date.parse(hold.at) : Infinity

/** Whether this press may switch the TV, and the hold as it then stands. */
export function askTv(hold: TvHold | null, { userId, show, now, scene }: TvAsk): { allowed: boolean; hold: TvHold | null } {
  const since = age(hold, scene, now)
  const standing = since < HOLD_MS + OPEN_MS ? hold : null
  if (userId === null) return { allowed: true, hold: standing }
  // The holder's own presses neither restart nor end it, in either half.
  if (standing?.userId === userId) return { allowed: true, hold: standing }
  if (standing && since < HOLD_MS) return { allowed: false, hold: standing }
  return { allowed: true, hold: show ? { userId, at: new Date(now).toISOString(), scene } : standing }
}

/** What one player is to be told of the hold: nothing once it does not bind them. */
export function holdFor(hold: TvHold | null, userId: number, now: number, scene: string) {
  const since = age(hold, scene, now)
  if (since >= HOLD_MS + OPEN_MS) return null
  const mine = hold!.userId === userId
  if (since < HOLD_MS) return { mine, userId: hold!.userId, open: false, seconds: Math.ceil((HOLD_MS - since) / 1000) }
  return mine ? { mine, userId, open: true, seconds: Math.ceil((HOLD_MS + OPEN_MS - since) / 1000) } : null
}

/** For the TV's bar: what is left of the holder's own time, or null. */
export function holdBar(hold: TvHold | null, now: number, scene: string): { at: string; ms: number } | null {
  const since = age(hold, scene, now)
  return since < HOLD_MS ? { at: hold!.at, ms: HOLD_MS - since } : null
}
