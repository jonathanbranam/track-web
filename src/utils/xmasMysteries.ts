// Story puzzles (openspec/specs/xmas-gifts, "Story puzzles"): where a clue goes.
import type { IXmasRepository, XmasClueRef } from '../repositories/interfaces'

export const clueKey = ({ source, id }: XmasClueRef) => `${source}:${id}`

/**
 * `linked`: clues of any story puzzle. `moved`: those no longer among the
 * player's open clues, because they have solved every puzzle the clue belongs to
 * or its present is marked opened. `shelved`: of the opened presents' clues,
 * those on no solved page of this player.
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
  const moved = new Set([...linked].filter((key) => !waiting.has(key)))
  const shelved = new Set<string>()
  for (const clue of openedPresentClues(xmasRepo)) {
    const key = clueKey({ source: 'hunt', id: clue.id })
    const after = clue.opensAfter?.id
    if (!moved.has(key) && !(after !== undefined && solved.has(after))) shelved.add(key)
    moved.add(key)
  }
  return { linked, moved, shelved }
}

/** The clues of presents marked opened. */
export function openedPresentClues(xmasRepo: IXmasRepository) {
  return xmasRepo.game.listClues().filter((c) => c.kind === 'gift' && xmasRepo.getGift(c.giftId!)?.openedAt)
}
