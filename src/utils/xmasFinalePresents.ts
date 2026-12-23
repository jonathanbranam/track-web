// Each player's present at the end of the finale. The restoring game may name a
// story puzzle (`marksPuzzle`): solving it marks that puzzle solved for the whole
// family, once per run, when the TV's closing screen comes up. Each present has a
// clue of kind gift that opens after that puzzle, with a text for its owner only.
// Nothing runs on a timer: whoever asks next after the time marks it.
import type { IXmasRepository, XmasFinaleGame } from '../repositories/interfaces'
import { isReleased } from './xmasGame'
import { xmasNow } from './xmasClock'
import { STORY_MS, tvFreeAt } from './xmasPictures'
import type { PlayContext } from './xmasFinaleKinds'
import { orderState } from './xmasScanOrder'

/** How long the TV shows the fixed machine (client-xmas/src/finale/Ending.tsx). */
export const FIXED_MS = 8_000
/** And the rest of the ending before its closing screen: the bar, Rudy, the dark. */
export const ENDING_MS = 16_000
/** A TV hears of the solve by polling. */
const LAG_MS = 2_000

type Context = (game: XmasFinaleGame) => PlayContext

const puzzleOf = (game: XmasFinaleGame) =>
  game.restoreSystem && game.run?.status === 'solved' ? (game.settings as { marksPuzzle?: number }).marksPuzzle : undefined

const runOf = (game: XmasFinaleGame) => `${game.id}@${game.run!.startedAt}`

/** When the TV has its closing screen up, after this game restored the system. */
function closingScreenAt(context: Context, game: XmasFinaleGame) {
  // The last light's line has a story screen first.
  const lit = game.kind === 'scan-order' ? orderState(context(game)) : null
  const story = lit && lit.lit.length === lit.items.length && lit.items.at(-1)!.rudy ? STORY_MS : 0
  return Date.parse(game.run!.finishedAt!) + story + FIXED_MS + ENDING_MS + LAG_MS
}

/** Marks what is due; with `now`, without waiting for the TV (the finale is going off). */
export function markFinalePuzzle(xmasRepo: IXmasRepository, context: Context, now = false) {
  const { finale, mysteries } = xmasRepo
  for (const game of finale.listGames()) {
    const puzzle = puzzleOf(game)
    if (puzzle === undefined || finale.markedRuns().includes(runOf(game))) continue
    if (!now && (Date.now() < closingScreenAt(context, game) || tvFreeAt(finale, context) > Date.now())) continue
    if (mysteries.list().some((m) => m.id === puzzle)) {
      mysteries.mark(puzzle, (xmasRepo.listFamily() ?? []).map((p) => p.userId), xmasNow(xmasRepo).toISOString())
    }
    finale.setMarkedRuns([...finale.markedRuns(), runOf(game)])
  }
}

/**
 * This player's own presents, once this run's puzzle has been marked: the box and
 * the message of each, whether or not they ever registered it. Nobody else's is
 * looked at beyond that.
 */
export function finalePresents(xmasRepo: IXmasRepository, userId: number) {
  const marked = xmasRepo.finale.markedRuns()
  const puzzles = new Set(
    xmasRepo.finale.listGames().flatMap((game) => {
      const puzzle = puzzleOf(game)
      return puzzle !== undefined && marked.includes(runOf(game)) ? [puzzle] : []
    })
  )
  if (!puzzles.size) return []
  const solves = xmasRepo.mysteries.listSolves().filter((s) => s.userId === userId)
  const now = xmasNow(xmasRepo)
  return xmasRepo.game.listClues().flatMap((clue) => {
    const after = clue.opensAfter?.type === 'mystery' ? clue.opensAfter.id : undefined
    // A text for everyone makes it no one's own.
    const text = clue.kind === 'gift' && !clue.text ? clue.texts.find((t) => t.userId === userId)?.text : undefined
    if (!text || after === undefined || !puzzles.has(after) || !solves.some((s) => s.mysteryId === after)) return []
    const gift = xmasRepo.getGift(clue.giftId!)
    if (!gift || gift.retired || !isReleased(clue.releaseAt, now)) return []
    return [{ boxId: gift.boxId.toUpperCase(), paper: gift.paper, text }]
  })
}
