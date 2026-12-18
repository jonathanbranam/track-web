// How each finale game kind is played: what the TV and a player's phone are told,
// and what a player may do. A kind with no entry here can't be played yet, and
// nothing of its settings is ever sent. Its screens are in
// client-xmas/src/finale/kinds.tsx. Add a field only if the whole family may see it.
import type { IXmasFinaleRepository, XmasFinaleGame, XmasGameKind, XmasPlayer } from '../repositories/interfaces'

export interface PlayContext {
  game: XmasFinaleGame
  family: XmasPlayer[]
  /** This run's actions at its current step. */
  actions: { userId: number; value: string }[]
}

export interface FinaleKind {
  tv(ctx: PlayContext): Record<string, unknown>
  player(ctx: PlayContext, userId: number): Record<string, unknown>
  /** What a player may do, for the kinds that take anything. */
  act?: {
    accepts(value: string): boolean
    /** Asked after each action: the family has solved the game. */
    solved(ctx: PlayContext): boolean
  }
}

const here = ({ actions }: PlayContext, userId: number) => actions.some((a) => a.userId === userId)

export const FINALE_KINDS: Partial<Record<XmasGameKind, FinaleKind>> = {
  message: {
    tv: ({ game }) => ({ text: game.text }),
    player: () => ({}),
  },
  'roll-call': {
    tv: (ctx) => ({
      text: ctx.game.text,
      players: ctx.family.map(({ userId, name }) => ({ name, here: here(ctx, userId) })),
    }),
    player: (ctx, userId) => ({ text: ctx.game.text, here: here(ctx, userId) }),
    act: {
      accepts: (value) => value === 'here',
      solved: (ctx) => ctx.family.every(({ userId }) => here(ctx, userId)),
    },
  },
}

export type FinaleScreen = { screen: 'begun' | 'board' } | { screen: 'game'; game: XmasFinaleGame }

/**
 * What the TV shows while the finale is on. A solved game stays up until the
 * human moves on; one ended early gives way to the status board.
 */
export function finaleScreen(finale: IXmasFinaleRepository): FinaleScreen | { screen: 'off' } {
  if (!finale.isOn()) return { screen: 'off' as const }
  const id = finale.currentGameId()
  const game = id === null ? null : finale.getGame(id)
  if (game?.run?.status === 'running' || game?.run?.status === 'solved') return { screen: 'game', game }
  if (game || finale.boardShown()) return { screen: 'board' }
  // "Begun" only until something has been played.
  return { screen: finale.listGames().some((g) => g.run?.startedAt) ? 'board' : 'begun' }
}
