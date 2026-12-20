// "First to scan": a clue is on the screen and the first family player to open the
// right item's tag wins the round. The run's step is the round on show, from 1; 0
// is before the first. A round is closed by its winner or by the Remote skipping
// it. The family is never sent a tag, a later clue or a hint not yet shown.
import type { FinaleKind, PlayContext } from './xmasFinaleKinds'

export interface FirstScanRound {
  tag: string
  clue: string
  hints?: string[]
}

const FOUND = 'found'
export const SKIPPED = 'skipped'
export const HINT = 'hint'

/** An action is one per player per step, so each hint shown is kept at its own. */
export const hintStep = (round: number, shown: number) => -(round * 100 + shown)

export function firstScanState(ctx: PlayContext) {
  const rounds = (ctx.game.settings as unknown as { rounds: FirstScanRound[] }).rounds
  const number = ctx.game.run!.step
  const round = rounds[number - 1]
  const closed = ctx.actions.find((a) => a.value === FOUND || a.value === SKIPPED)
  const shown = ctx.all.filter((a) => a.value === HINT && Math.floor(-a.step / 100) === number).length
  const nameOf = (userId: number) => ctx.family.find((p) => p.userId === userId)?.name ?? null
  return {
    rounds,
    number,
    round,
    total: rounds.length,
    phase: !round ? ('ready' as const) : !closed ? ('open' as const) : closed.value === FOUND ? ('found' as const) : ('skipped' as const),
    winner: closed?.value === FOUND ? nameOf(closed.userId) : null,
    hints: round?.hints?.slice(0, shown) ?? [],
  }
}

const scores = (ctx: PlayContext) =>
  ctx.family
    .map(({ userId, name }) => ({ name, points: ctx.all.filter((a) => a.value === FOUND && a.userId === userId).length }))
    .sort((a, b) => b.points - a.points || a.name.localeCompare(b.name))

function view(ctx: PlayContext) {
  const { number, total, round, phase, winner, hints } = firstScanState(ctx)
  return {
    text: ctx.game.text,
    number,
    total,
    phase,
    clue: round?.clue ?? null,
    hints,
    winner,
    scores: ctx.game.run!.status === 'solved' ? scores(ctx) : null,
  }
}

export const firstScanKind: FinaleKind = {
  tv: view,
  player: view,
  scoresSoFar: (ctx) => (ctx.all.some((a) => a.value === FOUND) ? scores(ctx) : null),
  scans: {
    // A single puzzle is solved by its winner, and others still hear who it was.
    afterSolved: true,
    scan(ctx, publicId) {
      const { rounds, round, phase } = firstScanState(ctx)
      // Nothing counts before a round starts.
      if (!round) return null
      if (round.tag === publicId) {
        if (phase === 'found') return { result: 'found' }
        return phase === 'open' && ctx.game.run!.status === 'running' ? { result: 'right', record: FOUND, step: ctx.game.run!.step } : null
      }
      return phase === 'open' && ctx.game.run!.status === 'running' && rounds.some((r) => r.tag === publicId) ? { result: 'wrong' } : null
    },
    solved: (ctx) => {
      const { number, total, phase } = firstScanState(ctx)
      return number === total && phase !== 'open'
    },
  },
}
