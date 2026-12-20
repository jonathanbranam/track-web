// The games where everyone chooses an answer (openspec/specs/xmas-gifts): the
// quiz and "how well do you know". A game is a list of turns, one question each,
// and a turn is a few steps: the run's step counts through them all, and the
// step after the last turn is the leaderboard. What the TV and a phone are told
// is built here field by field: a right answer or a subject's pick leaves the
// server only at its reveal (a player is also told their own choice).
import type { XmasPlayer } from '../repositories/interfaces'
import type { FinaleKind, PlayContext } from './xmasFinaleKinds'

type Phase = 'pick' | 'answer' | 'guess' | 'reveal'

interface Question {
  text: string
  choices: string[]
  correct?: number
  subject?: number | 'everybody'
}

interface Turn extends Omit<Question, 'subject'> {
  /** Whose pick is being guessed; null in a quiz. */
  subject: XmasPlayer | null
}

const questionsOf = ({ game }: PlayContext) => (game.settings as { questions: Question[] }).questions

function howWellTurns(ctx: PlayContext): Turn[] {
  return questionsOf(ctx).flatMap((q) =>
    ctx.family.filter((p) => q.subject === 'everybody' || q.subject === p.userId).map((subject) => ({ ...q, subject }))
  )
}

const quizTurns = (ctx: PlayContext): Turn[] => questionsOf(ctx).map((q) => ({ ...q, subject: null }))

function roundsKind(phases: Phase[], turnsOf: (ctx: PlayContext) => Turn[]): FinaleKind {
  const size = phases.length
  const revealStep = (turn: number) => turn * size + size - 1

  const chose = (ctx: PlayContext, step: number, userId: number): number | null => {
    const action = ctx.all.find((a) => a.step === step && a.userId === userId)
    return action ? Number(action.value) : null
  }

  // Where the run is. Once solved, however it was, only the leaderboard shows.
  const at = (ctx: PlayContext) => {
    const turns = turnsOf(ctx)
    const step = ctx.game.run!.step
    const number = Math.floor(step / size)
    const turn = ctx.game.run!.status === 'solved' ? undefined : turns[number]
    return { turns, step, number, turn, phase: turn ? phases[step % size] : null }
  }

  const eligible = (ctx: PlayContext, turn: Turn, phase: Phase): XmasPlayer[] => {
    if (phase === 'reveal') return []
    if (phase === 'pick') return [turn.subject!]
    return ctx.family.filter((p) => p.userId !== turn.subject?.userId)
  }

  // The choice that scores: the quiz's right one, or what the subject picked.
  const answerOf = (ctx: PlayContext, turn: Turn, number: number): number | null =>
    turn.subject ? chose(ctx, number * size, turn.subject.userId) : turn.correct!

  // The step at which the others answer a turn.
  const answerStep = (number: number) => revealStep(number) - 1

  // Only turns already revealed count, so the scores never give an answer away.
  const scores = (ctx: PlayContext) => {
    const turns = turnsOf(ctx)
    return ctx.family
      .map(({ userId, name }) => ({
        name,
        points: turns.filter((turn, i) => {
          if (revealStep(i) > ctx.game.run!.step || turn.subject?.userId === userId) return false
          const answer = answerOf(ctx, turn, i)
          return answer !== null && chose(ctx, answerStep(i), userId) === answer
        }).length,
      }))
      .sort((a, b) => b.points - a.points || a.name.localeCompare(b.name))
  }

  const answered = (ctx: PlayContext, userId: number) => ctx.actions.some((a) => a.userId === userId)

  const secondsLeft = (ctx: PlayContext) => {
    const end = ctx.game.run!.stepEndsAt
    return end ? Math.max(0, Math.ceil((Date.parse(end) - Date.now()) / 1000)) : null
  }

  // What everyone may be told about the question on show.
  const question = (ctx: PlayContext, turn: Turn, number: number, total: number) => ({
    number: number + 1,
    total,
    question: turn.text,
    choices: turn.choices,
    subject: turn.subject?.name ?? null,
  })

  return {
    scoresSoFar: (ctx) => (ctx.game.run!.step >= revealStep(0) ? scores(ctx) : null),

    tv(ctx) {
      const { turns, turn, number, phase } = at(ctx)
      if (!turn) return { phase: 'final', scores: scores(ctx) }
      const base = { phase, ...question(ctx, turn, number, turns.length) }
      if (phase !== 'reveal') {
        return {
          ...base,
          secondsLeft: secondsLeft(ctx),
          players: eligible(ctx, turn, phase!).map((p) => ({ name: p.name, answered: answered(ctx, p.userId) })),
        }
      }
      const answer = answerOf(ctx, turn, number)
      return {
        ...base,
        answer,
        // Nobody's guess is worth showing when there was no pick to guess.
        answers:
          answer === null
            ? []
            : ctx.family
                .filter((p) => p.userId !== turn.subject?.userId)
                .map((p) => ({ name: p.name, choice: chose(ctx, answerStep(number), p.userId) })),
        scores: scores(ctx),
      }
    },

    player(ctx, userId) {
      const { turns, turn, number, phase } = at(ctx)
      if (!turn) return { phase: 'final', scores: scores(ctx) }
      const base = { phase, ...question(ctx, turn, number, turns.length), isSubject: turn.subject?.userId === userId }
      if (phase === 'reveal') {
        return { ...base, answer: answerOf(ctx, turn, number), mine: chose(ctx, base.isSubject ? number * size : answerStep(number), userId) }
      }
      return {
        ...base,
        secondsLeft: secondsLeft(ctx),
        canAnswer: eligible(ctx, turn, phase!).some((p) => p.userId === userId),
        mine: chose(ctx, ctx.game.run!.step, userId),
      }
    },

    act: {
      accepts(ctx, userId, value) {
        const { turn, phase } = at(ctx)
        return !!turn && /^\d$/.test(value) && Number(value) < turn.choices.length && eligible(ctx, turn, phase!).some((p) => p.userId === userId)
      },
    },

    rounds: {
      next(ctx) {
        const { turn, step, phase } = at(ctx)
        // With no pick there is nothing to guess.
        return phase === 'pick' && chose(ctx, step, turn!.subject!.userId) === null ? step + 2 : step + 1
      },
      isFinal: (ctx, step) => step >= turnsOf(ctx).length * size,
      seconds: (ctx, step) =>
        phases[step % size] === 'reveal' ? undefined : (ctx.game.settings as { timeLimitSeconds?: number }).timeLimitSeconds,
      complete(ctx) {
        const { turn, phase } = at(ctx)
        const who = turn ? eligible(ctx, turn, phase!) : []
        return who.length > 0 && who.every((p) => answered(ctx, p.userId))
      },
      status(ctx) {
        const { turns, turn, number, phase } = at(ctx)
        return {
          phase: phase ?? 'final',
          number: Math.min(number + 1, turns.length),
          total: turns.length,
          waiting: turn ? eligible(ctx, turn, phase!).filter((p) => !answered(ctx, p.userId)).map((p) => p.name) : [],
        }
      },
    },
  }
}

export const quizKind = roundsKind(['answer', 'reveal'], quizTurns)
export const howWellKind = roundsKind(['pick', 'guess', 'reveal'], howWellTurns)
