// Tag puzzles (openspec/specs/xmas-gifts, "Tag puzzles").
import type { XmasTagPuzzle } from '../repositories/interfaces'
import { easternTime } from './xmasGame'

export const TOO_EARLY = "You haven't unlocked this yet. Try again later."

/**
 * Whether a puzzle is open for this player: the one place that decides it.
 * Today only the launch time does; the player is here for puzzles that will
 * also wait for something of theirs.
 */
export function isTagPuzzleOpen(puzzle: Pick<XmasTagPuzzle, 'launchAt'>, _userId: number, now: Date): boolean {
  return now.toISOString() >= easternTime(puzzle.launchAt)
}

/** What a tag says, with a plain line for one whose message is not written yet. */
export const tagMessage = ({ message, correct }: { message: string; correct: boolean }) =>
  message || (correct ? 'You found it.' : "No, that's not it.")
