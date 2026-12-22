// The wait after a wrong answer: typed steps, tag puzzles to put in order and the
// finale's puzzle step all use this.

/** How long to wait after each wrong answer in a row, the last one repeating. */
export interface WaitTimes {
  seconds: number[]
  /** This long after the player's last answer the count starts over. */
  resetSeconds: number
}

// The settings. Change a wait here.
export const ANSWER_WAITS: WaitTimes = { seconds: [15, 30], resetSeconds: 2 * 60 }
export const FINALE_WAITS: WaitTimes = { seconds: [15, 30], resetSeconds: 2 * 60 }
/** A player in Easier mode, everywhere. */
export const EASIER_WAITS: WaitTimes = { seconds: [5], resetSeconds: 2 * 60 }

export const waitTimes = (easier: boolean, normal: WaitTimes = ANSWER_WAITS) => (easier ? EASIER_WAITS : normal)

/**
 * When a player's wait ends (ms), or null when they may answer. `tries` are their
 * stored answers, oldest first; `wrong` is false for one with nothing to compare.
 * One stamped after `now` (a dev clock set back) doesn't count at all.
 */
export function waitEndsAt(tries: { at: string; wrong: boolean }[], times: WaitTimes, now: number): number | null {
  let count = 0
  let last = -Infinity
  let until = 0
  for (const t of tries) {
    const at = Date.parse(t.at)
    if (at > now) continue
    if (at - last >= times.resetSeconds * 1000) count = 0
    last = at
    if (!t.wrong) continue
    until = at + times.seconds[Math.min(count++, times.seconds.length - 1)] * 1000
  }
  return until > now ? until : null
}
