// The GIFTNET Terminal, a family status board for the TV (openspec/specs/xmas-gifts).
// The TV is in plain view of everyone, so the board is built field by field from
// an allow-list: never a password, group, bonus or clue word, a clue that some
// family member lacks, or anything about a gift but the public counts.
import { Hono, type Context } from 'hono'
import { getCookie, setCookie } from 'hono/cookie'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import { createRequireAdminMiddleware } from '../middleware/auth'
import type { ISessionRepository, IXmasRepository, XmasPlayer } from '../repositories/interfaces'
import type { AppEnv } from '../types'
import { env } from '../env'
import { clearSessionCookie, hashSessionToken, mintSessionToken, SESSION_COOKIE } from '../utils/session'
import { datesFrom, daysBetween, XMAS_CALENDAR_END } from '../utils/xmasCalendar'
import { xmasNow } from '../utils/xmasClock'
import { xmasDate } from '../utils/xmasDay'
import { PLACEHOLDER_TEXT, progress, scannedCount, type ClueWorld } from '../utils/xmasGame'
import { clueKey, clueSorting } from '../utils/xmasMysteries'
import { toOpen } from '../utils/xmasStatus'
import { xmasStage } from '../utils/xmasSystem'
import { openTogether } from '../utils/xmasOpenTogether'
import { PairingCodes } from '../utils/xmasPairing'
import { familyBoards } from './xmasBoards'
import { firstSolves, todaysBest, todaysGames, todaysPuzzles } from './xmasTvBoards'
import { dayState, releasedItems } from './xmasCalendar'
import { receivedClues } from './xmasClueList'
import { createXmasGame } from './xmasGame'
import { terminalOpening } from './xmasPresents'
import { tvFinale, versioned } from './xmasFinalePlay'
import { playContext, sendPicture } from './xmasFinale'
import { pageOf, pictureServed, solvedRepair } from '../utils/xmasPictures'
import { unlockedPuzzles } from './xmasMysteries'

export const TERMINAL_COOKIE = 'xmas_terminal'
/** The only path the browser sends the pass to. */
const TERMINAL_PATH = '/api/xmas/terminal'
const COOKIE_MAX_AGE = 60 * 60 * 24 * 90
/** How many family-wide clue texts the board is given, newest first. */
const SHARED_CLUES = 3

type Game = Pick<ReturnType<typeof createXmasGame>, 'world' | 'isStarted'>

// Each distinct clue any family member has: how many, who got the newest one
// first, and the texts that every member has, word for word, and still needs.
function clueSummary(xmasRepo: IXmasRepository, world: ClueWorld, people: XmasPlayer[]) {
  const clues = new Map<string, { userId: number; at: string; text: string; anonymous: boolean }[]>()
  for (const { userId } of people) {
    for (const clue of receivedClues(xmasRepo, world, userId)) {
      const { source, text, receivedAt } = clue
      // A solve with nothing to read is not a clue.
      if (text === null) continue
      const key = clueKey(clue)
      clues.set(key, [...(clues.get(key) ?? []), { userId, at: receivedAt, text, anonymous: source === 'tag' }])
    }
  }
  const all = [...clues]
    .map(([key, holders]) => {
      const at = holders.map((h) => h.at).sort()[0]
      return { key, holders, at, first: holders.filter((h) => h.at === at) }
    })
    .sort((a, b) => b.at.localeCompare(a.at))
  // A text goes once every member has solved every story puzzle it is linked to.
  const moved = people.map(({ userId }) => clueSorting(xmasRepo, userId).moved)
  const shared = all
    .filter(({ key }) => !moved.every((mine) => mine.has(key)))
    .filter(({ holders }) => holders.length === people.length && holders.every((h) => h.text === holders[0].text))
    .map(({ holders }) => holders[0].text)
    .filter((text) => text !== PLACEHOLDER_TEXT)
  const newest = all[0]
  return {
    found: all.length,
    // No name when several got it at once (a timed clue, or a shared solve), nor
    // ever for a clue tag, so the TV does not say who has been looking where.
    latest: newest ? { name: newest.first.length === 1 && !newest.first[0].anonymous ? people.find((p) => p.userId === newest.first[0].userId)!.name : null } : null,
    shared: shared.slice(0, SHARED_CLUES),
  }
}

/** Everything the Terminal is told. Add a field only if the whole family may see it. */
export function terminalBoard(xmasRepo: IXmasRepository, game: Game) {
  const settings = xmasRepo.getSystemSettings()
  const { phase, theme, systemName, goodAiName } = settings
  const today = xmasDate(xmasNow(xmasRepo))
  const stage = xmasStage(today, settings)
  const people = xmasRepo.listFamily() ?? []
  const family = people.map((p) => p.userId)
  const presents = xmasRepo.game.listPresents()

  const board = {
    phase,
    theme,
    stage,
    systemName,
    today,
    daysLeft: Math.max(0, daysBetween(today, XMAS_CALENDAR_END)),
    // The same counts every player can already see, in any phase.
    players: people
      .map(({ userId, name }) => ({ name, gifts: scannedCount(presents, userId) }))
      .sort((a, b) => b.gifts - a.gifts || a.name.localeCompare(b.name)),
    remaining: phase === 'opening' ? xmasRepo.listGifts().filter(toOpen).length : null,
    games: null,
  }
  if (phase === 'opening') {
    // A set being opened together: who, and box ID, paper and size of its gifts only.
    const together = openTogether(xmasRepo).current()
    return { ...board, opening: terminalOpening(xmasRepo), ...(together && { together }) }
  }
  if (phase !== 'live') return board

  const world = game.world()
  const items = family.map((userId) => releasedItems(xmasRepo, game.isStarted, userId, today))
  const calendar = datesFrom(xmasRepo.calendar.getStart(), XMAS_CALENDAR_END).map((date) => {
    const days = date > today ? [] : items.map((mine) => dayState(mine.filter((i) => i.date === date)))
    const state = date > today ? 'future' : days.every((d) => d === 'empty') ? 'empty' : 'open'
    return { date, state, done: days.filter((d) => d === 'done').length }
  })
  const todays = todaysGames(xmasRepo, game.isStarted, people, today)
  const fill = (line: string) => line.split('{ai}').join(goodAiName).split('{system}').join(systemName)

  return {
    ...board,
    games: {
      familySize: people.length,
      progress: progress(presents, family),
      calendar,
      leaderboard: familyBoards(xmasRepo, game.isStarted, people).overall,
      puzzles: todaysPuzzles(todays, people),
      best: todaysBest(todays, people),
      clues: clueSummary(xmasRepo, world, people),
      storyPuzzles: unlockedPuzzles(xmasRepo, people, world.now),
      firstSolves: firstSolves(xmasRepo, people),
      goodAiName,
      // Rudy's lines for the current stage; a restored system has none.
      lines: stage === 4 ? [] : settings.lines[stage].map(fill),
    },
  }
}

// The board as it is, until the finale is on: then what the finale has on the
// screen, with the board's figures only when the board is showing.
function sendTerminal(c: Context<AppEnv>, xmasRepo: IXmasRepository, game: Game) {
  const finale = tvFinale(xmasRepo)
  if (!finale) return c.json(terminalBoard(xmasRepo, game))
  if (finale.screen === 'board') return versioned(c, { ...terminalBoard(xmasRepo, game), finale })
  const settings = xmasRepo.getSystemSettings()
  const { theme, systemName } = settings
  return versioned(c, { theme, systemName, stage: xmasStage(xmasDate(xmasNow(xmasRepo)), settings), finale })
}

// The waiting screens, shared by the screen's routes and the admin's.
const pairings = new WeakMap<IXmasRepository, PairingCodes>()
function pairingFor(xmasRepo: IXmasRepository): PairingCodes {
  const codes = pairings.get(xmasRepo) ?? new PairingCodes()
  pairings.set(xmasRepo, codes)
  return codes
}

// Caddy appends the caller's address, so the last entry is the one to trust.
const addressOf = (c: Context<AppEnv>) => c.req.header('x-forwarded-for')?.split(',').pop()!.trim() || 'unknown'

/** Makes this browser a Terminal: a new display pass, as its cookie. */
function givePass(c: Context<AppEnv>, xmasRepo: IXmasRepository) {
  const pass = mintSessionToken()
  xmasRepo.terminal.add(hashSessionToken(pass))
  setCookie(c, TERMINAL_COOKIE, pass, {
    httpOnly: true,
    secure: env.isProd,
    sameSite: 'Strict',
    path: TERMINAL_PATH,
    maxAge: COOKIE_MAX_AGE,
  })
}

const claimSchema = z.object({ secret: z.string().min(1).max(100) })
const approveSchema = z.object({ code: z.string().min(1).max(40) })

/**
 * The pass's one route, and how a screen with no pass asks for one. Mount before
 * auth: a session or API token is no use here.
 */
export function createXmasTerminalRouter(xmasRepo: IXmasRepository) {
  const router = new Hono<AppEnv>()
  const game = createXmasGame(xmasRepo)
  const codes = pairingFor(xmasRepo)
  router.get('/terminal', (c) => {
    c.header('Cache-Control', 'no-store')
    const pass = getCookie(c, TERMINAL_COOKIE)
    if (!pass || !xmasRepo.terminal.seen(hashSessionToken(pass))) return c.json({ error: 'Unauthorized' }, 401)
    return sendTerminal(c, xmasRepo, game)
  })

  // The pass's only other thing to see: a picture of a puzzle reached, asked
  // again every time, whatever the address.
  router.get('/terminal/picture/:gameId/:symbol', (c) => {
    c.header('Cache-Control', 'no-store')
    const pass = getCookie(c, TERMINAL_COOKIE)
    if (!pass || !xmasRepo.terminal.seen(hashSessionToken(pass))) return c.json({ error: 'Unauthorized' }, 401)
    const symbol = c.req.param('symbol')
    const found = xmasRepo.finale.isOn() ? xmasRepo.finale.getGame(Number(c.req.param('gameId'))) : null
    if (!found || !pictureServed(xmasRepo.finale, (g) => playContext(xmasRepo, g), found, symbol)) return c.json({ error: 'Not found' }, 404)
    const picture = pageOf(xmasRepo.finale, (g) => playContext(xmasRepo, g), found, symbol)
    return picture ? sendPicture(c, picture) : c.json({ error: 'Not found' }, 404)
  })

  // And a repair animation, of a puzzle solved.
  router.get('/terminal/repair/:gameId/:symbol', (c) => {
    c.header('Cache-Control', 'no-store')
    const pass = getCookie(c, TERMINAL_COOKIE)
    if (!pass || !xmasRepo.terminal.seen(hashSessionToken(pass))) return c.json({ error: 'Unauthorized' }, 401)
    const found = xmasRepo.finale.isOn() ? xmasRepo.finale.getGame(Number(c.req.param('gameId'))) : null
    const repair = found && solvedRepair(xmasRepo.finale, (g) => playContext(xmasRepo, g), found, c.req.param('symbol'))
    return repair ? sendPicture(c, repair) : c.json({ error: 'Not found' }, 404)
  })

  router.post('/terminal/pair', (c) => {
    c.header('Cache-Control', 'no-store')
    const started = codes.start(addressOf(c))
    return started ? c.json(started) : c.json({ error: 'Too many screens are asking. Try again soon.' }, 429)
  })

  // Only the screen holding the secret can collect an approved pass.
  router.post('/terminal/pair/claim', zValidator('json', claimSchema), (c) => {
    c.header('Cache-Control', 'no-store')
    const status = codes.claim(c.req.valid('json').secret)
    if (status === 'approved') givePass(c, xmasRepo)
    return c.json({ status })
  })
  return router
}

/** The admin's side, on the xmas router, whose admin middleware covers /admin. */
export function addXmasTerminalRoutes(router: Hono<AppEnv>, xmasRepo: IXmasRepository, sessionRepo: ISessionRepository, game: Game) {
  const codes = pairingFor(xmasRepo)
  const status = () => ({ terminals: xmasRepo.terminal.list() })

  router.get('/admin/terminal', (c) => c.json(status()))

  // Turns this browser into a Terminal: it gets a pass and is signed out.
  // Cookie only, as there must be a session here to end.
  router.post('/admin/terminal', createRequireAdminMiddleware(sessionRepo), (c) => {
    givePass(c, xmasRepo)
    sessionRepo.deleteByHash(hashSessionToken(getCookie(c, SESSION_COOKIE)!))
    clearSessionCookie(c)
    return c.json(status())
  })

  // Lets the screen showing this code have a pass. A signed-in admin only, never a token.
  router.post('/admin/terminal/approve', createRequireAdminMiddleware(sessionRepo), zValidator('json', approveSchema), (c) => {
    if (!codes.approve(c.req.valid('json').code)) {
      return c.json({ error: 'No screen is waiting on that code. Check the code on the screen.' }, 404)
    }
    return c.json({ approved: true })
  })

  // The Remote's "disconnect every screen".
  router.delete('/admin/terminal', (c) => {
    xmasRepo.terminal.disconnectAll()
    return c.json(status())
  })

  router.delete('/admin/terminal/:id', (c) => {
    xmasRepo.terminal.disconnect(Number(c.req.param('id')))
    return c.json(status())
  })

  // The same board in an ordinary admin tab.
  router.get('/admin/terminal/board', (c) => sendTerminal(c, xmasRepo, game))
}
