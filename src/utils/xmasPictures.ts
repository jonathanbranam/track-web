// The finale's pictures on the TV: one per puzzle of a puzzle step, uploaded
// through the admin API and kept in the game's settings (`pictures`, by symbol),
// so backups carry them. A picture is served only once its puzzle has been
// reached, and only the TV and the admin are ever served one.
import { createHash } from 'crypto'
import type { IXmasFinaleRepository, XmasFinaleGame } from '../repositories/interfaces'
import { finaleScreen, gettingReady, type PlayContext } from './xmasFinaleKinds'
import { puzzleState, type Puzzle } from './xmasPuzzleStep'
import { TEST_PICTURE, testRun } from './xmasTestMode'

export const PICTURE_TYPES = ['image/png', 'image/svg+xml'] as const
export const PICTURE_MAX_BYTES = 1024 * 1024
/** How long the puzzle screen keeps the TV after a solve, before a picture comes up by itself. */
export const PICTURE_HOLD_MS = 8_000

export interface Picture {
  type: (typeof PICTURE_TYPES)[number]
  /** Base64. */
  data: string
  /** Percent of the screen's width. */
  width: number
  /** Changes with the file, so an open TV loads the new one. */
  v: string
}

/** What the Remote chose last: a picture, or (null) the puzzle screen. */
export interface PictureChoice {
  picture: { gameId: number; symbol: string } | null
  at: string
}

export const picturesOf = (game: XmasFinaleGame) => (game.settings as { pictures?: Record<string, Picture> }).pictures ?? {}

/** The settings without the pictures, which have routes of their own. */
export function withoutPictures(settings: Record<string, unknown>) {
  const { pictures: _, ...rest } = settings
  return rest
}

/** The pictures of the symbols these settings still have. */
export function keptPictures(game: XmasFinaleGame, settings: Record<string, unknown>) {
  const symbols = new Set((settings.puzzles as { symbol: string }[] | undefined)?.map((p) => p.symbol))
  const kept = Object.entries(picturesOf(game)).filter(([symbol]) => symbols.has(symbol) || (symbol === TEST_PICTURE && !!settings.testMode))
  return kept.length ? { ...settings, pictures: Object.fromEntries(kept) } : settings
}

export const makePicture = (type: Picture['type'], bytes: Buffer, width: number): Picture => ({
  type,
  data: bytes.toString('base64'),
  width,
  v: createHash('sha1').update(bytes).digest('hex').slice(0, 12),
})

/** What is wrong with this file as a picture of this type, or null. */
export function pictureProblem(type: Picture['type'], bytes: Buffer): string | null {
  if (type === 'image/png') {
    return bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) ? null : 'That file is not a PNG'
  }
  // Past the XML declaration, doctype and comments, to the root element.
  const root = bytes
    .toString('utf8')
    .replace(/^\uFEFF/, '')
    .replace(/^(\s|<\?[\s\S]*?\?>|<!--[\s\S]*?-->|<!DOCTYPE[^>]*>)+/i, '')
  const tag = /^<svg(\s[^>]*)?>/i.exec(root)
  if (!tag) return 'That file is not an SVG'
  return /\sviewBox\s*=/.test(tag[0]) ? null : 'The SVG needs a viewBox on its <svg> element, or it cannot be sized'
}

/** Whether the TV may be served this picture now. */
export function pictureServed(finale: IXmasFinaleRepository, context: (game: XmasFinaleGame) => PlayContext, game: XmasFinaleGame, symbol: string): boolean {
  if (symbol !== TEST_PICTURE) return pictureReached(context, game, symbol)
  const test = testRun(finale)
  return test?.phase === 'result' && test.game.id === game.id
}

/** Begun, with this puzzle open (or solved). Start over takes it away again. */
export function pictureReached(context: (game: XmasFinaleGame) => PlayContext, game: XmasFinaleGame, symbol: string): boolean {
  if (game.kind !== 'puzzle' || !game.run || game.run.status === 'skipped' || gettingReady(game)) return false
  const found = puzzleState(context(game)).puzzles.find((p) => p.symbol === symbol)
  return !!found && !found.waiting.length
}

/**
 * The picture the TV is to show now, or null. The Remote's choice stands until
 * something is solved or the screen moves on. Otherwise the game on the screen
 * shows the picture of its puzzle that is open and unsolved, if only one is.
 */
export function shownPicture(finale: IXmasFinaleRepository, context: (game: XmasFinaleGame) => PlayContext) {
  const screen = finaleScreen(finale)
  if (screen.screen === 'off') return null
  const current = screen.screen === 'game' && screen.game.kind === 'puzzle' && !gettingReady(screen.game) ? screen.game : null
  const puzzles = current ? puzzleState(context(current)).puzzles : []
  const solvedAt = [current?.run?.finishedAt, ...puzzles.map((p) => p.solvedAt)].reduce<string>((last, at) => (at && at > last ? at : last), '')

  const found = (game: XmasFinaleGame | null, symbol: string) => {
    const picture = game && picturesOf(game)[symbol]
    return picture && pictureReached(context, game, symbol) ? { gameId: game.id, symbol, width: picture.width, v: picture.v } : null
  }

  const choice = finale.pictureChoice()
  if (choice && choice.at >= solvedAt) {
    return choice.picture ? found(finale.getGame(choice.picture.gameId), choice.picture.symbol) : null
  }
  if (current?.run?.status !== 'running') return null
  if (solvedAt && Date.now() < Date.parse(solvedAt) + PICTURE_HOLD_MS) return null
  // By itself only when there is nothing else to work on.
  const open = puzzles.filter((p) => !p.solved && !p.waiting.length)
  return open.length === 1 ? found(current, open[0].symbol) : null
}

/** Puts a picture reached on the TV. False when there is no such picture, or it is not reached. */
export function showPicture(finale: IXmasFinaleRepository, context: (game: XmasFinaleGame) => PlayContext, { gameId, symbol }: { gameId: number; symbol: string }) {
  const game = finale.getGame(gameId)
  if (!game || !picturesOf(game)[symbol] || !pictureReached(context, game, symbol)) return false
  finale.setTestRun(null)
  finale.choosePicture({ picture: { gameId, symbol }, at: new Date().toISOString() })
  return true
}

/** Takes whatever picture is up off the TV, until something is solved. */
export const hidePicture = (finale: IXmasFinaleRepository) => finale.choosePicture({ picture: null, at: new Date().toISOString() })

/** For the Remote and the phones: every picture reached, in the games' order. */
export function reachedPictures(finale: IXmasFinaleRepository, context: (game: XmasFinaleGame) => PlayContext) {
  return finale.listGames().flatMap((game) =>
    Object.entries(picturesOf(game)).flatMap(([symbol, picture]) => {
      if (!pictureReached(context, game, symbol)) return []
      const system = (game.settings as unknown as { puzzles: Puzzle[] }).puzzles.find((p) => p.symbol === symbol)?.system
      return [{ gameId: game.id, title: game.title, symbol, ...(system && { system }), v: picture.v }]
    })
  )
}
