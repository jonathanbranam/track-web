// The TV's lists of today's games and of who solved each story puzzle first
// (openspec/specs/xmas-gifts, "GIFTNET Terminal"). Like the rest of the board,
// only names, numbers and times: never a word, group, clue, answer or tag.
import type { IXmasRepository, XmasMystery, XmasPlayer } from '../repositories/interfaces'
import { board } from '../utils/xmasConnections'
import { normalizeAnswer, stepAnswers } from '../utils/xmasGame'
import { solvesOfGrid, solvesOfWord } from './xmasBoards'
import { isReleasedGrid } from './xmasConnections'
import { isReleasedSnowflake, snowScoreOf, snowStandingOf } from './xmasSnowflake'

/** One family member's solve of one of today's games. */
interface TodaySolve {
  userId: number
  at: string
  /** Password: guesses over every try. Connections: wrong guesses over every try. Snowflake: points now. */
  count: number
  hints: number
  retries: number
  /** Compared in order; the lowest is the best. */
  rank: number[]
}

/** The daily games out today, each with the family's solves, first solver first. */
export function todaysGames(xmasRepo: IXmasRepository, isStarted: () => boolean, people: XmasPlayer[], today: string) {
  const family = people.map((p) => p.userId)
  const byTime = (solves: TodaySolve[]) => solves.sort((a, b) => a.at.localeCompare(b.at))
  // Easier mode hints opened, of those there still are.
  const opened = (game: 'words' | 'connections' | 'snowflakes', key: string, userId: number) =>
    Math.min(xmasRepo.hints.opened(game, key, userId), xmasRepo.hints.list(game, key).length)

  const guesses = xmasRepo.words.listGuesses()
  const words = xmasRepo.words
    .listWords()
    .filter((w) => w.date === today)
    .map((w) => ({
      kind: 'word' as const,
      part: null as number | null,
      solves: byTime(
        solvesOfWord(w, family, guesses).map(({ userId, at, mistakes }) => {
          const retries = xmasRepo.words.countRetries(w.id, userId)
          const count = mistakes + 1
          const hints = opened('words', w.date, userId)
          return { userId, at, count, hints, retries, rank: [retries, count, hints] }
        })
      ),
    }))

  const gridGuesses = xmasRepo.connections.listGuesses()
  const grids = xmasRepo.connections
    .listPuzzles()
    .filter((p) => p.releaseDate === today && isReleasedGrid(xmasRepo, isStarted, p))
    .map((p, i, all) => ({
      kind: 'connections' as const,
      part: all.length > 1 ? i + 1 : null,
      solves: byTime(
        solvesOfGrid(p.id, family, gridGuesses).map(({ userId, at }) => {
          // Up to the solve: whatever came after it changes nothing.
          const mine = gridGuesses.filter((g) => g.puzzleId === p.id && g.userId === userId && g.createdAt <= at)
          const count = board(mine).allMistakes
          const retries = mine.filter((g) => !g.words).length
          const hints = opened('connections', String(p.id), userId)
          return { userId, at, count, hints, retries, rank: [retries, count, hints] }
        })
      ),
    }))

  const snowflakes = xmasRepo.snowflakes
    .listPuzzles()
    .filter((p) => p.date === today && isReleasedSnowflake(xmasRepo, p))
    .map((p) => ({
      kind: 'snowflake' as const,
      part: null as number | null,
      solves: byTime(
        family.flatMap((userId) => {
          const s = snowStandingOf(xmasRepo, p, userId)
          if (!s.solvedAt) return []
          const count = snowScoreOf(p, s.words, s.hinted, s.patternWords).score
          const hints = opened('snowflakes', p.date, userId) + (s.hinted ? 1 : 0) + s.patternWords.length
          return [{ userId, at: s.solvedAt, count, hints, retries: 0, rank: [-count, hints] }]
        })
      ),
    }))
  return [...words, ...grids, ...snowflakes]
}

type TodaysGames = ReturnType<typeof todaysGames>

const nameOf = (people: XmasPlayer[], userId: number) => people.find((p) => p.userId === userId)!.name

/** Who has solved each of today's games, first solver first. */
export const todaysPuzzles = (games: TodaysGames, people: XmasPlayer[]) =>
  games.map(({ kind, part, solves }) => ({ kind, part, solvers: solves.map((s) => nameOf(people, s.userId)) }))

const compare = (a: number[], b: number[]) => a.reduce((diff, n, i) => diff || n - b[i], 0)

/** The first and the best solve of each of today's games; everyone who ties for best. */
export const todaysBest = (games: TodaysGames, people: XmasPlayer[]) =>
  games.map(({ kind, part, solves }) => {
    const top = [...solves].sort((a, b) => compare(a.rank, b.rank))[0]
    return {
      kind,
      part,
      first: solves.length ? { name: nameOf(people, solves[0].userId), at: solves[0].at } : null,
      best: solves
        .filter((s) => compare(s.rank, top.rank) === 0)
        .map(({ userId, count, hints, retries }) => ({ name: nameOf(people, userId), count, hints, retries })),
    }
  })

// Wrong tries of this player up to their solve: typed answers, orders sent, or
// wrong tags opened (each tag once, as a reload opens it again).
function wrongTries(xmasRepo: IXmasRepository, { solution }: XmasMystery, userId: number, solvedAt: string): number {
  if (solution.type === 'step') {
    const right = stepAnswers(xmasRepo.game.listClues().find((q) => q.id === solution.id)?.answer ?? null).map(normalizeAnswer)
    return xmasRepo.game
      .listAttempts()
      .filter((a) => a.clueId === solution.id && a.userId === userId && a.createdAt <= solvedAt)
      .filter((a) => !right.includes(normalizeAnswer(a.answer))).length
  }
  if (solution.type !== 'tag') return 0
  const puzzle = xmasRepo.tags.listPuzzles().find((p) => p.id === solution.id)
  if (!puzzle) return 0
  if (puzzle.ordered) {
    const order = puzzle.tags.map((t) => t.publicId).join(' ')
    return xmasRepo.tags.listOrderTries(puzzle.id, userId).filter((t) => t.triedAt <= solvedAt && t.tried !== order).length
  }
  const tags = new Set(puzzle.tags.map((t) => t.publicId))
  const wrong = xmasRepo.tags
    .listOpens()
    .filter((o) => o.userId === userId && o.outcome === 'wrong' && o.openedAt <= solvedAt && tags.has(o.publicId))
  return new Set(wrong.map((o) => o.publicId)).size
}

/**
 * Each story puzzle a family member has solved themselves (not by the admin's
 * mark), newest puzzle first: its number, who was first, when, and their wrong tries.
 */
export function firstSolves(xmasRepo: IXmasRepository, people: XmasPlayer[]) {
  const family = new Set(people.map((p) => p.userId))
  const solves = xmasRepo.mysteries
    .listSolves()
    .filter((s) => s.how !== 'admin' && family.has(s.userId))
    .sort((a, b) => a.solvedAt.localeCompare(b.solvedAt) || a.userId - b.userId)
  // Numbered by place in the admin's list, as everywhere.
  return xmasRepo.mysteries
    .list()
    .flatMap((mystery, i) => {
      const first = solves.find((s) => s.mysteryId === mystery.id)
      if (!first) return []
      const wrong = wrongTries(xmasRepo, mystery, first.userId, first.solvedAt)
      return [{ number: i + 1, name: nameOf(people, first.userId), at: first.solvedAt, wrong }]
    })
    .reverse()
}
