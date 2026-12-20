// The finale's "system restore" progress (openspec/specs/xmas-gifts). The family
// sees a percentage, a band and lines: never the list of steps or how many there
// are.
import type { XmasFinaleGame } from '../repositories/interfaces'
import type { XmasTaunts } from './xmasTaunts'

/** 0 to 24, 25 to 49, 50 to 74, 75 to 99. 100 is the restored system. */
export type RestoreBand = 0 | 1 | 2 | 3

/**
 * Solved steps that count, out of all that count and aren't skipped. 100 only
 * once the system is restored, whatever the list says.
 */
export function restorePercent(games: XmasFinaleGame[], restored: boolean): number {
  if (restored) return 100
  const steps = games.filter((g) => g.counts && g.run?.status !== 'skipped')
  if (!steps.length) return 0
  const solved = steps.filter((g) => g.run?.status === 'solved').length
  return Math.min(99, Math.floor((100 * solved) / steps.length))
}

export const restoreBand = (percent: number) => Math.min(3, Math.floor(percent / 25)) as RestoreBand

/** Solved steps of any kind, the latest last. */
export const solvedSteps = (games: XmasFinaleGame[]) =>
  games.filter((g) => g.run?.status === 'solved').sort((a, b) => a.run!.finishedAt!.localeCompare(b.run!.finishedAt!))

/** One line each for the band: the same one until something else is solved. */
export function restoreLines(lines: XmasTaunts['restore'], band: RestoreBand, turn: number) {
  const pick = (set: string[]) => set[turn % set.length]
  return { elf: pick(lines.elf[band]), rudy: pick(lines.rudy[band]) }
}
