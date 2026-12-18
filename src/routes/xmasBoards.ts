// The puzzle leaderboards and overall completion (openspec/specs/xmas-gifts).
// Mounted on the xmas router, which refuses /boards outside the games.
import type { Context, Hono } from 'hono'
import type { IXmasRepository } from '../repositories/interfaces'
import type { AppEnv } from '../types'
import { board } from '../utils/xmasConnections'
import { xmasNow } from '../utils/xmasClock'
import { xmasDate } from '../utils/xmasDay'
import { MAX_GUESSES } from '../utils/xmasWordGuess'
import { isReleasedGrid } from './xmasConnections'
import { isReleasedSnowflake, snowStandingOf } from './xmasSnowflake'

/** `failed`: the solve came after a failed try, so it earns neither first nor fewest. */
type Solve = { userId: number; at: string; mistakes: number; failed?: boolean }

const percent = (count: number, total: number) => (total ? Math.floor((100 * count) / total) : 0)

export function addXmasBoardRoutes(
  router: Hono<AppEnv>,
  xmasRepo: IXmasRepository,
  viewedPlayer: (c: Context<AppEnv>) => number | null | undefined,
  isStarted: () => boolean
) {
  // Each released word's solves by the family.
  const wordSolves = (family: number[]): Solve[][] => {
    const today = xmasDate(xmasNow(xmasRepo))
    const guesses = xmasRepo.words.listGuesses()
    return xmasRepo.words
      .listWords()
      .filter((word) => word.date <= today)
      .map((word) =>
        family.flatMap((userId) => {
          const mine = guesses.filter((g) => g.wordId === word.id && g.userId === userId)
          const wrong = mine.findIndex((g) => g.guess === word.word)
          return wrong === -1 ? [] : [{ userId, at: mine[wrong].createdAt, mistakes: wrong, failed: wrong >= MAX_GUESSES }]
        })
      )
  }

  // Each released grid's solves by the family. Mistakes include earlier failed tries.
  const gridSolves = (family: number[]): Solve[][] => {
    const guesses = xmasRepo.connections.listGuesses()
    return xmasRepo.connections
      .listPuzzles()
      .filter((puzzle) => isReleasedGrid(xmasRepo, isStarted, puzzle))
      .map((puzzle) =>
        family.flatMap((userId) => {
          const s = board(guesses.filter((g) => g.puzzleId === puzzle.id && g.userId === userId))
          return s.solvedAt ? [{ userId, at: s.solvedAt, mistakes: s.allMistakes }] : []
        })
      )
  }

  // Each released Snowflake: who has solved it and how many words each has found.
  const snowPlay = (family: number[]) =>
    xmasRepo.snowflakes
      .listPuzzles()
      .filter((puzzle) => isReleasedSnowflake(xmasRepo, puzzle))
      .map((puzzle) =>
        family.map((userId) => {
          const s = snowStandingOf(xmasRepo, puzzle, userId)
          return { userId, at: s.solvedAt, found: s.words.length }
        })
      )

  router.get('/boards', (c) => {
    const people = xmasRepo.listFamily() ?? []
    const viewed = viewedPlayer(c)
    const caller = viewed === undefined ? c.get('userId') : viewed
    if (!people.some((p) => p.userId === caller)) return c.json({ error: 'Only the family can play' }, 403)

    const family = people.map((p) => p.userId)
    const words = wordSolves(family)
    const grids = gridSolves(family)

    const standings = (puzzles: Solve[][]) => ({
      released: puzzles.length,
      players: people
        .map(({ userId, name }) => {
          const mine = puzzles.flatMap((solves) => {
            const own = solves.find((s) => s.userId === userId)
            return own ? [{ own, solves }] : []
          })
          return {
            name,
            solved: mine.length,
            firsts: mine.filter(({ own, solves }) => !own.failed && solves.every((s) => s.failed || own.at <= s.at)).length,
            fewest: mine.filter(({ own, solves }) => !own.failed && solves.every((s) => s.failed || own.mistakes <= s.mistakes)).length,
          }
        })
        .sort((a, b) => b.solved - a.solved || b.firsts - a.firsts || b.fewest - a.fewest || a.name.localeCompare(b.name)),
    })

    const snow = snowPlay(family)
    const snowSolves: Solve[][] = snow.map((players) =>
      players.flatMap(({ userId, at }) => (at ? [{ userId, at, mistakes: 0 }] : []))
    )
    const snowflakes = {
      released: snow.length,
      players: people
        .map(({ userId, name }) => ({
          name,
          solved: snowSolves.filter((solves) => solves.some((s) => s.userId === userId)).length,
          firsts: snowSolves.filter((solves) => {
            const own = solves.find((s) => s.userId === userId)
            return own && solves.every((s) => own.at <= s.at)
          }).length,
          words: snow.reduce((sum, players) => sum + players.find((p) => p.userId === userId)!.found, 0),
        }))
        .sort((a, b) => b.solved - a.solved || b.firsts - a.firsts || b.words - a.words || a.name.localeCompare(b.name)),
    }

    // The same gifts as the progress bar counts.
    const gifts = xmasRepo.game.listPresents().filter((p) => p.underTree)
    const all = [...words, ...grids, ...snowSolves]
    const overall = people
      .map(({ userId, name }) => ({
        name,
        games: percent(all.filter((solves) => solves.some((s) => s.userId === userId)).length, all.length),
        gifts: percent(gifts.filter((p) => p.scans.some((s) => s.userId === userId)).length, gifts.length),
      }))
      .sort((a, b) => b.games - a.games || b.gifts - a.gifts || a.name.localeCompare(b.name))

    return c.json({ words: standings(words), connections: standings(grids), snowflakes, overall })
  })
}
