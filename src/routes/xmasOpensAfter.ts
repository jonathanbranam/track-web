// What a tag puzzle or typed step can wait for (openspec/specs/xmas-gifts, "Tag
// puzzles" and "Typed steps").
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
    ...xmasRepo.mysteries.list().map((m) => ({ type: 'mystery' as const, id: m.id, label: `Story puzzle: ${m.name}` })),
  ]
}

// What a step, tag puzzle or story puzzle waits for, directly.
function waitsFor(xmasRepo: IXmasRepository, { type, id }: XmasTagRequirement): XmasTagRequirement[] {
  if (type === 'hunt') {
    const clue = xmasRepo.game.getClue(id)
    if (!clue) return []
    const required = clue.requiresId === null ? null : { type, id: clue.requiresId }
    return [required, clue.opensAfter].filter((r) => r !== null)
  }
  if (type === 'tag') {
    const after = xmasRepo.tags.listPuzzles().find((p) => p.id === id)?.opensAfter
    return after ? [after] : []
  }
  if (type === 'mystery') {
    const solution = xmasRepo.mysteries.list().find((m) => m.id === id)?.solution
    if (solution?.type === 'step') return [{ type: 'hunt', id: solution.id }]
    return solution?.type === 'tag' ? [{ type: 'tag', id: solution.id }] : []
  }
  return []
}

/** Whether making `target` wait for these would make it wait for itself. */
export function makesLoop(xmasRepo: IXmasRepository, target: XmasTagRequirement, required: XmasTagRequirement[]): boolean {
  const seen = new Set<string>()
  const queue = [...required]
  for (let next = queue.pop(); next; next = queue.pop()) {
    if (next.type === target.type && next.id === target.id) return true
    const key = `${next.type}:${next.id}`
    if (seen.has(key)) continue
    seen.add(key)
    queue.push(...waitsFor(xmasRepo, next))
  }
  return false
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
    // A story puzzle is each player's own, however they solved it: never shared.
    if (type === 'mystery') return world.mysterySolves.some((s) => s.mysteryId === id && s.userId === userId)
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
