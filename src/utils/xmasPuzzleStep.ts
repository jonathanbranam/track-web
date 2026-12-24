// The finale's "puzzle" step: something worked out in the room. It holds one or
// more puzzles, all open at once, each under a symbol the human also puts on the
// paper or box. A puzzle is solved by a typed answer, a scan of its tag, or the
// Remote. The run stays at step 0; everything done is an action of its own. The
// TV and phones are built field by field: an answer, a tag, a hint not yet shown
// and what an unsolved puzzle gives never leave the server.
import type { XmasFinaleAction, XmasFinaleGame } from '../repositories/interfaces'
import type { FinaleKind, PlayContext } from './xmasFinaleKinds'
import { normalizeAnswer } from './xmasGame'
import { FINALE_WAITS, waitEndsAt, waitTimes } from './xmasWait'

/** Matching the drawings in client-xmas/src/finale/symbols.tsx. */
export const PUZZLE_SYMBOLS = ['star', 'bell', 'candle', 'tree', 'stocking', 'snowflake', 'holly', 'sleigh', 'candy-cane', 'snowman'] as const
export type PuzzleSymbol = (typeof PUZZLE_SYMBOLS)[number]

export interface Puzzle {
  symbol: PuzzleSymbol
  clue?: string
  answers?: string[]
  tag?: string
  gives?: string
  /** Rudy's reply once it is solved, on the TV's story screen. */
  rudy?: string
  hints?: string[]
  /** The system on the TV's list that solving this repairs (xmasSystems). */
  system?: string
  /** Not open until these other puzzles of the step are solved. */
  waitsFor?: PuzzleSymbol[]
}

/** How long the TV jeers at a wrong answer. */
export const JEER_MS = 8_000
const JEERS = ['RUDY: Wrong! Ha! Ha! Ha!', 'RUDY: Not even close. Or is it?', 'RUDY: Nope! Keep guessing, humans.', 'RUDY: My circuits are laughing.']

// What an action's value starts with.
const TRY = 'try:'
const SCAN = 'scan:'
/** Marked solved from the Remote. */
export const SOLVED = 'done:'
export const PUZZLE_HINT = 'hint:'
const OWN_HINT = 'own:'

/** The value of the action that sends a written hint (its place in the list), or words of the Remote's own. */
export const hintValue = (symbol: string, hint: number | string) =>
  `${PUZZLE_HINT}${symbol}:${typeof hint === 'number' ? hint : OWN_HINT + hint}`

export interface SentHint {
  /** Stays the same from poll to poll. */
  id: string
  text: string
  /** Its place among the written hints; null for one of the Remote's own. */
  place: number | null
  at: string
}

/** The hints of this puzzle sent so far, in the order they were sent. */
export function sentHints(all: XmasFinaleAction[], puzzle: Puzzle): SentHint[] {
  const written = puzzle.hints ?? []
  const prefix = PUZZLE_HINT + puzzle.symbol
  const sent: SentHint[] = []
  const has = (place: number) => sent.some((h) => h.place === place)
  let own = 0
  for (const { value, at } of all) {
    if (value !== prefix && !value.startsWith(`${prefix}:`)) continue
    const rest = value.slice(prefix.length + 1)
    if (rest.startsWith(OWN_HINT)) {
      const text = rest.slice(OWN_HINT.length)
      if (!sent.some((h) => h.text === text)) sent.push({ id: `own${own++}`, text, place: null, at })
      continue
    }
    // With no place (an older run), it is the first one not sent yet.
    const place = value === prefix ? written.findIndex((_, i) => !has(i)) : Number(rest)
    if (written[place] !== undefined && !has(place)) sent.push({ id: `${place}`, text: written[place], place, at })
  }
  return sent
}

/** What running the test mode is recorded as, once. It solves the puzzle the test mode names. */
export const TEST_RAN = 'test:ran'

const puzzlesOf = (ctx: PlayContext) => (ctx.game.settings as unknown as { puzzles: Puzzle[] }).puzzles

const isRight = (puzzle: Puzzle, answer: string) => !!puzzle.answers?.some((a) => normalizeAnswer(a) === normalizeAnswer(answer))

function parseTry(value: string): { symbol: string; answer: string } | null {
  if (!value.startsWith(TRY)) return null
  const rest = value.slice(TRY.length)
  const colon = rest.indexOf(':')
  return { symbol: rest.slice(0, colon), answer: rest.slice(colon + 1) }
}

/** Every typed answer of this run, oldest first. */
function triesOf(ctx: PlayContext) {
  const puzzles = puzzlesOf(ctx)
  return ctx.all.flatMap((action) => {
    const typed = parseTry(action.value)
    if (!typed) return []
    // The puzzles can be edited once the step is over: an answer to one since
    // taken out is left alone.
    const puzzle = puzzles.find((p) => p.symbol === typed.symbol)
    if (!puzzle) return []
    return [{ ...typed, userId: action.userId, at: action.at, right: isRight(puzzle, typed.answer) }]
  })
}

/** The action that solved this puzzle, if one did. */
export function solverOf(game: XmasFinaleGame, all: XmasFinaleAction[], puzzle: Puzzle) {
  const byTest = (game.settings as { testMode?: { solves?: string } }).testMode?.solves === puzzle.symbol
  return all.find((a) => {
    if (a.value === SOLVED + puzzle.symbol || a.value === SCAN + puzzle.symbol || (byTest && a.value === TEST_RAN)) return true
    const typed = parseTry(a.value)
    return typed?.symbol === puzzle.symbol && isRight(puzzle, typed.answer)
  })
}

/** Whether this puzzle is solved, or waits on nothing unsolved. */
export function puzzleOpen(game: XmasFinaleGame, all: XmasFinaleAction[], symbol: string): boolean {
  const puzzles = (game.settings as unknown as { puzzles: Puzzle[] }).puzzles
  if (game.run?.status === 'solved') return true
  const solved = (s: string) => puzzles.some((p) => p.symbol === s && solverOf(game, all, p))
  return solved(symbol) || (puzzles.find((p) => p.symbol === symbol)?.waitsFor ?? []).every(solved)
}

export function puzzleState(ctx: PlayContext) {
  const tries = triesOf(ctx)
  // Finished from the Remote, every puzzle is solved however far they got.
  const finished = ctx.game.run?.status === 'solved'
  const done = new Set(puzzlesOf(ctx).filter((p) => finished || solverOf(ctx.game, ctx.all, p)).map((p) => p.symbol))
  const puzzles = puzzlesOf(ctx).map((puzzle) => {
    const { symbol } = puzzle
    const solver = solverOf(ctx.game, ctx.all, puzzle)
    /** What it still waits on; empty once it is solved or open. */
    const waiting = done.has(symbol) ? [] : (puzzle.waitsFor ?? []).filter((s) => !done.has(s))
    const sent = sentHints(ctx.all, puzzle)
    return {
      puzzle,
      symbol,
      solved: done.has(symbol),
      solvedAt: solver?.at,
      waiting,
      // Nobody by name when the Remote did it.
      by: solver && solver.value !== SOLVED + symbol ? (ctx.family.find((p) => p.userId === solver.userId)?.name ?? null) : null,
      sent,
      hints: sent.map((h) => h.text),
    }
  })
  return { puzzles, tries }
}

// What the whole family may see of each puzzle.
const open = (ctx: PlayContext) =>
  puzzleState(ctx).puzzles.map(({ puzzle, symbol, solved, by, waiting, hints }) => {
    // Nothing of a puzzle that is not open yet but its symbol and system.
    const locked = waiting.length > 0
    return {
      symbol,
      ...(puzzle.system && { system: puzzle.system }),
      ...(locked && { locked }),
      solved,
      by,
      // Also while locked, so a phone can offer it and say it isn't open.
      typed: !!puzzle.answers,
      clue: locked ? '' : (puzzle.clue ?? ''),
      hints: locked ? [] : hints,
      gives: solved ? (puzzle.gives ?? '') : null,
    }
  })

/** For the Remote: each puzzle, and every answer tried, newest first. */
export function puzzleRemote(ctx: PlayContext) {
  const { puzzles, tries } = puzzleState(ctx)
  return {
    puzzles: puzzles.map(({ puzzle, symbol, solved, by, waiting, hints, sent }) => ({
      symbol,
      system: puzzle.system ?? null,
      waiting,
      solved,
      by,
      solve: puzzle.answers
        ? ('answer' as const)
        : puzzle.tag
          ? ('scan' as const)
          : (ctx.game.settings as { testMode?: { solves?: string } }).testMode?.solves === symbol
            ? ('test' as const)
            : ('remote' as const),
      clue: puzzle.clue ?? '',
      hints,
      written: (puzzle.hints ?? []).map((text, place) => ({ text, sent: sent.some((h) => h.place === place) })),
    })),
    attempts: tries
      .map(({ symbol, answer, right, userId }) => ({ symbol, answer, right, name: ctx.family.find((p) => p.userId === userId)?.name ?? null }))
      .reverse(),
  }
}

/** Milliseconds this player has still to wait, counted over the whole step. */
function waitLeft(ctx: PlayContext, userId: number) {
  const mine = triesOf(ctx)
    .filter((t) => t.userId === userId)
    .map((t) => ({ at: t.at, wrong: !t.right && normalizeAnswer(t.answer) !== '' }))
  const now = Date.now()
  const until = waitEndsAt(mine, waitTimes(ctx.isEasier(userId), FINALE_WAITS), now)
  return until === null ? 0 : until - now
}

// A phone sends `symbol:answer`.
function sent(ctx: PlayContext, value: string) {
  const colon = value.indexOf(':')
  const found = puzzleState(ctx).puzzles.find((p) => p.symbol === value.slice(0, colon))
  return colon < 0 || !found ? null : { ...found, answer: value.slice(colon + 1).trim() }
}

const allSolved = (ctx: PlayContext) => puzzleState(ctx).puzzles.every((p) => p.solved)

export const puzzleKind: FinaleKind = {
  tv(ctx) {
    const { tries } = puzzleState(ctx)
    const last = tries[tries.length - 1]
    const wrong = tries.filter((t) => !t.right).length
    const jeering = last && !last.right && Date.now() < Date.parse(last.at) + JEER_MS
    return {
      text: ctx.game.text,
      puzzles: open(ctx),
      // Never the answer that was tried. `n` tells one wrong answer from the next.
      jeer: jeering ? { n: wrong, line: JEERS[(wrong - 1) % JEERS.length] } : null,
    }
  },
  player(ctx, userId) {
    const puzzles = open(ctx)
    const mine = triesOf(ctx).filter((t) => t.userId === userId)
    const last = mine[mine.length - 1]
    return {
      text: ctx.game.text,
      puzzles,
      /** The puzzle this player's last answer was wrong for, while it is unsolved. */
      wrong: last && !last.right && puzzles.some((p) => p.symbol === last.symbol && !p.solved) ? last.symbol : null,
      waitSeconds: Math.ceil(waitLeft(ctx, userId) / 1000),
    }
  },
  act: {
    accepts(ctx, userId, value) {
      const to = sent(ctx, value)
      return !!to && !to.solved && !to.waiting.length && !!to.puzzle.answers && normalizeAnswer(to.answer) !== '' && to.answer.length <= 100 && !waitLeft(ctx, userId)
    },
    // Every try is kept, each at a place of its own.
    record: (ctx, _userId, value) => ({ step: ctx.all.length, value: TRY + value }),
    solved: allSolved,
  },
  scans: {
    // Opened again once it is all over, a phone still hears that it was solved.
    afterSolved: true,
    scan(ctx, publicId) {
      const found = puzzleState(ctx).puzzles.find((p) => p.puzzle.tag === publicId)
      if (!found) return null
      // Not open yet: nothing is kept, and the same tag works later.
      if (found.waiting.length) return { result: 'locked' }
      return found.solved ? { result: 'repeat' } : { result: 'right', record: SCAN + found.symbol }
    },
    solved: allSolved,
  },
}
