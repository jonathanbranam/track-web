// Snowflake, the seven-letter word game (openspec/specs/xmas-gifts). Mounted on
// the xmas router, whose admin middleware covers the /admin routes here. No
// response to a player may hold a clue word they have not found, or its length
// until they ask for the hint.
import type { Context, Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import type { IXmasRepository, XmasPlayer, XmasSnowflake } from '../repositories/interfaces'
import type { AppEnv } from '../types'
import { xmasNow } from '../utils/xmasClock'
import { isBlizzard, snowflakeDictionaryWords, snowflakeFault, SNOW_MIN_LENGTH } from '../utils/xmasSnowflake'
import { easternDate } from '../utils/xmasWordGuess'

const DATE = /^\d{4}-\d{2}-\d{2}$/
const lower = z.string().trim().toLowerCase()
const puzzleSchema = z
  .object({
    letters: lower
      .regex(/^[a-z]{7}$/, 'Seven letters')
      .refine((l) => new Set(l).size === 7, 'The seven letters must all differ'),
    centre: lower.regex(/^[a-z]$/, 'One letter'),
    words: z
      .array(lower.regex(/^[a-z]{1,30}$/, 'Letters only'))
      .min(1)
      .max(30)
      .refine((w) => new Set(w).size === w.length, 'A clue word is listed twice'),
    unlock: z.string().trim().max(1000).nullish(),
  })
  .strict()
const entry = z.string().trim().toLowerCase().min(1).max(40)
const guessSchema = z.object({ word: entry })
// Every entry of a trial so far, oldest first.
const trialSchema = z.object({ words: z.array(entry).max(1000), hint: z.boolean().default(false) })

const validate = <T extends z.ZodTypeAny>(schema: T) =>
  zValidator('json', schema, (result, c) => {
    if (result.success) return
    const { path, message } = result.error.issues[0]
    return c.json({ error: path.length ? `${path.join('.')}: ${message}` : message }, 422)
  })

export type XmasSnowflakeResult = 'clue' | 'bonus' | 'short' | 'letters' | 'centre' | 'found' | 'unknown'

/** Judges one entry against what has been found. */
function judge(puzzle: XmasSnowflake, found: string[], word: string): XmasSnowflakeResult {
  const fault = snowflakeFault(word, puzzle.letters, puzzle.centre)
  if (fault) return fault
  if (found.includes(word)) return 'found'
  if (puzzle.words.includes(word)) return 'clue'
  return puzzle.accepted.includes(word) ? 'bonus' : 'unknown'
}

const solvedBy = (puzzle: XmasSnowflake, found: string[]) => puzzle.words.every((w) => found.includes(w))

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

  const isReleased = (puzzle: XmasSnowflake) => puzzle.date <= easternDate(xmasNow(xmasRepo))
  const released = (c: Context<AppEnv>) => {
    const puzzle = repo.getPuzzle(c.req.param('date')!)
    return puzzle && isReleased(puzzle) ? puzzle : null
  }

  const wordsOf = (date: string, userId: number) =>
    repo.listFinds(date).filter((f) => f.userId === userId).map((f) => f.word)

  /** The puzzle as someone who has found `found` sees it. */
  const boardView = (puzzle: XmasSnowflake, found: string[], hint: boolean) => {
    const solved = solvedBy(puzzle, found)
    return {
      date: puzzle.date,
      centre: puzzle.centre,
      outer: [...puzzle.letters].filter((l) => l !== puzzle.centre),
      /** How many clue words there are. */
      total: puzzle.words.length,
      clueWords: found.filter((w) => puzzle.words.includes(w)),
      bonusWords: found.filter((w) => !puzzle.words.includes(w)),
      blizzards: found.filter((w) => isBlizzard(w, puzzle.letters)),
      solved,
      unlock: solved ? puzzle.unlock : null,
      // In size order, so they say nothing of which word is which.
      hint: hint ? puzzle.words.filter((w) => !found.includes(w)).map((w) => w.length).sort((a, b) => a - b) : null,
      taunts: xmasRepo.getTaunts().snowflake,
    }
  }

  const view = (puzzle: XmasSnowflake, userId: number) => ({
    ...boardView(puzzle, wordsOf(puzzle.date, userId), repo.listHints(puzzle.date).some((h) => h.userId === userId)),
    solvedBy: family().filter((p) => solvedBy(puzzle, wordsOf(puzzle.date, p.userId))).map((p) => p.name),
    /** Easier mode: nothing shuffles by itself. */
    easier: xmasRepo.isEasier(userId),
  })

  router.get('/snowflakes', (c) => {
    const who = player(c)
    if (!who) return notPlayer(c)
    const puzzles = repo.listPuzzles().filter(isReleased).map((puzzle) => {
      const found = wordsOf(puzzle.date, who.userId)
      return {
        date: puzzle.date,
        found: found.filter((w) => puzzle.words.includes(w)).length,
        total: puzzle.words.length,
        started: found.length > 0,
        solved: solvedBy(puzzle, found),
      }
    })
    return c.json({ puzzles })
  })

  router.get('/snowflakes/:date', (c) => {
    const who = player(c)
    if (!who) return notPlayer(c)
    const puzzle = released(c)
    return puzzle ? c.json({ puzzle: view(puzzle, who.userId) }) : noPuzzle(c)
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
    if (result === 'clue' || result === 'bonus') repo.addFind(puzzle.date, userId, word)
    return c.json({ result, puzzle: view(puzzle, userId) })
  })

  router.post('/snowflakes/:date/hint', (c) => {
    const { refusal, puzzle, userId } = acting(c)
    if (refusal) return refusal
    repo.addHint(puzzle.date, userId)
    return c.json({ puzzle: view(puzzle, userId) })
  })

  // ── Admin ──

  const isPlayed = (date: string) => repo.listFinds(date).length > 0 || repo.listHints(date).length > 0

  const adminPuzzles = () => ({
    puzzles: repo.listPuzzles().map(({ accepted, ...puzzle }) => ({
      ...puzzle,
      /** Dictionary words accepted as well as the clue words. */
      bonusCount: accepted.filter((w) => !puzzle.words.includes(w)).length,
      /** Dictionary words using all seven letters. */
      blizzardWords: accepted.filter((w) => isBlizzard(w, puzzle.letters)),
      played: isPlayed(puzzle.date),
      players: family().map((p) => {
        const found = wordsOf(puzzle.date, p.userId)
        return {
          ...p,
          found: found.filter((w) => puzzle.words.includes(w)).length,
          bonus: found.filter((w) => !puzzle.words.includes(w)).length,
          solved: solvedBy({ ...puzzle, accepted }, found),
          hint: repo.listHints(puzzle.date).some((h) => h.userId === p.userId),
        }
      }),
    })),
  })

  router.get('/admin/snowflakes', (c) => c.json(adminPuzzles()))

  router.put('/admin/snowflakes/:date', validate(puzzleSchema), (c) => {
    const date = c.req.param('date')
    if (!DATE.test(date)) return c.json({ error: 'The date is YYYY-MM-DD' }, 422)
    const { letters, centre, words, unlock } = c.req.valid('json')
    if (!letters.includes(centre)) return c.json({ error: 'The centre must be one of the seven letters' }, 422)
    const bad = words.filter((w) => snowflakeFault(w, letters, centre))
    if (bad.length) {
      const why = { short: `shorter than ${SNOW_MIN_LENGTH} letters`, letters: 'uses other letters', centre: 'lacks the centre letter' }
      const list = bad.map((w) => `${w.toUpperCase()} ${why[snowflakeFault(w, letters, centre)!]}`)
      return c.json({ error: `Not possible with these letters: ${list.join(', ')}` }, 422)
    }
    const old = repo.getPuzzle(date)
    const same = (a: string[], b: string[]) => [...a].sort().join() === [...b].sort().join()
    if (old && isPlayed(date) && !(same([...old.letters], [...letters]) && old.centre === centre && same(old.words, words))) {
      return c.json({ error: 'Players have started this one: only the unlock text can change. Delete it to start over.' }, 409)
    }
    repo.savePuzzle({ date, letters, centre, words, accepted: snowflakeDictionaryWords(letters, centre), unlock: unlock || null })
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
    const { words, hint } = c.req.valid('json')
    const found: string[] = []
    let result: XmasSnowflakeResult | null = null
    for (const word of words) {
      result = judge(puzzle, found, word)
      if (result === 'clue' || result === 'bonus') found.push(word)
    }
    return c.json({ result, puzzle: { ...boardView(puzzle, found, hint), solvedBy: [], easier: false } })
  })
}
