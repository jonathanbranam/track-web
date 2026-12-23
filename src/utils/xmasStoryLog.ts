// The log on the phones: everything of the finale shown so far, oldest first.
// Nothing is kept for it: it is worked out from the runs and what was done in
// them, so starting a game or everything over empties it. Only what has been on
// a screen goes in: no unshown clue or hint, and nothing of an unsolved puzzle.
import type { XmasFinaleGame } from '../repositories/interfaces'
import { gettingReady, type PlayContext } from './xmasFinaleKinds'
import { picturesOf } from './xmasPictures'
import { PUZZLE_HINT, TEST_RAN, puzzleState, solverOf, type Puzzle } from './xmasPuzzleStep'
import { orderState } from './xmasScanOrder'
import { MOCKED, TEST_PICTURE, testModeOf } from './xmasTestMode'

export interface LogEntry {
  /** Stays the same from poll to poll. */
  id: string
  kind: 'story' | 'clue' | 'hint' | 'gives' | 'rudy'
  /** A message's or a game's title, or a system's name. */
  title?: string
  /** The puzzle it belongs to. */
  symbol?: string
  text: string
}

type Timed = LogEntry & { at: string }

function puzzleEntries(ctx: PlayContext): Timed[] {
  const { game, all } = ctx
  const startedAt = game.run!.startedAt!
  const puzzles = (game.settings as unknown as { puzzles: Puzzle[] }).puzzles
  const { text } = game
  const entries: Timed[] = text ? [{ id: `${game.id}`, kind: 'story', title: game.title, text, at: startedAt }] : []
  for (const { puzzle, symbol, solved } of puzzleState(ctx).puzzles) {
    const id = `${game.id}:${symbol}`
    const about = { symbol, ...(puzzle.system && { title: puzzle.system }) }
    const solvedAt = solverOf(game, all, puzzle)?.at
    // When it opened: once all it waits for were solved, by the family or the Remote.
    const before = (puzzle.waitsFor ?? []).map((s) => solverOf(game, all, puzzles.find((p) => p.symbol === s)!)?.at)
    const openedAt = before.every((at) => at !== undefined) ? [startedAt, ...(before as string[])].sort().at(-1)! : null
    // Ended early, the game tells nothing more of what was left unsolved.
    const dropped = game.run!.status === 'ended-early' && !solved
    // A puzzle solved before it opened never showed its clue.
    if (puzzle.clue && openedAt && !dropped && !(solvedAt && solvedAt < openedAt)) {
      entries.push({ id: `${id}:clue`, kind: 'clue', ...about, text: puzzle.clue, at: openedAt })
    }
    all
      .filter((a) => !dropped && a.value === PUZZLE_HINT + symbol)
      .forEach((a, i) => {
        const hint = puzzle.hints?.[i]
        if (hint) entries.push({ id: `${id}:hint${i}`, kind: 'hint', ...about, text: hint, at: a.at })
      })
    if (!solved) continue
    // Finished from the Remote, it has no action of its own.
    const at = solvedAt ?? game.run!.finishedAt!
    if (puzzle.gives) entries.push({ id: `${id}:gives`, kind: 'gives', ...about, text: puzzle.gives, at })
    if (puzzle.rudy) entries.push({ id: `${id}:rudy`, kind: 'rudy', ...about, text: puzzle.rudy, at })
  }
  // Rudy's line for a wrong self-test, from when the TV shows it.
  const system = puzzles.find((p) => p.symbol === testModeOf(game)?.solves)?.system
  all
    .filter((a) => a.value.startsWith(MOCKED))
    .forEach((a, i) => {
      const [at, ...line] = a.value.slice(MOCKED.length).split('|')
      if (Date.now() >= Date.parse(at)) entries.push({ id: `${game.id}:mock${i}`, kind: 'rudy', ...(system && { title: system }), text: line.join('|'), at })
    })
  // The test's result in words, when that is what the TV showed.
  const test = testModeOf(game)
  const ran = all.find((a) => a.value === TEST_RAN)
  if (test?.text && ran && !picturesOf(game)[TEST_PICTURE]) {
    entries.push({ id: `${game.id}:test`, kind: 'story', title: test.system ?? game.title, text: test.text, at: ran.at })
  }
  return entries
}

function gameEntries(game: XmasFinaleGame, context: (game: XmasFinaleGame) => PlayContext): Timed[] {
  const { run } = game
  if (!run || run.status === 'skipped' || !run.startedAt || gettingReady(game)) return []
  if (game.kind === 'puzzle') return puzzleEntries(context(game))
  const { system, gives } = game.settings as { system?: string; gives?: string }
  const entries: Timed[] = []
  if (game.text && (game.kind === 'message' || game.kind === 'scan-order')) {
    entries.push({ id: `${game.id}`, kind: 'story', title: game.title, text: game.text, at: run.startedAt })
  }
  if (game.kind === 'scan-order') {
    const { items, lit } = orderState(context(game))
    lit.forEach((at, i) => {
      if (items[i].rudy) entries.push({ id: `${game.id}:rudy${i}`, kind: 'rudy', title: system ?? game.title, text: items[i].rudy!, at })
    })
  }
  if (run.status === 'solved' && system && gives) {
    entries.push({ id: `${game.id}:gives`, kind: 'gives', title: system, text: gives, at: run.finishedAt! })
  }
  return entries
}

export function storyLog(games: XmasFinaleGame[], context: (game: XmasFinaleGame) => PlayContext): LogEntry[] {
  // At the same moment: what solving gave comes before what it opened.
  const rank = { story: 0, gives: 1, rudy: 1, hint: 2, clue: 3 }
  return games
    .flatMap((game) => gameEntries(game, context))
    .sort((a, b) => a.at.localeCompare(b.at) || rank[a.kind] - rank[b.kind])
    .map(({ at: _, ...entry }) => entry)
}
