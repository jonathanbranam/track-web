/** Fisher-Yates; `random` is replaceable for tests. */
export function shuffle<T>(items: T[], random = Math.random): T[] {
  const out = [...items]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

/** The board's own order, kept as groups leave it; words new to it go last. */
export function keepOrder(order: string[], tiles: string[]): string[] {
  const kept = order.filter((w) => tiles.includes(w))
  return [...kept, ...tiles.filter((w) => !kept.includes(w))]
}

const NOISE = '#@$%&?!*/\\<>'

/** A word with about half its characters lost, for a moment's flicker. */
export function garble(word: string, random = Math.random): string {
  return [...word].map((c) => (random() < 0.5 ? NOISE[Math.floor(random() * NOISE.length)] : c)).join('')
}

/** Long words get smaller type so they stay on one tile. */
export function tileFontSize(word: string): string {
  const longest = Math.max(...word.split(/\s+/).map((part) => part.length))
  // A tile is about a quarter of the screen; capitals are about 0.7em wide.
  return `min(0.95rem, ${(34 / Math.max(longest, 1)).toFixed(2)}vw)`
}

/** Rudy's lines, as the server sends them with a puzzle. */
export interface ConnTaunts {
  /** By mistakes made: the first to the fourth. */
  mistakes: string[][]
  reorganizing: string[]
  solved: string[]
  failed: string[]
}

/** The set of lines for the latest mistake. */
export const grumbleSet = (taunts: ConnTaunts, mistakes: number) =>
  taunts.mistakes[Math.min(Math.max(mistakes, 1), taunts.mistakes.length) - 1]

/** Taps stay ignored this long after tiles stop moving. */
export const SETTLE_MS = 500

/**
 * Keeps a tap from landing on a tile that has just moved: `move` closes the board for a move
 * of that length, and `allows` also refuses a press that began before the board reopened.
 */
export function tapGuard() {
  let openAt = 0
  return {
    move(ms: number, now = Date.now()) {
      openAt = Math.max(openAt, now + ms + SETTLE_MS)
    },
    /** `pressedAt` is when the finger or button went down; a keyboard press has none. */
    allows(pressedAt?: number, now = Date.now()) {
      return now >= openAt && (pressedAt ?? now) >= openAt
    },
  }
}

/** Rudy waits this long after the last interaction, plus up to the spread. */
export const IDLE_MS = 35_000
export const IDLE_SPREAD_MS = 30_000
/** With no interaction for this long the player is away, and he stops. */
export const AWAY_MS = 180_000

/** Whether Rudy's own idle shuffle runs: only on a game in play, and never in easier mode. */
export const rudyShuffles = (p: { playable: boolean; solved: boolean; failed: boolean; easier: boolean }) =>
  p.playable && !p.solved && !p.failed && !p.easier

/**
 * Calls `act` from time to time while the player is there but not doing anything. `touch` on
 * every interaction and visibility change starts the wait again.
 */
export function idleShuffler(act: () => void, hidden: () => boolean, random = Math.random) {
  let timer: ReturnType<typeof setTimeout> | undefined
  let lastTouch = 0
  const arm = () => {
    timer = setTimeout(() => {
      if (hidden() || Date.now() - lastTouch >= AWAY_MS) return
      act()
      arm()
    }, IDLE_MS + random() * IDLE_SPREAD_MS)
  }
  const stop = () => clearTimeout(timer)
  const touch = () => {
    stop()
    if (hidden()) return
    lastTouch = Date.now()
    arm()
  }
  return { touch, stop }
}
