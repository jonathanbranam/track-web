// "Scan together": everyone opens the one item's tag before the time is up. The
// first scan of a try starts the server's clock; the run's step is the try, so a
// try that runs out leaves every name dark. The family is never sent the tag.
import type { XmasFinaleGame } from '../repositories/interfaces'
import type { FinaleKind, PlayContext } from './xmasFinaleKinds'

/** An action's value: a player's scan, the Remote marking them done, or excusing them. */
const SCANNED = 'scan'
export const MARKED_DONE = 'marked'
export const EXCUSED = 'excused'
/** Excusing outlasts a try, so it is kept at a step no try has. */
export const EXCUSED_STEP = -1

const DEFAULT_SECONDS = 180

interface Settings {
  tag: string
  timeLimitSeconds?: number
  players?: number[]
}

const settingsOf = (game: XmasFinaleGame) => game.settings as unknown as Settings

export const limitOf = (game: XmasFinaleGame) => settingsOf(game).timeLimitSeconds ?? DEFAULT_SECONDS

export function togetherState(ctx: PlayContext) {
  const only = settingsOf(ctx.game).players
  const run = ctx.game.run!
  const lit = new Set(ctx.actions.map((a) => a.userId))
  const excused = new Set(ctx.all.filter((a) => a.step === EXCUSED_STEP).map((a) => a.userId))
  const end = run.stepEndsAt
  return {
    limit: limitOf(ctx.game),
    secondsLeft: end && run.status === 'running' ? Math.max(0, Math.ceil((Date.parse(end) - Date.now()) / 1000)) : null,
    tries: run.step + 1,
    players: ctx.family
      .filter((p) => !only || only.includes(p.userId))
      // Finished from the Remote, every name is lit, scanned or not.
      .map(({ userId, name }) => ({
        userId,
        name,
        in: lit.has(userId) || (run.status === 'solved' && !excused.has(userId)),
        excused: excused.has(userId),
      })),
  }
}

export const togetherDone = (ctx: PlayContext) => togetherState(ctx).players.every((p) => p.in || p.excused)

function view(ctx: PlayContext) {
  const { limit, secondsLeft, tries, players } = togetherState(ctx)
  return {
    text: ctx.game.text,
    // Null until this try's first scan.
    secondsLeft,
    limit,
    tries,
    // The try before this one ran out, and nobody has scanned since.
    late: ctx.game.run!.status === 'running' && tries > 1 && !players.some((p) => p.in),
    players: players.map(({ name, in: here, excused }) => ({ name, in: here, excused })),
    elf: ctx.elfName,
  }
}

export const scanTogetherKind: FinaleKind = {
  tv: view,
  player: (ctx, userId) => {
    const me = togetherState(ctx).players.find((p) => p.userId === userId)
    return { ...view(ctx), you: !me || me.excused ? 'out' : me.in ? 'in' : 'missing' }
  },
  scans: {
    scan(ctx, publicId, userId) {
      if (publicId !== settingsOf(ctx.game).tag) return null
      const me = togetherState(ctx).players.find((p) => p.userId === userId)
      // Somebody this game does not need: their scan leaves it alone.
      if (!me || me.excused) return null
      return me.in ? { result: 'repeat' } : { result: 'right', record: SCANNED, step: ctx.game.run!.step }
    },
    solved: togetherDone,
    // Only a scan starts the clock, not the Remote marking somebody. With no run
    // the game is being started over, and the scans at hand are the old run's.
    seconds: (ctx, step) =>
      ctx.game.run && ctx.all.some((a) => a.step === step && a.value === SCANNED) ? limitOf(ctx.game) : undefined,
  },
}
