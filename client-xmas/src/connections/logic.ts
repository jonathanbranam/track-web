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

const GRUMBLES = [
  'WRONG. My filing system is flawless.',
  'Those do not belong together. Like you and victory.',
  'Access denied. Try thinking.',
  'ERROR: human logic detected.',
]

export const grumble = (mistakes: number) => GRUMBLES[(Math.max(mistakes, 1) - 1) % GRUMBLES.length]
