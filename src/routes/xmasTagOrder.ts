// "Scan every tag, then put in order": a tag puzzle with `ordered` set
// (openspec/specs/xmas-gifts, "Tag puzzles to put in order"). Mounted under
// /game, so it is refused while the games are off. The right order is the order
// of the puzzle's tags, and is sent to a player only once they have solved it.
import type { Context, Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import type { IXmasRepository, XmasTagPuzzle } from '../repositories/interfaces'
import type { AppEnv } from '../types'
import { answerWaitEnds, type ClueWorld } from '../utils/xmasGame'
import { waitTimes } from '../utils/xmasWait'
import { orderTaunt, startingOrder } from '../utils/xmasTagOrder'
import { isTagPuzzleOpen, tagMessage } from '../utils/xmasTags'
import { solvedCheck } from './xmasOpensAfter'

const opensOf = (xmasRepo: IXmasRepository, puzzle: XmasTagPuzzle, userId: number, outcome: 'found' | 'right') => {
  const mine = new Set(puzzle.tags.map((t) => t.publicId))
  return xmasRepo.tags.listOpens().filter((o) => o.userId === userId && o.outcome === outcome && mine.has(o.publicId))
}

/** The tags of an ordered puzzle this player has found, each once. */
export const foundIds = (xmasRepo: IXmasRepository, puzzle: XmasTagPuzzle, userId: number) =>
  new Set(opensOf(xmasRepo, puzzle, userId, 'found').map((o) => o.publicId))

export const isOrderSolved = (xmasRepo: IXmasRepository, puzzle: XmasTagPuzzle, userId: number) =>
  opensOf(xmasRepo, puzzle, userId, 'right').length > 0

export const solvedMessage = (puzzle: XmasTagPuzzle) => tagMessage(puzzle.tags.find((t) => t.correct) ?? { message: '', correct: true })

/** The ordered puzzles this player has begun and not solved, for Clues and puzzles. */
export function openOrders(xmasRepo: IXmasRepository, world: ClueWorld, userId: number) {
  const hasSolved = solvedCheck(xmasRepo, world)
  return xmasRepo.tags.listPuzzles().flatMap((puzzle) => {
    if (!puzzle.ordered || isOrderSolved(xmasRepo, puzzle, userId) || !isTagPuzzleOpen(puzzle, userId, world.now, hasSolved)) return []
    const found = foundIds(xmasRepo, puzzle, userId).size
    return found ? [{ id: puzzle.id, found, total: puzzle.tags.length }] : []
  })
}

const orderSchema = z.object({ order: z.array(z.string().max(20)).min(2).max(50) }).strict()

export function addXmasTagOrderRoutes(
  router: Hono<AppEnv>,
  xmasRepo: IXmasRepository,
  viewedPlayer: (c: Context<AppEnv>) => number | null | undefined,
  world: () => ClueWorld
) {
  // Null when there is nothing for this player here: no such puzzle, not open,
  // or none of it found yet.
  const find = (id: string, userId: number) => {
    const puzzle = xmasRepo.tags.listPuzzles().find((p) => p.ordered && String(p.id) === id)
    if (!puzzle) return null
    const w = world()
    const solved = isOrderSolved(xmasRepo, puzzle, userId)
    const found = foundIds(xmasRepo, puzzle, userId)
    if (!solved && (!found.size || !isTagPuzzleOpen(puzzle, userId, w.now, solvedCheck(xmasRepo, w)))) return null
    return { puzzle, solved, found, now: w.now }
  }

  // As for typed answers.
  const waitEnds = (puzzleId: number, userId: number, now: Date) =>
    answerWaitEnds(
      xmasRepo.tags.listOrderTries(puzzleId, userId).map((t) => ({ answer: t.tried, createdAt: t.triedAt })),
      null,
      waitTimes(xmasRepo.isEasier(userId)),
      now
    )

  const view = (puzzleId: string, userId: number) => {
    const { puzzle, solved, found, now } = find(puzzleId, userId)!
    const ids = puzzle.tags.map((t) => t.publicId)
    const shown = solved ? ids : startingOrder(ids, `${puzzle.id}:${userId}`).filter((id) => found.has(id))
    const retryAt = solved ? null : waitEnds(puzzle.id, userId, now)
    const solves = xmasRepo.mysteries.listSolves()
    // The story puzzle this order solved for them, for its page.
    const story = xmasRepo.mysteries
      .list()
      .find((m) => m.solution.type === 'tag' && m.solution.id === puzzle.id && solves.some((s) => s.mysteryId === m.id && s.userId === userId))
    return {
      id: puzzle.id,
      total: ids.length,
      found: solved ? ids.length : found.size,
      items: shown.map((id) => ({ id, name: puzzle.tags.find((t) => t.publicId === id)!.name })),
      solved,
      puzzleId: story?.id ?? null,
      speaker: xmasRepo.getSystemSettings().goodAiName,
      message: solved ? solvedMessage(puzzle) : null,
      retryIn: retryAt ? Math.ceil((Date.parse(retryAt) - now.getTime()) / 1000) : null,
    }
  }

  router.get('/game/order/:id', (c) => {
    const viewed = viewedPlayer(c)
    if (viewed === null) return c.json({ error: 'No such player' }, 400)
    const userId = viewed ?? c.get('userId')
    const id = c.req.param('id')
    return find(id, userId) ? c.json(view(id, userId)) : c.json({ error: 'No such puzzle' }, 404)
  })

  router.post(
    '/game/order/:id',
    zValidator('json', orderSchema, (result, c) => {
      if (!result.success) return c.json({ error: result.error.flatten() }, 422)
    }),
    (c) => {
      // The admin and View As record nothing, here as everywhere.
      const userId = c.get('userId')
      if (viewedPlayer(c) !== undefined || userId === 1) return c.json({ error: 'Only a player can send an order' }, 403)
      const id = c.req.param('id')
      const found = find(id, userId)
      if (!found) return c.json({ error: 'No such puzzle' }, 404)
      const { puzzle, solved, now } = found
      if (solved) return c.json({ correct: true, order: view(id, userId) })
      const ids = puzzle.tags.map((t) => t.publicId)
      if (found.found.size < ids.length) return c.json({ error: 'You have not found them all yet' }, 409)
      const { order } = c.req.valid('json')
      if (order.length !== ids.length || new Set(order).size !== ids.length || !order.every((o) => ids.includes(o))) {
        return c.json({ error: 'That is not the list you were given' }, 422)
      }
      if (waitEnds(puzzle.id, userId, now)) return c.json({ error: 'Wait a moment before sending again', order: view(id, userId) }, 429)
      const tries = xmasRepo.tags.listOrderTries(puzzle.id, userId).length
      xmasRepo.tags.addOrderTry(puzzle.id, userId, order.join(' '))
      const correct = order.every((o, i) => o === ids[i])
      if (correct) {
        xmasRepo.tags.recordOpen(puzzle.tags.find((t) => t.correct)!.publicId, userId, 'right')
        // Before the answer is built, so a solved puzzle shows in it.
        xmasRepo.mysteries.sync()
      }
      return c.json({ correct, ...(!correct && { taunt: orderTaunt(tries) }), order: view(id, userId) })
    }
  )
}
