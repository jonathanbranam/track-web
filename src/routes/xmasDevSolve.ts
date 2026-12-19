// Development only: mark a game, tag puzzle or hunt step solved for a test
// player (openspec/specs/xmas-gifts). It writes the rows the player's own solve
// would, so nothing downstream knows the difference and the development reset
// undoes it. Mounted on the xmas router, whose admin middleware covers it.
import { stepAnswers } from '../utils/xmasGame'
import type { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import type { IXmasRepository, XmasConnPuzzle, XmasSnowflake, XmasWord } from '../repositories/interfaces'
import type { AppEnv } from '../types'
import { env } from '../env'
import { wordKey } from '../utils/xmasConnections'
import { snowflakeScore, snowflakeSolvingIndex } from '../utils/xmasSnowflake'
import { MAX_GUESSES } from '../utils/xmasWordGuess'
import { standingOf } from './xmasConnections'
import { snowStandingOf } from './xmasSnowflake'
import { wordStandingOf } from './xmasWords'

const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/)
const id = z.number().int()
const solveSchema = z
  .object({
    who: z.number().int(),
    item: z.union([
      z.object({ word: date }).strict(),
      z.object({ grid: id }).strict(),
      z.object({ snowflake: date }).strict(),
      z.object({ tag: id }).strict(),
      z.object({ step: id }).strict(),
    ]),
  })
  .strict()

/** Whether anything changed, or why it can't be done. */
type Outcome = { changed: boolean } | { error: string; status: 404 | 422 }

const done: Outcome = { changed: false }
const solved: Outcome = { changed: true }
const missing: Outcome = { error: 'No such item', status: 404 }

export function addXmasDevSolveRoutes(router: Hono<AppEnv>, xmasRepo: IXmasRepository, isStarted: () => boolean) {
  const solveWord = (word: XmasWord, userId: number): Outcome => {
    const repo = xmasRepo.words
    const standing = () => wordStandingOf(xmasRepo, word, userId, repo.listGuesses())
    const s = standing()
    if (s.solved) return done
    // A used-up try needs a new board first, as "Try again" gives.
    if (s.over) repo.addRetry(word.id, userId)
    repo.addGuess(word.id, userId, word.word)
    // A game not yet out has not been seen.
    const after = standing()
    if (!after.early) {
      repo.markSeen(word.id, userId, 'puzzle')
      if (after.clue !== null) repo.markSeen(word.id, userId, 'clue')
    }
    return solved
  }

  const solveGrid = (puzzle: XmasConnPuzzle, userId: number): Outcome => {
    const repo = xmasRepo.connections
    const standing = () => standingOf(xmasRepo, isStarted, puzzle, userId)
    const s = standing()
    if (s.solvedAt) return done
    // A failed board starts over, without the lock-out wait.
    if (s.failed) repo.addGuess(puzzle.id, userId, null, null)
    const found = new Set(s.failed ? [] : s.round.map((g) => g.level))
    puzzle.groups.forEach((group, level) => {
      if (!found.has(level)) repo.addGuess(puzzle.id, userId, group.words.map(wordKey), level)
    })
    const after = standing()
    if (!after.early) {
      repo.markSeen(puzzle.id, userId, 'puzzle')
      if (after.clue !== null) repo.markSeen(puzzle.id, userId, 'clue')
    }
    return solved
  }

  const solveSnowflake = (puzzle: XmasSnowflake, userId: number): Outcome => {
    const repo = xmasRepo.snowflakes
    const standing = () => snowStandingOf(xmasRepo, puzzle, userId)
    const s = standing()
    if (s.solvedAt) return done
    // All the bonus words, or with none, the best words until the goal is met.
    const points = (w: string) => snowflakeScore([w], puzzle.letters)
    const candidates = puzzle.words.length ? puzzle.words : [...puzzle.accepted].sort((a, b) => points(b) - points(a))
    const found = [...s.words]
    const added: string[] = []
    for (const word of candidates) {
      if (snowflakeSolvingIndex(puzzle, found) !== -1) break
      if (found.includes(word)) continue
      found.push(word)
      added.push(word)
    }
    if (snowflakeSolvingIndex(puzzle, found) === -1) {
      return { error: 'Its words do not reach the goal', status: 422 }
    }
    for (const word of added) repo.addFind(puzzle.date, userId, word)
    const after = standing()
    if (!after.early) {
      repo.markSeen(puzzle.date, userId, 'puzzle')
      if (after.clue !== null) repo.markSeen(puzzle.date, userId, 'clue')
    }
    return solved
  }

  const solveTag = (puzzleId: number, userId: number): Outcome => {
    const puzzle = xmasRepo.tags.listPuzzles().find((p) => p.id === puzzleId)
    if (!puzzle) return missing
    const right = puzzle.tags.filter((t) => t.correct)
    if (!right.length) return { error: 'This puzzle has no right tag', status: 422 }
    const opened = xmasRepo.tags
      .listOpens()
      .some((o) => o.userId === userId && o.outcome === 'right' && right.some((t) => t.publicId === o.publicId))
    if (opened) return done
    xmasRepo.tags.recordOpen(right[0].publicId, userId, 'right')
    return solved
  }

  const solveStep = (clueId: number, userId: number): Outcome => {
    const repo = xmasRepo.game
    const clue = repo.getClue(clueId)
    if (!clue || clue.kind !== 'step') return missing
    if (repo.listFinds().some((f) => f.clueId === clueId && f.userId === userId && f.source === 'answer')) return done
    repo.addAttempt(clueId, userId, stepAnswers(clue.answer)[0])
    repo.addFinds(clueId, [userId], 'answer')
    return solved
  }

  router.post(
    '/admin/dev/solve',
    // Before validation, so that outside development the route looks absent.
    async (c, next) => {
      if (!env.isDev) return c.json({ error: 'Not found' }, 404)
      await next()
    },
    zValidator('json', solveSchema, (result, c) => {
      if (!result.success) return c.json({ error: result.error.flatten() }, 422)
    }),
    (c) => {
      const { who, item } = c.req.valid('json')
      if (!xmasRepo.listFamily()?.some((p) => p.userId === who)) return c.json({ error: 'No such player' }, 404)
      let outcome: Outcome
      if ('word' in item) {
        const word = xmasRepo.words.getWord(item.word)
        outcome = word ? solveWord(word, who) : missing
      } else if ('grid' in item) {
        const grid = xmasRepo.connections.getPuzzle(item.grid)
        outcome = grid ? solveGrid(grid, who) : missing
      } else if ('snowflake' in item) {
        const snowflake = xmasRepo.snowflakes.getPuzzle(item.snowflake)
        outcome = snowflake ? solveSnowflake(snowflake, who) : missing
      } else {
        outcome = 'tag' in item ? solveTag(item.tag, who) : solveStep(item.step, who)
      }
      // The router records any story puzzle this solves.
      return 'error' in outcome ? c.json({ error: outcome.error }, outcome.status) : c.json(outcome)
    }
  )
}
