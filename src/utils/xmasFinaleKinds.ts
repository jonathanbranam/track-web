// How each finale game kind is played: what the TV and a player's phone are told,
// and what a player may do. A kind with no entry here can't be played yet, and
// nothing of its settings is ever sent. Its screens are in
// client-xmas/src/finale/kinds.tsx. Add a field only if the whole family may see it.
import type { IXmasFinaleRepository, XmasFinaleAction, XmasFinaleGame, XmasGameKind, XmasPlayer } from '../repositories/interfaces'
import { firstScanKind } from './xmasFirstScan'
import { howWellKind, quizKind } from './xmasFinaleRounds'
import { puzzleKind } from './xmasPuzzleStep'
import { scanOrderKind } from './xmasScanOrder'
import { scanTogetherKind } from './xmasScanTogether'

export interface PlayContext {
  game: XmasFinaleGame
  family: XmasPlayer[]
  /** This run's actions at its current step. */
  actions: XmasFinaleAction[]
  /** This run's actions at every step. */
  all: XmasFinaleAction[]
  /** What the good AI is called. */
  elfName: string
  /** Whether a player is in Easier mode. */
  isEasier(userId: number): boolean
}

/**
 * The step of a game on its getting-ready screen, before step 0. Players who are
 * ready are its actions at this step, which kinds never see.
 */
export const READY_STEP = -2

/** Nothing of the game is shown, taken or timed until it has begun. */
export const gettingReady = (game: XmasFinaleGame) => game.run?.step === READY_STEP

/**
 * A game played for itself: while it is on the screen nothing of the finale is
 * shown with it. A message is a step of the story whether it counts or not, and
 * so is the game that restores the system.
 */
export const justForFun = (game: XmasFinaleGame) => !game.counts && game.kind !== 'message' && !game.restoreSystem

export interface FinaleKind {
  /** For the kinds with nothing to wait for; every other starts with getting ready. */
  startsAtOnce?: boolean
  tv(ctx: PlayContext): Record<string, unknown>
  player(ctx: PlayContext, userId: number): Record<string, unknown>
  /**
   * For a game ended early, which shows nothing else of itself: the scores from
   * what has been revealed, or null while there are none.
   */
  scoresSoFar?(ctx: PlayContext): { name: string; points: number }[] | null
  /** What a player may do, for the kinds that take anything. */
  act?: {
    accepts(ctx: PlayContext, userId: number, value: string): boolean
    /** What to keep of an accepted action; the value at the current step unless given. */
    record?(ctx: PlayContext, userId: number, value: string): { step: number; value: string }
    /** Asked after each action: the family has solved the game. */
    solved?(ctx: PlayContext): boolean
  }
  /** For the kinds where opening a tag counts (see countScan, routes/xmasFinalePlay). */
  scans?: {
    /** Opened tags are still answered once the game is solved. */
    afterSolved?: boolean
    /** Null when the tag is not this game's. `record` is the action to keep, if any. */
    scan(ctx: PlayContext, publicId: string, userId: number): {
      /** `locked`: what the tag belongs to is not open yet. */
      result: 'right' | 'wrong' | 'repeat' | 'found' | 'locked'
      record?: string
      /** The step to keep the record at; its place in the run unless given. */
      step?: number
    } | null
    /** Asked after each action is kept. */
    solved(ctx: PlayContext): boolean
    /** How long a step has once it has begun, or undefined while nothing is timing it. */
    seconds?(ctx: PlayContext, step: number): number | undefined
  }
  /** For the kinds played in steps. Reaching the final step solves the game. */
  rounds?: FinaleRounds
}

export interface FinaleRounds {
  /** The step that follows the current one. */
  next(ctx: PlayContext): number
  isFinal(ctx: PlayContext, step: number): boolean
  /** How long a step takes answers, or undefined when it is not timed. */
  seconds(ctx: PlayContext, step: number): number | undefined
  /** Everyone who can answer the current step has. */
  complete(ctx: PlayContext): boolean
  /** For the Remote: where the game is. Never an answer. */
  status(ctx: PlayContext): { phase: string; number: number; total: number; waiting: string[] }
}

const here = ({ actions }: PlayContext, userId: number) => actions.some((a) => a.userId === userId)

export const FINALE_KINDS: Partial<Record<XmasGameKind, FinaleKind>> = {
  message: {
    startsAtOnce: true,
    tv: ({ game }) => ({ text: game.text }),
    player: () => ({}),
  },
  'roll-call': {
    startsAtOnce: true,
    tv: (ctx) => ({
      text: ctx.game.text,
      players: ctx.family.map(({ userId, name }) => ({ name, here: here(ctx, userId) })),
    }),
    player: (ctx, userId) => ({ text: ctx.game.text, here: here(ctx, userId) }),
    act: {
      accepts: (_ctx, _userId, value) => value === 'here',
      solved: (ctx) => ctx.family.every(({ userId }) => here(ctx, userId)),
    },
  },
  quiz: quizKind,
  'how-well': howWellKind,
  'scan-order': scanOrderKind,
  'scan-together': scanTogetherKind,
  'first-scan': firstScanKind,
  puzzle: puzzleKind,
}

export type FinaleScreen = { screen: 'begun' | 'restore' | 'board' } | { screen: 'game'; game: XmasFinaleGame }

/** Whether the game on the screen, if any, is just for fun. */
export function funOnScreen(finale: IXmasFinaleRepository) {
  const shown = finaleScreen(finale)
  return shown.screen === 'game' && justForFun(shown.game)
}

/**
 * What the TV shows while the finale is on. A game that is over, solved or ended
 * early, stays up until the human moves on. Between games it is the restore progress screen; the status
 * board shows only when the human asks for it.
 */
export function finaleScreen(finale: IXmasFinaleRepository): FinaleScreen | { screen: 'off' } {
  if (!finale.isOn()) return { screen: 'off' as const }
  const id = finale.currentGameId()
  const game = id === null ? null : finale.getGame(id)
  const status = game?.run?.status
  if (game && (status === 'running' || status === 'solved' || status === 'ended-early')) return { screen: 'game', game }
  if (finale.boardShown()) return { screen: 'board' }
  // "Begun" only until something has been played.
  return { screen: finale.listGames().some((g) => g.run?.startedAt) ? 'restore' : 'begun' }
}
