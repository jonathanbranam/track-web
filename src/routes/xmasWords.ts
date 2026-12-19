// The daily Word Guess (openspec/specs/xmas-gifts). Mounted on the xmas router,
// whose admin middleware covers the /admin routes here.
import type { Context, Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import type { IXmasRepository, XmasGrantKind, XmasGuess, XmasPlayer, XmasWord } from '../repositories/interfaces'
import type { AppEnv } from '../types'
import { clueSorting } from '../utils/xmasMysteries'
import {
  isDictionaryWord,
  lieAbout,
  liePosition,
  MAX_GUESSES,
  MAX_LENGTH,
  MIN_LENGTH,
  scoreGuess,
} from '../utils/xmasWordGuess'
import { xmasDate, xmasDayStart } from '../utils/xmasDay'
import { earliest, sharedAt } from '../utils/xmasGame'
import { xmasNow } from '../utils/xmasClock'
import { env } from '../env'
import { snowflakeSolvingIndex } from '../utils/xmasSnowflake'

const letters = (min: number, max: number) =>
  z
    .string()
    .trim()
    .toLowerCase()
    .regex(new RegExp(`^[a-z]{${min},${max}}$`), `Letters only, ${min} to ${max}`)

const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/)
const wordSchema = z.object({
  word: letters(MIN_LENGTH, MAX_LENGTH),
  unlock: z.string().trim().max(1000).nullish(),
  rudyLies: z.boolean().default(false),
})
const customSchema = z.object({ words: z.array(letters(MIN_LENGTH, MAX_LENGTH)).max(500) })
const unlockSchema = z.object({
  userId: z.union([z.number().int(), z.literal('family')]),
  what: z.enum(['puzzle', 'clue']),
})
const guessSchema = z.object({ guess: z.string().trim().toLowerCase().max(20) })
const usedSchema = z.object({ used: z.boolean() })
const visitSchema = z.object({ opened: z.boolean() })
const trialSchema = z.object({ guesses: z.array(guessSchema.shape.guess).max(MAX_GUESSES) })

const validate = <T extends z.ZodTypeAny>(schema: T) =>
  zValidator('json', schema, (result, c) => {
    if (!result.success) return c.json({ error: result.error.issues[0].message }, 422)
  })

// One player's standing on one word.
export function wordStandingOf(xmasRepo: IXmasRepository, word: XmasWord, userId: number, guesses: XmasGuess[]) {
  const family = xmasRepo.listFamily() ?? []
  const mine = guesses.filter((g) => g.wordId === word.id && g.userId === userId)
  const solve = mine.find((g) => g.guess === word.word)
  const solved = !!solve
  // Every try before the current one used all its guesses; only those can be retried.
  const current = mine.slice(xmasRepo.words.countRetries(word.id, userId) * MAX_GUESSES)
  const grants = xmasRepo.words.listGrants().filter((g) => g.wordId === word.id && g.userId === userId)
  const released = word.date <= xmasDate(xmasNow(xmasRepo))
  const playable = released || grants.some((g) => g.kind === 'puzzle')
  // Only the development "mark solved" can solve a word that nobody may see yet:
  // it then stays out of sight until its date.
  const early = env.isDev && !released && !xmasRepo.words.listGrants().some((g) => g.wordId === word.id)
  // Down to the wire, one family member's solve gives everyone the clue.
  const solves = guesses.filter(
    (g) => g.wordId === word.id && g.guess === word.word && family.some((p) => p.userId === g.userId)
  )
  const shared =
    early || word.unlock === null
      ? null
      : sharedAt(solves.map((g) => g.createdAt), xmasRepo.game.getSettings(), xmasNow(xmasRepo))
  const grant = grants.find((g) => g.kind === 'clue')
  const granted = shared !== null || !!grant
  return {
    /** Every guess of every try. */
    mine,
    /** The guesses of the try in progress, or of the last one. */
    current,
    solved,
    early,
    over: solved || current.length >= MAX_GUESSES,
    playable,
    visible: playable || granted,
    clue: solved || granted ? word.unlock : null,
    /** When the player got it: their solve, else when it was given to them. */
    receivedAt: solve?.createdAt ?? earliest(grant && (grant.grantedAt ?? xmasDayStart(word.date)), shared),
  }
}

export function addXmasWordRoutes(
  router: Hono<AppEnv>,
  xmasRepo: IXmasRepository,
  viewedPlayer: (c: Context<AppEnv>) => number | null | undefined
) {
  const repo = xmasRepo.words
  const family = (): XmasPlayer[] => xmasRepo.listFamily() ?? []

  // The player a request is about: the caller, or whom the admin is viewing as.
  // Only the family plays.
  const player = (c: Context<AppEnv>) => {
    const viewed = viewedPlayer(c)
    const userId = viewed === undefined ? c.get('userId') : viewed
    if (!family().some((p) => p.userId === userId)) return null
    return { userId: userId as number, viewing: viewed !== undefined }
  }
  const notPlayer = (c: Context<AppEnv>) => c.json({ error: 'Only the family can play' }, 403)

  const standing = (word: XmasWord, userId: number, guesses: XmasGuess[]) =>
    wordStandingOf(xmasRepo, word, userId, guesses)

  const solvedBy = (word: XmasWord, guesses: XmasGuess[]) =>
    family()
      .filter((p) => guesses.some((g) => g.wordId === word.id && g.userId === p.userId && g.guess === word.word))
      .map((p) => p.name)

  // Why a guess is not taken, else null.
  const refusal = (word: XmasWord, guess: string) => {
    if (guess.length !== word.word.length || !/^[a-z]+$/.test(guess)) return `Enter ${word.word.length} letters`
    if (guess !== word.word && !repo.listCustomWords().includes(guess) && !isDictionaryWord(guess)) {
      return 'Not a word I know'
    }
    return null
  }

  // Whether Rudy lies to this player on this word: never in easier mode.
  const liesTo = (word: XmasWord, userId: number) => word.rudyLies && !xmasRepo.isEasier(userId)

  // A player's guesses with their marks, and Rudy's lie among them if he `lies`.
  const rows = (word: XmasWord, userId: number, guesses: string[], over: boolean, lies: boolean) => {
    const lie = lies ? liePosition(word.id, userId, word.word.length) : null
    return guesses.map((guess, i) => {
      const marks = scoreGuess(guess, word.word)
      let lied: number | null = null
      if (lie?.guess === i && guess !== word.word) {
        // While the game runs the tile is false; afterwards it is true, and pointed out.
        if (over) lied = lie.letter
        else marks[lie.letter] = lieAbout(marks[lie.letter])
      }
      return { guess, marks, lied }
    })
  }

  // What a player sees of a puzzle. The word itself is never included.
  const puzzle = (word: XmasWord, userId: number) => {
    const guesses = repo.listGuesses()
    const s = standing(word, userId, guesses)
    const lies = liesTo(word, userId)
    return {
      date: word.date,
      length: word.word.length,
      maxGuesses: MAX_GUESSES,
      guesses: rows(word, userId, s.current.map((g) => g.guess), s.over, lies),
      solved: s.solved,
      over: s.over,
      playable: s.playable,
      rudyMayLie: lies,
      clue: s.clue,
      solvedBy: solvedBy(word, guesses),
      taunts: xmasRepo.getTaunts().words,
    }
  }

  const markSeen = (word: XmasWord, userId: number) => {
    repo.markSeen(word.id, userId, 'puzzle')
    if (standing(word, userId, repo.listGuesses()).clue !== null) repo.markSeen(word.id, userId, 'clue')
  }

  router.get('/words', (c) => {
    const who = player(c)
    if (!who) return notPlayer(c)
    const guesses = repo.listGuesses()
    const seen = repo.listSeen(who.userId)
    const { moved } = clueSorting(xmasRepo, who.userId)
    const unseen = (wordId: number, kind: XmasGrantKind) => !seen.some((m) => m.wordId === wordId && m.kind === kind)
    const puzzles = repo.listWords().flatMap((word) => {
      const s = standing(word, who.userId, guesses)
      if (!s.visible) return []
      return {
        date: word.date,
        length: word.word.length,
        tries: s.current.length,
        solved: s.solved,
        over: s.over,
        playable: s.playable,
        hasClue: s.clue !== null,
        newPuzzle: s.playable && s.mine.length === 0 && unseen(word.id, 'puzzle'),
        newClue: !word.used && !moved.has(`word:${word.id}`) && s.clue !== null && unseen(word.id, 'clue'),
        solvedBy: solvedBy(word, guesses),
      }
    })
    return c.json({ today: xmasDate(xmasNow(xmasRepo)), puzzles: puzzles.reverse() })
  })

  // The word for a date, if this player may see it.
  const find = (c: Context<AppEnv>, userId: number) => {
    const word = repo.getWord(c.req.param('date')!)
    return word && standing(word, userId, repo.listGuesses()).visible ? word : null
  }
  const noPuzzle = (c: Context<AppEnv>) => c.json({ error: 'No such puzzle' }, 404)

  router.get('/words/:date', (c) => {
    const who = player(c)
    if (!who) return notPlayer(c)
    const word = find(c, who.userId)
    if (!word) return noPuzzle(c)
    if (!who.viewing) markSeen(word, who.userId)
    return c.json({ puzzle: puzzle(word, who.userId) })
  })

  router.post('/words/:date/guesses', validate(guessSchema), (c) => {
    const who = player(c)
    if (!who) return notPlayer(c)
    if (who.viewing) return c.json({ error: 'Viewing as a player: guesses are not recorded' }, 403)
    const word = find(c, who.userId)
    if (!word) return noPuzzle(c)
    const s = standing(word, who.userId, repo.listGuesses())
    if (!s.playable) return noPuzzle(c)
    if (s.over) return c.json({ error: 'This game is over' }, 409)
    const { guess } = c.req.valid('json')
    const error = refusal(word, guess)
    if (error) return c.json({ error }, 422)
    repo.addGuess(word.id, who.userId, guess)
    markSeen(word, who.userId)
    return c.json({ puzzle: puzzle(word, who.userId) }, 201)
  })

  // Start a fresh board after a failed try. The failed guesses stay, and count as mistakes.
  router.post('/words/:date/retry', (c) => {
    const who = player(c)
    if (!who) return notPlayer(c)
    if (who.viewing) return c.json({ error: 'Viewing as a player: guesses are not recorded' }, 403)
    const word = find(c, who.userId)
    if (!word) return noPuzzle(c)
    const s = standing(word, who.userId, repo.listGuesses())
    if (!s.playable) return noPuzzle(c)
    if (s.solved || !s.over) return c.json({ error: 'There is nothing to retry' }, 409)
    repo.addRetry(word.id, who.userId)
    return c.json({ puzzle: puzzle(word, who.userId) }, 201)
  })

  // Counts only: no path is sent, as tag pages' paths hold gift IDs.
  router.post('/visits', validate(visitSchema), (c) => {
    const who = player(c)
    if (who && !who.viewing) repo.addVisit(who.userId, c.req.valid('json').opened)
    return c.json({ ok: true })
  })

  // ── Admin ──

  const adminWords = () => {
    const guesses = repo.listGuesses()
    return {
      today: xmasDate(xmasNow(xmasRepo)),
      words: repo.listWords().map((word) => ({
        ...word,
        players: family().map((p) => {
          const s = standing(word, p.userId, guesses)
          return { ...p, guesses: s.mine.length, solved: s.solved, canPlay: s.playable, hasClue: s.clue !== null }
        }),
      })),
      customWords: repo.listCustomWords(),
    }
  }

  router.get('/admin/words', (c) => c.json(adminWords()))

  router.put('/admin/words/:date', validate(wordSchema), (c) => {
    const date = dateSchema.safeParse(c.req.param('date'))
    if (!date.success) return c.json({ error: 'Invalid date' }, 422)
    const { word, unlock, rudyLies } = c.req.valid('json')
    if (!repo.saveWord({ date: date.data, word, unlock: unlock || null, rudyLies })) {
      return c.json({ error: 'Players have guessed at this word: delete the puzzle to change it' }, 409)
    }
    return c.json(adminWords())
  })

  router.delete('/admin/words/:date', (c) =>
    repo.deleteWord(c.req.param('date')) ? c.json(adminWords()) : noPuzzle(c)
  )

  // The admin's trial game on any date, in any phase. The page keeps the
  // guesses and sends them all each time; nothing is written.
  router.post('/admin/words/:date/trial', validate(trialSchema), (c) => {
    const word = repo.getWord(c.req.param('date'))
    if (!word) return noPuzzle(c)
    const { guesses } = c.req.valid('json')
    let solved = false
    for (const guess of guesses) {
      if (solved) return c.json({ error: 'This game is over' }, 409)
      const error = refusal(word, guess)
      if (error) return c.json({ error }, 422)
      solved = guess === word.word
    }
    const over = solved || guesses.length >= MAX_GUESSES
    return c.json({
      puzzle: {
        date: word.date,
        length: word.word.length,
        maxGuesses: MAX_GUESSES,
        guesses: rows(word, c.get('userId'), guesses, over, word.rudyLies),
        solved,
        over,
        playable: true,
        rudyMayLie: word.rudyLies,
        clue: solved ? word.unlock : null,
        solvedBy: [],
        taunts: xmasRepo.getTaunts().words,
      },
    })
  })

  // Open a puzzle early, or hand out its clue, whether or not it is solved.
  router.post('/admin/words/:date/unlock', validate(unlockSchema), (c) => {
    const word = repo.getWord(c.req.param('date'))
    if (!word) return noPuzzle(c)
    const { userId, what } = c.req.valid('json')
    const ids = family().map((p) => p.userId).filter((id) => userId === 'family' || id === userId)
    if (ids.length === 0) return c.json({ error: 'No such player' }, 404)
    repo.grant(word.id, ids, what)
    return c.json(adminWords())
  })

  router.put('/admin/words/:date/used', validate(usedSchema), (c) => {
    const word = repo.getWord(c.req.param('date'))
    if (!word) return noPuzzle(c)
    repo.setUsed(word.id, c.req.valid('json').used)
    return c.json(adminWords())
  })

  router.put('/admin/custom-words', validate(customSchema), (c) => {
    repo.setCustomWords(c.req.valid('json').words)
    return c.json(adminWords())
  })

  // Per family member and xmas date (from 6 AM Eastern), newest first.
  router.get('/admin/activity', (c) => {
    const visits = repo.listVisits()
    const guesses = repo.listGuesses()
    const words = new Map(repo.listWords().map((w) => [w.id, w.word]))
    const players = family().map(({ userId, name }) => {
      const days = new Map<string, { date: string; visits: number; views: number; games: number; guesses: number; solves: number }>()
      const day = (at: string) => {
        const date = xmasDate(new Date(at))
        let found = days.get(date)
        if (!found) days.set(date, (found = { date, visits: 0, views: 0, games: 0, guesses: 0, solves: 0 }))
        return found
      }
      for (const v of visits.filter((v) => v.userId === userId)) {
        const d = day(v.createdAt)
        d.views++
        if (v.opened) d.visits++
      }
      const started = new Set<number>()
      for (const g of guesses.filter((g) => g.userId === userId)) {
        const d = day(g.createdAt)
        d.guesses++
        // A game counts on the day of its first guess.
        if (!started.has(g.wordId)) d.games++
        started.add(g.wordId)
        if (words.get(g.wordId) === g.guess) d.solves++
      }
      // A Connections board counts as a game too, once per puzzle.
      const boards = new Set<number>()
      const solvedGroups = new Map<number, Set<number>>()
      for (const g of xmasRepo.connections.listGuesses().filter((g) => g.userId === userId && g.words)) {
        const d = day(g.createdAt)
        d.guesses++
        if (!boards.has(g.puzzleId)) d.games++
        boards.add(g.puzzleId)
        if (g.level === null) continue
        const found = solvedGroups.get(g.puzzleId) ?? new Set<number>()
        solvedGroups.set(g.puzzleId, found)
        if (!found.has(g.level) && found.add(g.level).size === 4) d.solves++
      }
      // A Snowflake counts as a game too; only accepted words are kept, so only those are guesses.
      for (const puzzle of xmasRepo.snowflakes.listPuzzles()) {
        const found = xmasRepo.snowflakes.listFinds(puzzle.date).filter((f) => f.userId === userId)
        const solving = snowflakeSolvingIndex(puzzle, found.map((f) => f.word))
        for (const [i, f] of found.entries()) {
          const d = day(f.createdAt)
          d.guesses++
          if (i === 0) d.games++
          if (i === solving) d.solves++
        }
      }
      return { userId, name, days: [...days.values()].sort((a, b) => b.date.localeCompare(a.date)) }
    })
    return c.json({ players })
  })
}
