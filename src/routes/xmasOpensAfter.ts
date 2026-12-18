// What a tag puzzle can wait for (openspec/specs/xmas-gifts, "Tag puzzles").
import type { IXmasRepository, XmasTagRequirement } from '../repositories/interfaces'
import { gridNames } from '../utils/xmasConnections'
import { clueState, sharedAt, type ClueWorld } from '../utils/xmasGame'
import { day, snowClueDate } from './xmasClueList'
import { standingOf } from './xmasConnections'
import { snowStandingOf } from './xmasSnowflake'

export interface RequirementOption extends XmasTagRequirement {
  label: string
}

/** Everything there is to wait for, with the admin's name for each. */
export function requirementOptions(xmasRepo: IXmasRepository): RequirementOption[] {
  const grids = xmasRepo.connections.listPuzzles()
  const names = gridNames(grids)
  return [
    ...xmasRepo.words.listWords().map((w) => ({ type: 'word' as const, id: w.id, label: `Password, ${day(w.date)}` })),
    ...grids.map((g) => {
      const part = names.get(g.id)?.part
      return { type: 'connections' as const, id: g.id, label: `Connections, ${day(g.releaseDate)}${part ? ` (${part})` : ''}` }
    }),
    ...xmasRepo.snowflakes
      .listPuzzles()
      .map((s) => ({ type: 'snowflake' as const, id: Number(s.date.replaceAll('-', '')), label: `Snowflake, ${day(s.date)}` })),
    ...xmasRepo.game.listClues().map((c) => ({ type: 'hunt' as const, id: c.id, label: `Hunt clue: ${c.label}` })),
    ...xmasRepo.tags.listPuzzles().map((p) => ({ type: 'tag' as const, id: p.id, label: `Tag puzzle: ${p.name}` })),
  ]
}

/**
 * Whether the player has solved a required puzzle: by themself, or it was given
 * to them by the admin, or it is by now shared with the family.
 */
export function solvedCheck(xmasRepo: IXmasRepository, world: ClueWorld) {
  const { settings, now, family } = world
  const shared = (times: (string | null | undefined)[]) =>
    sharedAt(times.filter((t): t is string => !!t), settings, now) !== null

  return ({ type, id }: XmasTagRequirement, userId: number): boolean => {
    if (type === 'word') {
      const word = xmasRepo.words.listWords().find((w) => w.id === id)
      if (!word) return false
      const solves = xmasRepo.words.listGuesses().filter((g) => g.wordId === id && g.guess === word.word)
      return (
        solves.some((g) => g.userId === userId) ||
        xmasRepo.words.listGrants().some((g) => g.wordId === id && g.userId === userId && g.kind === 'clue') ||
        shared(solves.filter((g) => family.includes(g.userId)).map((g) => g.createdAt))
      )
    }
    if (type === 'connections') {
      const puzzle = xmasRepo.connections.getPuzzle(id)
      if (!puzzle) return false
      const solvedAt = (player: number) => standingOf(xmasRepo, () => world.started, puzzle, player).solvedAt
      return (
        !!solvedAt(userId) ||
        xmasRepo.connections.listGrants().some((g) => g.puzzleId === id && g.userId === userId && g.kind === 'clue') ||
        shared(family.map(solvedAt))
      )
    }
    if (type === 'snowflake') {
      const puzzle = xmasRepo.snowflakes.getPuzzle(snowClueDate(id))
      if (!puzzle) return false
      const solvedAt = (player: number) => snowStandingOf(xmasRepo, puzzle, player).solvedAt
      return !!solvedAt(userId) || shared(family.map(solvedAt))
    }
    if (type === 'hunt') {
      const clue = world.clues.find((c) => c.id === id)
      return !!clue && clueState(world, clue, userId) === 'unlocked'
    }
    const right = xmasRepo.tags.listPuzzles().find((p) => p.id === id)?.tags.filter((t) => t.correct) ?? []
    const solves = xmasRepo.tags.listOpens().filter((o) => o.outcome === 'right' && right.some((t) => t.publicId === o.publicId))
    return solves.some((o) => o.userId === userId) || shared(solves.filter((o) => family.includes(o.userId)).map((o) => o.openedAt))
  }
}
