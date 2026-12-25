// The games where everyone answers (openspec/specs/xmas-gifts): the quiz, whose
// questions have choices or items to put in order, and "how well do you know". A game is a list of turns, one question each,
// and a turn is a few steps: the run's step counts through them all, and the
// step after the last turn is the leaderboard. What the TV and a phone are told
// is built here field by field: a right answer or a subject's pick leaves the
// server only at its reveal (a player is also told their own choice).
import { createHash, randomInt } from 'crypto'
import type { XmasPlayer } from '../repositories/interfaces'
import type { FinaleKind, PlayContext } from './xmasFinaleKinds'

type Phase = 'pick' | 'answer' | 'guess' | 'reveal'

interface Question {
  text: string
  /** Empty for a question answered by putting `items` in order. */
  choices: string[]
  /** In their right order. */
  items?: string[]
  correct?: number
  subject?: number | 'everybody'
}

interface Turn extends Omit<Question, 'subject'> {
  /** Whose pick is being guessed; null in a quiz. */
  subject: XmasPlayer | null
  /** The subject may write an answer instead of picking one. */
  own?: boolean
}

/** What a written answer is sent with, so that a written "2" is not the third choice. */
const OWN = 'own:'
const OWN_MAX = 40

// Straight quotes, as in the choices: a phone types curly ones, which would show
// which answer was written.
const tidied = (text: string) =>
  text.replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/\s+/g, ' ').trim().replace(/\.$/, '').trim().toLowerCase()

const questionsOf = ({ game }: PlayContext) => (game.settings as { questions: Question[] }).questions

function howWellTurns(ctx: PlayContext): Turn[] {
  return questionsOf(ctx).flatMap((q) =>
    ctx.family.filter((p) => q.subject === 'everybody' || q.subject === p.userId).map((subject) => ({
      ...q,
      choices: q.choices.map((c) => c.toLowerCase()),
      subject,
      // From the second time an `everybody` question is asked, its choices are known.
      own: q.subject !== 'everybody',
    }))
  )
}

const quizTurns = (ctx: PlayContext): Turn[] => questionsOf(ctx).map((q) => ({ ...q, choices: q.choices ?? [], subject: null }))

// The items as a screen is given them: their places in the right order, mixed by
// hashing each item's text, so where one lands says nothing of where it belongs.
// Never the right order itself. The same for the whole step, and new each run.
function shuffled(ctx: PlayContext, items: string[], number: number, who: number | 'tv'): number[] {
  for (let salt = 0; ; salt++) {
    const key = (i: number) => createHash('sha256').update(JSON.stringify([ctx.game.run!.startedAt, number, who, salt, items[i]])).digest('hex')
    const order = items.map((_, i) => ({ i, key: key(i) })).sort((a, b) => a.key.localeCompare(b.key)).map((o) => o.i)
    if (order.some((place, i) => place !== i)) return order
  }
}

/**
 * How many of an order's items are right relative to each other: the longest
 * increasing run through their right places. One alone is no match.
 */
export function inOrderCount(places: number[]): number {
  const ending: number[] = []
  places.forEach((place, i) => {
    ending[i] = 1 + Math.max(0, ...ending.filter((_, j) => places[j] < place))
  })
  const longest = Math.max(0, ...ending)
  return longest > 1 ? longest : 0
}

const round2 = (n: number) => Math.round(n * 100) / 100

function roundsKind(phases: Phase[], turnsOf: (ctx: PlayContext) => Turn[]): FinaleKind {
  const size = phases.length
  const revealStep = (turn: number) => turn * size + size - 1

  // A written answer is kept as "2:hot cocoa": the choice it takes the place of,
  // then its text. So either way the number is the answer's place.
  const chose = (ctx: PlayContext, step: number, userId: number): number | null => {
    const action = ctx.all.find((a) => a.step === step && a.userId === userId)
    return action ? parseInt(action.value, 10) : null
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

  // What a player sent for an order: each item's right place, in their order.
  const orderOf = (ctx: PlayContext, step: number, userId: number): number[] | null => {
    const action = ctx.all.find((a) => a.step === step && a.userId === userId)
    return action ? action.value.split(',').map(Number) : null
  }

  // The choice that scores: the quiz's right one, or what the subject picked.
  const answerOf = (ctx: PlayContext, turn: Turn, number: number): number | null =>
    turn.subject ? chose(ctx, number * size, turn.subject.userId) : turn.correct!

  // The choices as everyone is shown them, a written answer in its place.
  const choicesOf = (ctx: PlayContext, turn: Turn, number: number): string[] => {
    const pick = turn.own && ctx.all.find((a) => a.step === number * size && a.userId === turn.subject!.userId)
    const written = pick ? /^(\d):(.*)$/.exec(pick.value) : null
    return written ? turn.choices.map((c, i) => (i === Number(written[1]) ? written[2] : c)) : turn.choices
  }

  // The step at which the others answer a turn.
  const answerStep = (number: number) => revealStep(number) - 1

  // What a player's answer to a turn is worth, of 1 for a fully right one.
  const worth = (ctx: PlayContext, turn: Turn, number: number, userId: number): number => {
    if (turn.items) {
      const order = orderOf(ctx, answerStep(number), userId)
      return order ? inOrderCount(order) / turn.items.length : 0
    }
    const answer = answerOf(ctx, turn, number)
    return answer !== null && chose(ctx, answerStep(number), userId) === answer ? 1 : 0
  }

  // Only turns already revealed count, so the scores never give an answer away.
  const scores = (ctx: PlayContext) => {
    const turns = turnsOf(ctx)
    return ctx.family
      .map(({ userId, name }) => ({
        name,
        points: round2(
          turns.reduce((sum, turn, i) => {
            if (revealStep(i) > ctx.game.run!.step || turn.subject?.userId === userId) return sum
            return sum + worth(ctx, turn, i, userId)
          }, 0)
        ),
      }))
      .sort((a, b) => b.points - a.points || a.name.localeCompare(b.name))
  }

  const answered = (ctx: PlayContext, userId: number) => ctx.actions.some((a) => a.userId === userId)

  const secondsLeft = (ctx: PlayContext) => {
    const end = ctx.game.run!.stepEndsAt
    return end ? Math.max(0, Math.ceil((Date.parse(end) - Date.now()) / 1000)) : null
  }

  // What everyone may be told about the question on show. While the subject is
  // choosing nobody else has the choices: a new one afterwards would be theirs.
  const question = (ctx: PlayContext, turn: Turn, number: number, total: number, userId?: number) => ({
    number: number + 1,
    total,
    question: turn.text,
    choices: phases[ctx.game.run!.step % size] === 'pick' && turn.subject!.userId !== userId ? [] : choicesOf(ctx, turn, number),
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
          ...(turn.items && { items: shuffled(ctx, turn.items, number, 'tv').map((i) => turn.items![i]) }),
        }
      }
      if (turn.items) {
        return {
          ...base,
          right: turn.items,
          fullyRight: ctx.family.filter((p) => worth(ctx, turn, number, p.userId) === 1).length,
          scores: scores(ctx),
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
      const base = { phase, ...question(ctx, turn, number, turns.length, userId), isSubject: turn.subject?.userId === userId }
      if (turn.items) {
        const order = orderOf(ctx, answerStep(number), userId)
        const mine = order && order.map((i) => turn.items![i])
        if (phase === 'reveal') {
          return { ...base, right: turn.items, mine, inOrder: order ? inOrderCount(order) : 0, points: round2(worth(ctx, turn, number, userId)) }
        }
        return {
          ...base,
          secondsLeft: secondsLeft(ctx),
          canAnswer: eligible(ctx, turn, phase!).some((p) => p.userId === userId),
          items: shuffled(ctx, turn.items, number, userId).map((i) => turn.items![i]),
          mine,
        }
      }
      if (phase === 'reveal') {
        return { ...base, answer: answerOf(ctx, turn, number), mine: chose(ctx, base.isSubject ? number * size : answerStep(number), userId) }
      }
      return {
        ...base,
        secondsLeft: secondsLeft(ctx),
        canAnswer: eligible(ctx, turn, phase!).some((p) => p.userId === userId),
        mine: chose(ctx, ctx.game.run!.step, userId),
        ...(phase === 'pick' && base.isSubject && turn.own && { canWrite: true }),
      }
    },

    act: {
      // A choice's index, or for an order the items' indexes, as this player was
      // given them, in the order put: "2,0,1". Or the subject's own words: "own:hot cocoa".
      accepts(ctx, userId, value) {
        const { turn, phase } = at(ctx)
        if (!turn || !eligible(ctx, turn, phase!).some((p) => p.userId === userId)) return false
        if (value.startsWith(OWN)) {
          const text = tidied(value.slice(OWN.length))
          return phase === 'pick' && !!turn.own && text.length >= 1 && text.length <= OWN_MAX
        }
        if (!turn.items) return /^\d$/.test(value) && Number(value) < turn.choices.length
        const sent = value.split(',')
        return sent.length === turn.items.length && new Set(sent).size === sent.length && sent.every((v) => /^\d$/.test(v) && Number(v) < sent.length)
      },
      record(ctx, userId, value) {
        const { turn, step, number } = at(ctx)
        if (value.startsWith(OWN)) {
          const text = tidied(value.slice(OWN.length))
          const same = turn!.choices.findIndex((c) => tidied(c) === text)
          return { step, value: same >= 0 ? String(same) : `${randomInt(turn!.choices.length)}:${text}` }
        }
        if (!turn!.items) return { step, value }
        const given = shuffled(ctx, turn!.items, number, userId)
        return { step, value: value.split(',').map((v) => given[Number(v)]).join(',') }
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
