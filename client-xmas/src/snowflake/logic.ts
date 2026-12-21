import type { SnowResult } from './api'

/** What to say about an entry that was not taken. */
export function refusal(result: SnowResult, centre: string): string {
  if (result === 'short') return 'Too short: 4 letters or more.'
  if (result === 'letters') return 'Only these seven letters.'
  if (result === 'centre') return `Every word needs the center letter, ${centre.toUpperCase()}.`
  if (result === 'found') return 'You already found that one.'
  return 'Not a word I know.'
}

/** Whether Rudy's own idle shuffle runs: only on an unsolved game, and never in easier mode. */
export const rudyShuffles = (p: { solved: boolean; easier: boolean }) => !p.solved && !p.easier

export function shuffled<T>(items: T[], random = Math.random): T[] {
  const out = [...items]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}
