// Snowflake, the seven-letter word game (openspec/specs/xmas-gifts). Mounted on
// the xmas router, whose admin middleware covers the /admin routes here. No
// response to a player may hold a bonus or clue word they have not found, its
// length until they ask for the hint, or which of the two it is.
import type { Context, Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import type { IXmasRepository, XmasPlayer, XmasSnowflake } from '../repositories/interfaces'
import type { AppEnv } from '../types'
import { clueSorting } from '../utils/xmasMysteries'
import { xmasNow } from '../utils/xmasClock'
import { env } from '../env'
import { isBlizzard, snowflakeDictionaryWords, snowflakeFault, snowflakeScore, snowflakeSolvingIndex, SNOW_MIN_LENGTH } from '../utils/xmasSnowflake'
import { sharedAt } from '../utils/xmasGame'
import { xmasDate } from '../utils/xmasDay'
import { snowClueId } from './xmasClueList'

const DATE = /^\d{4}-\d{2}-\d{2}$/
const lower = z.string().trim().toLowerCase()
const lettersSchema = lower
  .regex(/^[a-z]{7}$/, 'Seven letters')
  .refine((l) => new Set(l).size === 7, 'The seven letters must all differ')
const centreSchema = lower.regex(/^[a-z]$/, 'One letter')
const pointsSchema = z.object({ letters: lettersSchema, centre: centreSchema })
const puzzleSchema = z
  .object({
    letters: lettersSchema,
    centre: centreSchema,
    words: z
      .array(lower.regex(/^[a-z]{1,30}$/, 'Letters only'))
      .max(30)
      .refine((w) => new Set(w).size === w.length, 'A bonus word is listed twice'),
    /** Which of the words are clue words. Left out, the puzzle's marks are kept. */
    clues: z.array(lower).max(30).optional(),
    /** Only kept when there are no bonus words. */
    goal: z.number().int().min(1).max(10000).nullish(),
    unlock: z.string().trim().max(1000).nullish(),
  })
  .strict()
  .refine((p) => p.words.length > 0 || p.goal != null, 'Give bonus words or a points goal')
const entry = z.string().trim().toLowerCase().min(1).max(40)
const guessSchema = z.object({ word: entry })
// Every entry of a trial so far, oldest first.
const trialSchema = z.object({ words: z.array(entry).max(1000), hint: z.boolean().default(false), patterns: z.number().int().min(0).max(30).default(0) })

const validate = <T extends z.ZodTypeAny>(schema: T) =>
  zValidator('json', schema, (result, c) => {
    if (result.success) return
    const { path, message } = result.error.issues[0]
    return c.json({ error: path.length ? `${path.join('.')}: ${message}` : message }, 422)
  })

/** Hints cost points on the Snowflakes dated this day or later; earlier ones stay free. */
export const SNOW_HINT_FROM = '2026-12-21'
export const SNOW_HINT_COST = 5

/** The pattern of a word: blanks, with the centre letter shown wherever it occurs. */
export const snowPattern = (word: string, centre: string) => [...word].map((l) => (l === centre ? l : '_')).join('')

export type XmasSnowflakeResult = 'clue' | 'bonus' | 'word' | 'short' | 'letters' | 'centre' | 'found' | 'unknown'

/** Judges one entry against what has been found. */
function judge(puzzle: XmasSnowflake, found: string[], word: string): XmasSnowflakeResult {
  const fault = snowflakeFault(word, puzzle.letters, puzzle.centre)
  if (fault) return fault
  if (found.includes(word)) return 'found'
  if (puzzle.clues.includes(word)) return 'clue'
  if (puzzle.words.includes(word)) return 'bonus'
  return puzzle.accepted.includes(word) ? 'word' : 'unknown'
}

// Shortest first; the press order breaks ties.
const byPressOrder = (pressed: string[]) => (a: string, b: string) => a.length - b.length || pressed.indexOf(a) - pressed.indexOf(b)

/** The word the next pattern press shows: the shortest hidden one without a pattern. */
const nextPatternWord = (puzzle: XmasSnowflake, found: string[], pressed: string[]) =>
  puzzle.words
    .filter((w) => !found.includes(w) && !pressed.includes(w))
    .sort((a, b) => a.length - b.length || a.localeCompare(b))[0]

const isAccepted = (result: XmasSnowflakeResult) => result === 'clue' || result === 'bonus' || result === 'word'

const solvedBy = (puzzle: XmasSnowflake, found: string[]) => snowflakeSolvingIndex(puzzle, found) !== -1

// Out for the whole family: its day has come.
export const isReleasedSnowflake = (xmasRepo: IXmasRepository, puzzle: XmasSnowflake) =>
  puzzle.date <= xmasDate(xmasNow(xmasRepo))

/** The score shown for what has been found, less what the hints cost. */
export function snowScoreOf(puzzle: XmasSnowflake, found: string[], hint: boolean, patternWords: string[]) {
  const price = puzzle.date >= SNOW_HINT_FROM ? SNOW_HINT_COST : 0
  const hintCost = price * ((hint ? 1 : 0) + patternWords.length)
  return { score: Math.max(0, snowflakeScore(found, puzzle.letters, puzzle.words) - hintCost), hintCost, price }
}

// One player's standing on one puzzle.
export function snowStandingOf(xmasRepo: IXmasRepository, puzzle: XmasSnowflake, userId: number) {
  const finds = xmasRepo.snowflakes.listFinds(puzzle.date)
  const solveOf = (id: number) => {
    // Finds are in order, so the solving word's time is the solve's.
    const own = finds.filter((f) => f.userId === id)
    return own[snowflakeSolvingIndex(puzzle, own.map((f) => f.word))]?.createdAt ?? null
  }
  const mine = finds.filter((f) => f.userId === userId)
  const solvedAt = solveOf(userId)
  const solves = (xmasRepo.listFamily() ?? []).flatMap((p) => {
    const at = solveOf(p.userId)
    return at ? [{ name: p.name, at }] : []
  })
  // Only the development "mark solved" can solve one that is not out yet: it then
  // stays out of sight until its date.
  const early = env.isDev && !isReleasedSnowflake(xmasRepo, puzzle)
  // Down to the wire, one family member's solve gives everyone the unlock.
  const shared =
    early || puzzle.unlock === null
      ? null
      : sharedAt(solves.map((s) => s.at), xmasRepo.game.getSettings(), xmasNow(xmasRepo))
  return {
    words: mine.map((f) => f.word),
    finds: mine,
    solvedAt,
    early,
    hinted: xmasRepo.snowflakes.listHints(puzzle.date).some((h) => h.userId === userId),
    /** The words whose pattern the player has pressed for, in press order. */
    patternWords: xmasRepo.snowflakes.listPatternHints(puzzle.date).filter((h) => h.userId === userId).map((h) => h.word),
    clue: solvedAt || shared ? puzzle.unlock : null,
    solvedBy: solves.map((s) => s.name),
    /** When the player got the unlock: their solve, else when it was shared. */
    receivedAt: solvedAt ?? shared,
  }
}

export function addXmasSnowflakeRoutes(
  router: Hono<AppEnv>,
  xmasRepo: IXmasRepository,
  viewedPlayer: (c: Context<AppEnv>) => number | null | undefined
) {
  const repo = xmasRepo.snowflakes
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

  const isReleased = (puzzle: XmasSnowflake) => isReleasedSnowflake(xmasRepo, puzzle)
  const released = (c: Context<AppEnv>) => {
    const puzzle = repo.getPuzzle(c.req.param('date')!)
    return puzzle && isReleased(puzzle) ? puzzle : null
  }

  const wordsOf = (date: string, userId: number) =>
    repo.listFinds(date).filter((f) => f.userId === userId).map((f) => f.word)

  /** The puzzle as someone who has found `found` sees it. */
  const boardView = (puzzle: XmasSnowflake, found: string[], hint: boolean, patternWords: string[]) => {
    const solved = solvedBy(puzzle, found)
    const { score, hintCost, price } = snowScoreOf(puzzle, found, hint, patternWords)
    const hidden = puzzle.words.filter((w) => !found.includes(w))
    return {
      date: puzzle.date,
      centre: puzzle.centre,
      outer: [...puzzle.letters].filter((l) => l !== puzzle.centre),
      /** How many bonus words there are. */
      total: puzzle.words.length,
      /** With no bonus words, the score that solves it. */
      goal: puzzle.goal,
      bonusWords: found.filter((w) => puzzle.words.includes(w)),
      /** Which of the bonus words found are clue words. */
      clueWords: found.filter((w) => puzzle.clues.includes(w)),
      regularWords: found.filter((w) => !puzzle.words.includes(w)),
      blizzards: found.filter((w) => isBlizzard(w, puzzle.letters)),
      score,
      /** Points the hints have cost so far, and what the next hint costs. */
      hintCost,
      hintPrice: price,
      solved,
      unlock: solved ? puzzle.unlock : null,
      // In size order, so they say nothing of which word is which.
      hint: hint ? puzzle.words.filter((w) => !found.includes(w)).map((w) => w.length).sort((a, b) => a - b) : null,
      // Only the patterns pressed for, of words not found; never a word.
      patterns: hint
        ? hidden.filter((w) => patternWords.includes(w)).sort(byPressOrder(patternWords)).map((w) => snowPattern(w, puzzle.centre))
        : [],
      /** Hidden words still without a pattern (what more presses can show). */
      patternsLeft: hint ? hidden.filter((w) => !patternWords.includes(w)).length : 0,
      taunts: xmasRepo.getTaunts().snowflake,
    }
  }

  const view = (puzzle: XmasSnowflake, userId: number) => {
    const s = snowStandingOf(xmasRepo, puzzle, userId)
    return {
      ...boardView(puzzle, s.words, s.hinted, s.patternWords),
      unlock: s.clue,
      solvedBy: s.solvedBy,
      /** Easier mode: nothing shuffles by itself. */
      easier: xmasRepo.isEasier(userId),
    }
  }

  const markSeen = (puzzle: XmasSnowflake, userId: number) => {
    repo.markSeen(puzzle.date, userId, 'puzzle')
    if (snowStandingOf(xmasRepo, puzzle, userId).clue !== null) repo.markSeen(puzzle.date, userId, 'clue')
  }

  router.get('/snowflakes', (c) => {
    const who = player(c)
    if (!who) return notPlayer(c)
    const seen = repo.listSeen(who.userId)
    const { moved } = clueSorting(xmasRepo, who.userId)
    const unseen = (date: string, kind: 'puzzle' | 'clue') => !seen.some((m) => m.date === date && m.kind === kind)
    const today = xmasDate(xmasNow(xmasRepo))
    const puzzles = repo.listPuzzles().filter(isReleased).map((puzzle) => {
      const s = snowStandingOf(xmasRepo, puzzle, who.userId)
      const started = s.words.length > 0
      return {
        date: puzzle.date,
        today: puzzle.date === today,
        found: s.words.filter((w) => puzzle.words.includes(w)).length,
        total: puzzle.words.length,
        score: boardView(puzzle, s.words, s.hinted, s.patternWords).score,
        hintCost: boardView(puzzle, s.words, s.hinted, s.patternWords).hintCost,
        goal: puzzle.goal,
        started,
        solved: s.solvedAt !== null,
        newPuzzle: !started && !s.hinted && unseen(puzzle.date, 'puzzle'),
        newClue: !moved.has(`snowflake:${snowClueId(puzzle.date)}`) && s.clue !== null && unseen(puzzle.date, 'clue'),
      }
    })
    return c.json({ puzzles })
  })

  router.get('/snowflakes/:date', (c) => {
    const who = player(c)
    if (!who) return notPlayer(c)
    const puzzle = released(c)
    if (!puzzle) return noPuzzle(c)
    if (!who.viewing) markSeen(puzzle, who.userId)
    return c.json({ puzzle: view(puzzle, who.userId) })
  })

  // A puzzle the caller may act on, or the refusal.
  const acting = (c: Context<AppEnv>) => {
    const who = player(c)
    if (!who) return { refusal: notPlayer(c) }
    if (who.viewing) return { refusal: c.json({ error: 'Viewing as a player: nothing is recorded' }, 403) }
    const puzzle = released(c)
    return puzzle ? { puzzle, userId: who.userId } : { refusal: noPuzzle(c) }
  }

  router.post('/snowflakes/:date/guesses', validate(guessSchema), (c) => {
    const { refusal, puzzle, userId } = acting(c)
    if (refusal) return refusal
    const { word } = c.req.valid('json')
    const result = judge(puzzle, wordsOf(puzzle.date, userId), word)
    if (isAccepted(result)) repo.addFind(puzzle.date, userId, word)
    markSeen(puzzle, userId)
    return c.json({ result, puzzle: view(puzzle, userId) })
  })

  router.post('/snowflakes/:date/hint', (c) => {
    const { refusal, puzzle, userId } = acting(c)
    if (refusal) return refusal
    if (!puzzle.words.length) return c.json({ error: 'This one has no bonus words' }, 409)
    repo.addHint(puzzle.date, userId)
    markSeen(puzzle, userId)
    return c.json({ puzzle: view(puzzle, userId) })
  })

  router.post('/snowflakes/:date/pattern', (c) => {
    const { refusal, puzzle, userId } = acting(c)
    if (refusal) return refusal
    const s = snowStandingOf(xmasRepo, puzzle, userId)
    if (!s.hinted) return c.json({ error: 'Ask how long the words are first' }, 409)
    const word = nextPatternWord(puzzle, s.words, s.patternWords)
    if (!word) return c.json({ error: 'No hidden word is left without its pattern' }, 409)
    repo.addPatternHint(puzzle.date, userId, word)
    markSeen(puzzle, userId)
    return c.json({ puzzle: view(puzzle, userId) })
  })

  // ── Admin ──

  const isPlayed = (date: string) => repo.listFinds(date).length > 0 || repo.listHints(date).length > 0

  const adminPuzzles = () => ({
    puzzles: repo.listPuzzles().map(({ accepted, ...puzzle }) => ({
      ...puzzle,
      /** Dictionary words accepted as well as the bonus words. */
      regularCount: accepted.filter((w) => !puzzle.words.includes(w)).length,
      /** Dictionary words using all seven letters. */
      blizzardWords: accepted.filter((w) => isBlizzard(w, puzzle.letters)),
      /** What all its words are worth together. */
      points: snowflakeScore([...new Set([...puzzle.words, ...accepted])], puzzle.letters, puzzle.words),
      played: isPlayed(puzzle.date),
      players: family().map((p) => {
        const found = wordsOf(puzzle.date, p.userId)
        return {
          ...p,
          found: found.filter((w) => puzzle.words.includes(w)).length,
          regular: found.filter((w) => !puzzle.words.includes(w)).length,
          score: snowflakeScore(found, puzzle.letters, puzzle.words),
          solved: solvedBy({ ...puzzle, accepted }, found),
          hint: repo.listHints(puzzle.date).some((h) => h.userId === p.userId),
        }
      }),
    })),
  })

  router.get('/admin/snowflakes', (c) => c.json(adminPuzzles()))

  // What the words of a puzzle not yet saved are worth, to set its goal by.
  router.get(
    '/admin/snowflakes/points',
    zValidator('query', pointsSchema, (result, c) => {
      if (!result.success) return c.json({ error: result.error.issues[0].message }, 422)
    }),
    (c) => {
      const { letters, centre } = c.req.valid('query')
      return c.json({ points: snowflakeScore(snowflakeDictionaryWords(letters, centre), letters) })
    }
  )

  router.put('/admin/snowflakes/:date', validate(puzzleSchema), (c) => {
    const date = c.req.param('date')
    if (!DATE.test(date)) return c.json({ error: 'The date is YYYY-MM-DD' }, 422)
    const { letters, centre, words, unlock } = c.req.valid('json')
    if (!letters.includes(centre)) return c.json({ error: 'The center must be one of the seven letters' }, 422)
    const bad = words.filter((w) => snowflakeFault(w, letters, centre))
    if (bad.length) {
      const why = { short: `shorter than ${SNOW_MIN_LENGTH} letters`, letters: 'uses other letters', centre: 'lacks the center letter' }
      const list = bad.map((w) => `${w.toUpperCase()} ${why[snowflakeFault(w, letters, centre)!]}`)
      return c.json({ error: `Not possible with these letters: ${list.join(', ')}` }, 422)
    }
    const old = repo.getPuzzle(date)
    const given = c.req.valid('json').clues
    if (given?.some((w) => !words.includes(w))) return c.json({ error: 'Every clue word must be one of the bonus words' }, 422)
    const clues = [...new Set(given ?? old?.clues.filter((w) => words.includes(w)) ?? [])]
    const same = (a: string[], b: string[]) => [...a].sort().join() === [...b].sort().join()
    const goal = words.length ? null : c.req.valid('json').goal!
    const unchanged = () =>
      same([...old!.letters], [...letters]) && old!.centre === centre && same(old!.words, words) && same(old!.clues, clues) && old!.goal === goal
    if (old && isPlayed(date) && !unchanged()) {
      return c.json({ error: 'Players have started this one: only the unlock text can change. Delete it to start over.' }, 409)
    }
    repo.savePuzzle({ date, letters, centre, words, clues, goal, accepted: snowflakeDictionaryWords(letters, centre), unlock: unlock || null })
    return c.json(adminPuzzles())
  })

  router.delete('/admin/snowflakes/:date', (c) =>
    repo.deletePuzzle(c.req.param('date')) ? c.json(adminPuzzles()) : noPuzzle(c)
  )

  // The admin's trial game on any date, in any phase. The page keeps the entries
  // and sends them all each time; nothing is written.
  router.post('/admin/snowflakes/:date/trial', validate(trialSchema), (c) => {
    const puzzle = repo.getPuzzle(c.req.param('date'))
    if (!puzzle) return noPuzzle(c)
    const { words, hint, patterns } = c.req.valid('json')
    const found: string[] = []
    let result: XmasSnowflakeResult | null = null
    for (const word of words) {
      result = judge(puzzle, found, word)
      if (isAccepted(result)) found.push(word)
    }
    // The trial keeps only a count of presses: the shortest words get them.
    const pressed: string[] = []
    while (pressed.length < patterns) {
      const next = nextPatternWord(puzzle, [], pressed)
      if (!next) break
      pressed.push(next)
    }
    return c.json({ result, puzzle: { ...boardView(puzzle, found, hint, pressed), solvedBy: [], easier: false } })
  })
}
