// The Decoder (openspec/specs/xmas-gifts, "Decoder"). Mounted on the xmas router,
// whose phase gate covers these routes.
import type { Context, Hono } from 'hono'
import type { IXmasRepository } from '../repositories/interfaces'
import type { AppEnv } from '../types'
import { xmasNow } from '../utils/xmasClock'
import { xmasDate } from '../utils/xmasDay'
import { XMAS_DECODER } from '../utils/xmasDecoder'
import { clueKey, clueSorting } from '../utils/xmasMysteries'
import { snowClueId } from './xmasClueList'
import { releasedItems } from './xmasCalendar'

const GAMES = ['word', 'connections', 'snowflake']

export function addXmasDecoderRoutes(
  router: Hono<AppEnv>,
  xmasRepo: IXmasRepository,
  viewedPlayer: (c: Context<AppEnv>) => number | null | undefined,
  isStarted: () => boolean
) {
  // Solved by the player: every one of the day's games, each kind present. A
  // grid given or shared to them is not a solve.
  const solvedTheDay = (userId: number) => {
    const today = xmasDate(xmasNow(xmasRepo))
    const games = releasedItems(xmasRepo, isStarted, userId, today).filter((i) => i.date === XMAS_DECODER.day && i.kind !== 'clue')
    return GAMES.every((kind) => games.some((g) => g.kind === kind)) && games.every((g) => g.status === 'done')
  }

  // The day's grids, for the grid page to know it is one of them.
  const dayGrids = () => xmasRepo.connections.listPuzzles().filter((p) => p.releaseDate === XMAS_DECODER.day).map((p) => p.id)

  // Used up once the player has solved every story puzzle that uses the day's
  // clues. Clues linked to no puzzle never are.
  const used = (userId: number) => {
    const { moved } = clueSorting(xmasRepo, userId)
    const word = xmasRepo.words.getWord(XMAS_DECODER.day)
    return [
      ...(word ? [clueKey({ source: 'word', id: word.id })] : []),
      ...dayGrids().map((id) => clueKey({ source: 'connections', id })),
      clueKey({ source: 'snowflake', id: snowClueId(XMAS_DECODER.day) }),
    ].every((key) => moved.has(key))
  }

  // The admin always has it; viewing as a player, what that player has.
  const isOpen = (c: Context<AppEnv>) => {
    const viewed = viewedPlayer(c)
    if (viewed === undefined && c.get('userId') === 1) return true
    const userId = viewed === undefined ? c.get('userId') : viewed
    return (xmasRepo.listFamily() ?? []).some((p) => p.userId === userId) && solvedTheDay(userId as number) && !used(userId as number)
  }

  router.get('/decoder', (c) =>
    c.json(isOpen(c) ? { open: true, cards: XMAS_DECODER.cards, day: XMAS_DECODER.day, grids: dayGrids() } : { open: false })
  )

  // One card's letter at a time, so no response holds them all.
  router.get('/decoder/:card', (c) => {
    c.header('Cache-Control', 'no-store')
    if (!isOpen(c)) return c.json({ error: 'Not open yet' }, 403)
    const card = c.req.param('card')
    const letter = /^\d$/.test(card) ? XMAS_DECODER.letters[Number(card)] : undefined
    return letter ? c.json({ letter }) : c.json({ error: 'No such card' }, 404)
  })
}
