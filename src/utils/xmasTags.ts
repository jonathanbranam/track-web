// Tag puzzles (openspec/specs/xmas-gifts, "Tag puzzles").
import type { XmasTagPuzzle, XmasTagRequirement } from '../repositories/interfaces'
import { easternTime } from './xmasGame'

export const TOO_EARLY = "You haven't unlocked this yet. Try again later."

export const isTagPuzzleLaunched = (puzzle: Pick<XmasTagPuzzle, 'launchAt'>, now: Date): boolean =>
  now.toISOString() >= easternTime(puzzle.launchAt)

/**
 * Whether a puzzle is open for this player: the one place that decides it. Its
 * launch time has passed and the player has solved what it waits for, if anything.
 */
export function isTagPuzzleOpen(
  puzzle: Pick<XmasTagPuzzle, 'launchAt' | 'opensAfter'>,
  userId: number,
  now: Date,
  hasSolved: (required: XmasTagRequirement, userId: number) => boolean
): boolean {
  return isTagPuzzleLaunched(puzzle, now) && (!puzzle.opensAfter || hasSolved(puzzle.opensAfter, userId))
}

/** What a tag says, with a plain line for one whose message is not written yet. */
export const tagMessage = ({ message, correct }: { message: string; correct: boolean }) =>
  message || (correct ? 'You found it.' : "No, that's not it.")
