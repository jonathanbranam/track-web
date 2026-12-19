// The players' advent calendar (openspec/specs/xmas-gifts). Mounted on the xmas
// router, whose admin middleware covers the /admin routes here. Read only for
// players: it says which days have something and how far the player got, never a
// word, group, answer or label, and nothing at all about future days.
import type { Context, Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import type { IXmasRepository } from '../repositories/interfaces'
import type { AppEnv } from '../types'
import { datesFrom, daysBetween, isCalendarStart, XMAS_CALENDAR_END } from '../utils/xmasCalendar'
import { board } from '../utils/xmasConnections'
import { clueState, easternTime, type ClueWorld } from '../utils/xmasGame'
import { xmasNow } from '../utils/xmasClock'
import { gridNamesFor } from './xmasConnections'
import { snowStandingOf } from './xmasSnowflake'
import { xmasDate } from '../utils/xmasDay'
import { MAX_GUESSES } from '../utils/xmasWordGuess'

type Status = 'new' | 'started' | 'done'

type Item = { date: string; status: Status } & (
  | { kind: 'word' | 'clue' | 'snowflake' }
  // `part` numbers a grid among the others released that day (see gridNames), or null when it is alone.
  | { kind: 'connections'; id: number; part: number | null }
)

const startSchema = z.object({ start: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(isCalendarStart) })

const statusOf = (done: boolean, started: boolean): Status => (done ? 'done' : started ? 'started' : 'new')

// What has been released to this player, by the same rules as the games and clues.
export function releasedItems(xmasRepo: IXmasRepository, isStarted: () => boolean, userId: number, today: string): Item[] {
  const guesses = xmasRepo.words.listGuesses().filter((g) => g.userId === userId)
  const words = xmasRepo.words.listWords().flatMap((word): Item[] => {
    if (word.date > today) return []
    const mine = guesses.filter((g) => g.wordId === word.id)
    const over = mine.some((g) => g.guess === word.word) || mine.length - xmasRepo.words.countRetries(word.id, userId) * MAX_GUESSES >= MAX_GUESSES
    return [{ date: word.date, kind: 'word', status: statusOf(over, mine.length > 0) }]
  })

  const started = isStarted()
  const boards = xmasRepo.connections.listGuesses().filter((g) => g.userId === userId)
  const grants = xmasRepo.connections.listGrants().filter((g) => g.userId === userId && g.kind === 'puzzle')
  const names = gridNamesFor(xmasRepo, isStarted, userId)
  const connections = xmasRepo.connections.listPuzzles().flatMap((puzzle): Item[] => {
    const date = puzzle.releaseDate
    const playable = !puzzle.needsStart || started || grants.some((g) => g.puzzleId === puzzle.id)
    if (date > today || !playable) return []
    const s = board(boards.filter((g) => g.puzzleId === puzzle.id))
    const status = statusOf(s.solvedAt !== null || s.failed, s.guesses > 0)
    return [{ date, kind: 'connections', id: puzzle.id, part: names.get(puzzle.id)?.part ?? null, status }]
  })

  // Only time unlocks have a date. One is done once the player has read it on the hunt page.
  const world: ClueWorld = {
    clues: xmasRepo.game.listClues(),
    finds: xmasRepo.game.listFinds(),
    presents: [],
    settings: xmasRepo.game.getSettings(),
    family: [],
    started,
    now: xmasNow(xmasRepo),
    // Only time unlocks are listed, which wait for no story puzzle.
    mysterySolves: [],
  }
  const seen = xmasRepo.game.listSeen(userId)
  const clues = world.clues.flatMap((clue): Item[] => {
    if (clue.kind !== 'timed' || !clue.releaseAt) return []
    // Before 6 AM it is still the day before.
    const date = xmasDate(new Date(easternTime(clue.releaseAt)))
    if (date > today || clueState(world, clue, userId) !== 'unlocked') return []
    const read = seen.some((s) => s.clueId === clue.id && s.state === 'unlocked')
    return [{ date, kind: 'clue', status: statusOf(read, false) }]
  })

  const snowflakes = xmasRepo.snowflakes.listPuzzles().flatMap((puzzle): Item[] => {
    if (puzzle.date > today) return []
    const s = snowStandingOf(xmasRepo, puzzle, userId)
    const status = statusOf(s.solvedAt !== null, s.words.length > 0 || s.hinted)
    return [{ date: puzzle.date, kind: 'snowflake', status }]
  })

  return [...words, ...connections, ...snowflakes, ...clues]
}

export function dayState(items: Item[]) {
  if (items.length === 0) return 'empty'
  if (items.every((i) => i.status === 'done')) return 'done'
  return items.every((i) => i.status === 'new') ? 'untouched' : 'partial'
}

export function addXmasCalendarRoutes(
  router: Hono<AppEnv>,
  xmasRepo: IXmasRepository,
  viewedPlayer: (c: Context<AppEnv>) => number | null | undefined,
  isStarted: () => boolean
) {
  // The player a request is about; only the family plays.
  const player = (c: Context<AppEnv>) => {
    const viewed = viewedPlayer(c)
    const userId = viewed === undefined ? c.get('userId') : viewed
    return (xmasRepo.listFamily() ?? []).some((p) => p.userId === userId) ? (userId as number) : null
  }
  const notPlayer = (c: Context<AppEnv>) => c.json({ error: 'Only the family can play' }, 403)

  router.get('/calendar', (c) => {
    const userId = player(c)
    if (userId === null) return notPlayer(c)
    const today = xmasDate(xmasNow(xmasRepo))
    const items = releasedItems(xmasRepo, isStarted, userId, today)
    return c.json({
      today,
      end: XMAS_CALENDAR_END,
      daysLeft: Math.max(0, daysBetween(today, XMAS_CALENDAR_END)),
      days: datesFrom(xmasRepo.calendar.getStart(), XMAS_CALENDAR_END).map((date) => ({
        date,
        state: date > today ? 'future' : dayState(items.filter((i) => i.date === date)),
      })),
    })
  })

  router.get('/calendar/:date', (c) => {
    const userId = player(c)
    if (userId === null) return notPlayer(c)
    const today = xmasDate(xmasNow(xmasRepo))
    const date = c.req.param('date')
    // A future day answers like one that is not on the calendar.
    const last = today < XMAS_CALENDAR_END ? today : XMAS_CALENDAR_END
    if (!datesFrom(xmasRepo.calendar.getStart(), XMAS_CALENDAR_END).includes(date) || date > last) {
      return c.json({ error: 'No such day' }, 404)
    }
    const items = releasedItems(xmasRepo, isStarted, userId, today)
      .filter((i) => i.date === date)
      .map(({ date: _, ...item }) => item)
    return c.json({ date, items })
  })

  // ── Admin ──

  router.get('/admin/calendar', (c) => c.json({ start: xmasRepo.calendar.getStart() }))

  router.put(
    '/admin/calendar',
    zValidator('json', startSchema, (result, c) => {
      if (!result.success) return c.json({ error: 'Pick a date from November 1 to December 25, 2026' }, 422)
    }),
    (c) => {
      xmasRepo.calendar.saveStart(c.req.valid('json').start)
      return c.json({ start: xmasRepo.calendar.getStart() })
    }
  )
}
