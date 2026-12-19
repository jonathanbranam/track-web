// The Connections mini game (openspec/specs/xmas-gifts). Mounted on the xmas
// router, whose admin middleware covers the /admin routes here.
import type { Context, Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import type { IXmasRepository, XmasConnGuess, XmasConnPuzzle, XmasGrantKind, XmasPlayer } from '../repositories/interfaces'
import type { AppEnv } from '../types'
import { clueSorting } from '../utils/xmasMysteries'
import { board, gridNames, judge, LOST_TILE, MAX_MISTAKES, shuffled, wordKey } from '../utils/xmasConnections'
import { earliest, sharedAt } from '../utils/xmasGame'
import { fakeToday, xmasNow } from '../utils/xmasClock'
import { env } from '../env'
import { xmasDate, xmasDayStart } from '../utils/xmasDay'

const boardsOf = (xmasRepo: IXmasRepository, puzzleId: number) => {
  const all = xmasRepo.connections.listGuesses().filter((g) => g.puzzleId === puzzleId)
  return (userId: number) => board(all.filter((g) => g.userId === userId))
}

// Out for the whole family: its day has come and, if it waits for the puzzle, that has started.
export const isReleasedGrid = (xmasRepo: IXmasRepository, isStarted: () => boolean, puzzle: XmasConnPuzzle) =>
  puzzle.releaseDate <= xmasDate(xmasNow(xmasRepo)) && (!puzzle.needsStart || isStarted())

// One player's standing on one puzzle.
export function standingOf(xmasRepo: IXmasRepository, isStarted: () => boolean, puzzle: XmasConnPuzzle, userId: number) {
  const boardOf = boardsOf(xmasRepo, puzzle.id)
  const mine = boardOf(userId)
  const solves = (xmasRepo.listFamily() ?? []).flatMap((p) => {
    const at = boardOf(p.userId).solvedAt
    return at ? [{ name: p.name, at }] : []
  })
  const grants = xmasRepo.connections.listGrants().filter((g) => g.puzzleId === puzzle.id && g.userId === userId)
  const grant = grants.find((g) => g.kind === 'clue')
  const released = isReleasedGrid(xmasRepo, isStarted, puzzle)
  const playable = released || grants.some((g) => g.kind === 'puzzle')
  // Only the development "mark solved" can solve a grid that nobody may see yet:
  // it then stays out of sight until its release.
  const early = env.isDev && !released && !xmasRepo.connections.listGrants().some((g) => g.puzzleId === puzzle.id)
  // Down to the wire, one family member's solve gives everyone the clue.
  const shared =
    early || puzzle.unlock === null ? null : sharedAt(solves.map((s) => s.at), xmasRepo.game.getSettings(), xmasNow(xmasRepo))
  const granted = shared !== null || !!grant
  return {
    ...mine,
    early,
    playable,
    visible: playable || granted,
    clue: mine.solvedAt || granted ? puzzle.unlock : null,
    solvedBy: solves.map((s) => s.name),
    /** When the player got it: their solve, else when it was given to them. */
    receivedAt:
      mine.solvedAt ?? earliest(grant && (grant.grantedAt ?? xmasDayStart(puzzle.releaseDate)), shared),
  }
}

/**
 * The names a player sees for the grids they can see (see gridNames). The one
 * place the numbering is computed: every screen that names a grid reads it here.
 */
export function gridNamesFor(xmasRepo: IXmasRepository, isStarted: () => boolean, userId: number) {
  const visible = xmasRepo.connections.listPuzzles().filter((p) => standingOf(xmasRepo, isStarted, p, userId).visible)
  return gridNames(visible)
}

const word = z.string().trim().min(1).max(20)
const puzzleSchema = z
  .object({
    releaseDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    needsStart: z.boolean().default(false),
    unlock: z.string().trim().max(1000).nullish(),
    retryMinutes: z.number().int().min(0).max(1440).default(0),
    groups: z
      .array(z.object({ name: z.string().trim().min(1).max(60), words: z.array(word).length(4) }))
      .length(4)
      .refine((groups) => new Set(groups.flatMap((g) => g.words.map(wordKey))).size === 16, 'All 16 words must differ'),
    brokenWord: z.string().trim().max(20).nullish(),
  })
  .refine((p) => !p.brokenWord || p.groups.some((g) => g.words.map(wordKey).includes(wordKey(p.brokenWord!))), {
    path: ['brokenWord'],
    message: 'The broken word must be one of the 16',
  })
const unlockSchema = z.object({
  userId: z.union([z.number().int(), z.literal('family')]),
  what: z.enum(['puzzle', 'clue']),
})
const usedSchema = z.object({ used: z.boolean() })
const guessSchema = z.object({ words: z.array(z.union([word, z.literal(LOST_TILE)])).length(4) })
// Every guess of a trial so far, oldest first; null is a retry.
const trialSchema = z.object({ guesses: z.array(guessSchema.shape.words.nullable()).max(500) })

const validate = <T extends z.ZodTypeAny>(schema: T) =>
  zValidator('json', schema, (result, c) => {
    if (!result.success) {
      const issue = result.error.issues[0]
      return c.json({ error: `${issue.path.join('.')}: ${issue.message}` }, 422)
    }
  })

export function addXmasConnectionsRoutes(
  router: Hono<AppEnv>,
  xmasRepo: IXmasRepository,
  viewedPlayer: (c: Context<AppEnv>) => number | null | undefined,
  isStarted: () => boolean
) {
  const repo = xmasRepo.connections
  const family = (): XmasPlayer[] => xmasRepo.listFamily() ?? []

  // The player a request is about; only the family plays.
  const player = (c: Context<AppEnv>) => {
    const viewed = viewedPlayer(c)
    const userId = viewed === undefined ? c.get('userId') : viewed
    if (!family().some((p) => p.userId === userId)) return null
    return { userId: userId as number, viewing: viewed !== undefined }
  }
  const notPlayer = (c: Context<AppEnv>) => c.json({ error: 'Only the family can play' }, 403)
  const noPuzzle = (c: Context<AppEnv>) => c.json({ error: 'No such puzzle' }, 404)

  const standing = (puzzle: XmasConnPuzzle, userId: number) => standingOf(xmasRepo, isStarted, puzzle, userId)

  // The board as a player sees it. A group is included only once they have found it.
  const tilesView = (puzzle: XmasConnPuzzle, userId: number, s: ReturnType<typeof board>) => {
    const found = s.round.flatMap((g) =>
      g.level === null ? [] : [{ level: g.level, name: puzzle.groups[g.level].name, words: puzzle.groups[g.level].words }]
    )
    const done = new Set(found.flatMap((g) => g.words.map(wordKey)))
    // A broken tile's word is swapped out before shuffling, so neither the tile nor its place gives it away.
    const hidden = puzzle.brokenWord && wordKey(puzzle.brokenWord)
    const left = puzzle.groups
      .flatMap((g) => g.words)
      .filter((w) => !done.has(wordKey(w)))
      .map((w) => (wordKey(w) === hidden ? LOST_TILE : w))
    const last = s.round.at(-1)
    return {
      id: puzzle.id,
      // Shuffled differently for each player and each try.
      tiles: shuffled(left, `${puzzle.id}:${userId}:${s.tries}`),
      found,
      /** The tile among `tiles` that is broken, if it is still on the board. */
      lostTile: left.includes(LOST_TILE) ? LOST_TILE : null,
      mistakes: s.mistakes,
      maxMistakes: MAX_MISTAKES,
      solved: s.solvedAt !== null,
      failed: s.failed,
      retryAt:
        s.failed && last ? new Date(Date.parse(last.createdAt) + puzzle.retryMinutes * 60_000).toISOString() : null,
      // Only under a fake today (development): the clock the page counts down by.
      ...(fakeToday(xmasRepo) !== null && { devNow: xmasNow(xmasRepo).toISOString() }),
    }
  }

  const view = (puzzle: XmasConnPuzzle, userId: number) => {
    const s = standing(puzzle, userId)
    const shown = tilesView(puzzle, userId, s)
    return {
      ...shown,
      name: gridNamesFor(xmasRepo, isStarted, userId).get(puzzle.id)?.name ?? '',
      tiles: s.playable ? shown.tiles : [],
      playable: s.playable,
      clue: s.clue,
      solvedBy: s.solvedBy,
      taunts: xmasRepo.getTaunts().connections,
      /** This player's own easier mode: no shuffle of Rudy's. */
      easier: xmasRepo.isEasier(userId),
    }
  }

  // Judges four words on a board, or says why they are not taken.
  const attempt = (puzzle: XmasConnPuzzle, s: ReturnType<typeof board>, words: string[]) => {
    if (s.solvedAt || s.failed) return { error: 'This game is over', status: 409 as const }
    // The broken tile is picked by its stand-in; its word itself is not on the board.
    const hidden = puzzle.brokenWord && wordKey(puzzle.brokenWord)
    const keys = words.map(wordKey).map((k) => (k === LOST_TILE ? (hidden ?? k) : k === hidden ? LOST_TILE : k))
    const done = new Set(s.round.flatMap((g) => (g.level === null ? [] : puzzle.groups[g.level].words.map(wordKey))))
    const all = puzzle.groups.flatMap((g) => g.words.map(wordKey))
    if (new Set(keys).size !== 4 || !keys.every((k) => all.includes(k) && !done.has(k))) {
      return { error: 'Pick four of the words on the board', status: 422 as const }
    }
    if (s.round.some((g) => g.words!.every((w) => keys.includes(wordKey(w))))) {
      return { error: 'You already tried those four', status: 409 as const }
    }
    const { level, oneAway } = judge(puzzle, keys)
    const result = level !== null ? ('right' as const) : oneAway ? ('one-away' as const) : ('wrong' as const)
    return { keys, level, result }
  }

  const markSeen = (puzzle: XmasConnPuzzle, userId: number) => {
    repo.markSeen(puzzle.id, userId, 'puzzle')
    if (standing(puzzle, userId).clue !== null) repo.markSeen(puzzle.id, userId, 'clue')
  }

  router.get('/connections', (c) => {
    const who = player(c)
    if (!who) return notPlayer(c)
    const seen = repo.listSeen(who.userId)
    const { moved } = clueSorting(xmasRepo, who.userId)
    const unseen = (id: number, kind: XmasGrantKind) => !seen.some((m) => m.puzzleId === id && m.kind === kind)
    const names = gridNamesFor(xmasRepo, isStarted, who.userId)
    const today = xmasDate(xmasNow(xmasRepo))
    const puzzles = repo.listPuzzles().flatMap((puzzle) => {
      const s = standing(puzzle, who.userId)
      if (!s.visible) return []
      return {
        id: puzzle.id,
        releaseDate: puzzle.releaseDate,
        today: puzzle.releaseDate === today,
        name: names.get(puzzle.id)?.name ?? '',
        guesses: s.guesses,
        solved: s.solvedAt !== null,
        failed: s.failed,
        playable: s.playable,
        hasClue: s.clue !== null,
        newPuzzle: s.playable && s.guesses === 0 && unseen(puzzle.id, 'puzzle'),
        newClue: !puzzle.used && !moved.has(`connections:${puzzle.id}`) && s.clue !== null && unseen(puzzle.id, 'clue'),
        solvedBy: s.solvedBy,
      }
    })
    // Newest release day first; the grids of one day in their numbered order.
    puzzles.sort((a, b) => (a.releaseDate === b.releaseDate ? a.id - b.id : a.releaseDate < b.releaseDate ? 1 : -1))
    return c.json({ puzzles: puzzles.map(({ releaseDate: _, ...p }) => p) })
  })

  // The puzzle in the path, if this player may see it.
  const find = (c: Context<AppEnv>, userId: number) => {
    const puzzle = repo.getPuzzle(Number(c.req.param('id')))
    return puzzle && standing(puzzle, userId).visible ? puzzle : null
  }

  router.get('/connections/:id', (c) => {
    const who = player(c)
    if (!who) return notPlayer(c)
    const puzzle = find(c, who.userId)
    if (!puzzle) return noPuzzle(c)
    if (!who.viewing) markSeen(puzzle, who.userId)
    return c.json({ puzzle: view(puzzle, who.userId) })
  })

  // A playable puzzle the caller may act on, or the refusal.
  const acting = (c: Context<AppEnv>) => {
    const who = player(c)
    if (!who) return { refusal: notPlayer(c) }
    if (who.viewing) return { refusal: c.json({ error: 'Viewing as a player: guesses are not recorded' }, 403) }
    const puzzle = find(c, who.userId)
    if (!puzzle) return { refusal: noPuzzle(c) }
    const s = standing(puzzle, who.userId)
    return s.playable ? { puzzle, s, userId: who.userId } : { refusal: noPuzzle(c) }
  }

  router.post('/connections/:id/guesses', validate(guessSchema), (c) => {
    const { refusal, puzzle, s, userId } = acting(c)
    if (refusal) return refusal
    const tried = attempt(puzzle, s, c.req.valid('json').words)
    if ('error' in tried) return c.json({ error: tried.error }, tried.status)
    repo.addGuess(puzzle.id, userId, tried.keys, tried.level)
    markSeen(puzzle, userId)
    return c.json({ result: tried.result, puzzle: view(puzzle, userId) }, 201)
  })

  router.post('/connections/:id/retry', (c) => {
    const { refusal, puzzle, userId } = acting(c)
    if (refusal) return refusal
    const { retryAt } = view(puzzle, userId)
    if (!retryAt) return c.json({ error: 'There is nothing to retry' }, 409)
    if (Date.parse(retryAt) > xmasNow(xmasRepo).getTime()) return c.json({ error: 'Not yet: Rudy is still locking you out' }, 409)
    repo.addGuess(puzzle.id, userId, null, null)
    return c.json({ puzzle: view(puzzle, userId) }, 201)
  })

  // ── Admin ──

  const adminPuzzles = () => ({
    puzzles: repo.listPuzzles().map((puzzle) => ({
      ...puzzle,
      players: family().map((p) => {
        const s = standing(puzzle, p.userId)
        return {
          ...p,
          tries: s.tries,
          guesses: s.guesses,
          mistakes: s.allMistakes,
          solved: s.solvedAt !== null,
          canPlay: s.playable,
          hasClue: s.clue !== null,
        }
      }),
    })),
  })

  const save = (c: Context<AppEnv>, id: number | null, input: z.infer<typeof puzzleSchema>) => {
    // Stored as the group spells it; absent, null or empty means no broken tile.
    const broken = input.brokenWord ? wordKey(input.brokenWord) : null
    const brokenWord = input.groups.flatMap((g) => g.words).find((w) => wordKey(w) === broken) ?? null
    return repo.savePuzzle(id, { ...input, unlock: input.unlock || null, brokenWord })
      ? c.json(adminPuzzles())
      : c.json({ error: 'Players have guessed at these groups: delete the puzzle to change them' }, 409)
  }

  router.get('/admin/connections', (c) => c.json(adminPuzzles()))
  router.post('/admin/connections', validate(puzzleSchema), (c) => save(c, null, c.req.valid('json')))
  router.put('/admin/connections/:id', validate(puzzleSchema), (c) => {
    const puzzle = repo.getPuzzle(Number(c.req.param('id')))
    return puzzle ? save(c, puzzle.id, c.req.valid('json')) : noPuzzle(c)
  })
  router.delete('/admin/connections/:id', (c) =>
    repo.deletePuzzle(Number(c.req.param('id'))) ? c.json(adminPuzzles()) : noPuzzle(c)
  )

  router.put('/admin/connections/:id/used', validate(usedSchema), (c) =>
    repo.setUsed(Number(c.req.param('id')), c.req.valid('json').used) ? c.json(adminPuzzles()) : noPuzzle(c)
  )

  // The admin's trial game on any date, in any phase. The page keeps the
  // guesses and sends them all each time; nothing is written.
  router.post('/admin/connections/:id/trial', validate(trialSchema), (c) => {
    const puzzle = repo.getPuzzle(Number(c.req.param('id')))
    if (!puzzle) return noPuzzle(c)
    const userId = c.get('userId')
    const made: XmasConnGuess[] = []
    const add = (words: string[] | null, level: number | null) =>
      made.push({ puzzleId: puzzle.id, userId, words, level, createdAt: xmasNow(xmasRepo).toISOString() })
    let result: 'right' | 'one-away' | 'wrong' | null = null
    for (const words of c.req.valid('json').guesses) {
      const s = board(made)
      if (!words) {
        // The wait is the page's to count down; a trial has no stored times.
        if (!s.failed) return c.json({ error: 'There is nothing to retry' }, 409)
        add(null, null)
        result = null
        continue
      }
      const tried = attempt(puzzle, s, words)
      if ('error' in tried) return c.json({ error: tried.error }, tried.status)
      add(tried.keys, tried.level)
      result = tried.result
    }
    const s = board(made)
    return c.json({
      result,
      puzzle: {
        ...tilesView(puzzle, userId, s),
        // The admin sees every grid, so the number counts all of them on the day.
        name: gridNames(repo.listPuzzles()).get(puzzle.id)?.name ?? '',
        playable: true,
        clue: s.solvedAt ? puzzle.unlock : null,
        solvedBy: [],
        easier: false,
        taunts: xmasRepo.getTaunts().connections,
      },
    })
  })

  // Open a puzzle early, or hand out its clue, whether or not it is solved.
  router.post('/admin/connections/:id/unlock', validate(unlockSchema), (c) => {
    const puzzle = repo.getPuzzle(Number(c.req.param('id')))
    if (!puzzle) return noPuzzle(c)
    const { userId, what } = c.req.valid('json')
    const ids = family().map((p) => p.userId).filter((id) => userId === 'family' || id === userId)
    if (ids.length === 0) return c.json({ error: 'No such player' }, 404)
    repo.grant(puzzle.id, ids, what)
    return c.json(adminPuzzles())
  })
}
