// Story puzzles (openspec/specs/xmas-gifts, "Story puzzles"): where a clue goes.
import type { IXmasRepository, XmasClueRef } from '../repositories/interfaces'

export const clueKey = ({ source, id }: XmasClueRef) => `${source}:${id}`

/**
 * `linked`: clues of any story puzzle. `moved`: those whose every puzzle this
 * player has solved, so they are no longer among the player's open clues.
 */
export function clueSorting(xmasRepo: IXmasRepository, userId: number) {
  const solved = new Set(
    xmasRepo.mysteries
      .listSolves()
      .filter((s) => s.userId === userId)
      .map((s) => s.mysteryId)
  )
  const linked = new Set<string>()
  const waiting = new Set<string>()
  for (const mystery of xmasRepo.mysteries.list()) {
    for (const clue of mystery.clues) {
      linked.add(clueKey(clue))
      if (!solved.has(mystery.id)) waiting.add(clueKey(clue))
    }
  }
  return { linked, moved: new Set([...linked].filter((key) => !waiting.has(key))) }
}
