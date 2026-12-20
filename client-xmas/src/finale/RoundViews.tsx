// The quiz and "how well do you know" on the TV and the phones; what `data` holds
// is src/utils/xmasFinaleRounds.ts.
import { useLayoutEffect, useRef } from 'react'
import type { PhoneProps, TvProps } from './kinds'

interface Score {
  name: string
  points: number
}

type RoundData =
  | { phase: 'final'; scores: Score[] }
  | (Question &
      (
        | { phase: 'pick' | 'answer' | 'guess'; secondsLeft: number | null }
        | { phase: 'reveal'; answer: number | null }
      ))

interface Question {
  number: number
  total: number
  question: string
  choices: string[]
  /** Whose pick is being guessed; null in a quiz. */
  subject: string | null
}

type Asked = Extract<RoundData, { phase: 'pick' | 'answer' | 'guess' }>
type Revealed = Extract<RoundData, { phase: 'reveal' }>

type TvData =
  | Extract<RoundData, { phase: 'final' }>
  | (Asked & { players: { name: string; answered: boolean }[] })
  | (Revealed & { answers: { name: string; choice: number | null }[]; scores: Score[] })

type PhoneData =
  | Extract<RoundData, { phase: 'final' }>
  | (Asked & { isSubject: boolean; canAnswer: boolean; mine: number | null })
  | (Revealed & { isSubject: boolean; mine: number | null })

const points = (n: number) => `${n} point${n === 1 ? '' : 's'}`

// Ties share a place.
const places = (scores: Score[]) => scores.map((s) => ({ ...s, place: scores.findIndex((o) => o.points === s.points) + 1 }))

// Long questions, ten choices or a big family: shrink the lettering until all of
// it is on the screen.
export function useFit() {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const fit = () => {
      const box = ref.current
      if (!box) return
      let size = 1
      box.style.fontSize = '1em'
      while (box.scrollHeight > box.clientHeight && size > 0.4) box.style.fontSize = `${(size -= 0.05)}em`
    }
    fit()
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  })
  return ref
}

export function RoundTv({ data }: TvProps) {
  const d = data as TvData
  const fit = useFit()
  if (d.phase === 'final') {
    return (
      <>
        <p className="tv-say tv-say-small">Final scores</p>
        <ol className="tv-board">
          {places(d.scores).map((s) => (
            <li key={s.name} className={s.place === 1 && s.points > 0 ? 'tv-first' : ''}>
              <span>{s.place}.</span>
              <span className="tv-name">{s.name}</span>
              <span>{points(s.points)}</span>
            </li>
          ))}
        </ol>
      </>
    )
  }
  const revealed = d.phase === 'reveal' ? d : null
  const doing =
    d.phase === 'pick'
      ? `${d.subject} is choosing...`
      : d.phase === 'guess'
        ? `What did ${d.subject} pick?`
        : d.phase === 'answer'
          ? 'Answer on your phone'
          : revealed!.answer === null
            ? `${d.subject} didn't pick: no points`
            : d.subject
              ? `${d.subject} picked...`
              : 'The answer is...'
  return (
    <div className="tv-round" ref={fit}>
      <p className="tv-muted">
        Question {d.number} of {d.total}
        {d.subject && ` - about ${d.subject}`}
      </p>
      <p className="tv-question">{d.question}</p>
      <p className="tv-doing" role="status">{doing}</p>
      <ul className={`tv-choices${d.choices.length > 6 ? ' tv-choices-many' : ''}`}>
        {d.choices.map((choice, i) => (
          <li key={i} className={!revealed || revealed.answer === null ? '' : revealed.answer === i ? 'tv-right' : 'tv-wrong'}>
            <span>{choice}</span>
            {'answers' in d && (
              <span className="tv-who">{d.answers.filter((a) => a.choice === i).map((a) => a.name).join(', ')}</span>
            )}
          </li>
        ))}
      </ul>
      {d.phase === 'reveal' && 'scores' in d && (
        <p className="tv-scores">{d.scores.map((s) => <span key={s.name}>{s.name} {s.points}</span>)}</p>
      )}
      {d.phase !== 'reveal' && 'players' in d && (
        <div className="tv-waiting">
          <ul className="tv-chips">
            {d.players.map((p) => (
              <li key={p.name} className={p.answered ? 'tv-chip-in' : ''}>
                {p.name} {p.answered ? 'IN' : '...'}
              </li>
            ))}
          </ul>
          {d.secondsLeft !== null && <span className="tv-clock">{d.secondsLeft}s</span>}
        </div>
      )}
    </div>
  )
}

export function RoundPhone({ data, send, busy }: PhoneProps) {
  const d = data as PhoneData
  if (d.phase === 'final') {
    return (
      <ol className="flex flex-col gap-2 text-left text-xl">
        {places(d.scores).map((s) => (
          <li key={s.name} className="flex justify-between gap-3 rounded-lg border border-gray-600 px-3 py-2">
            <span className="min-w-0 break-words">{s.place}. {s.name}</span>
            <span className="shrink-0">{points(s.points)}</span>
          </li>
        ))}
      </ol>
    )
  }

  let line: string
  if (d.phase === 'reveal') {
    if (d.answer === null) line = d.isSubject ? "You didn't pick: no points." : `${d.subject} didn't pick: no points.`
    else if (d.isSubject) line = 'That was your pick. See who got it on the TV.'
    else if (d.mine === null) line = 'You missed this one.'
    else line = d.mine === d.answer ? 'Right! A point for you.' : 'Not this time.'
  } else if (d.canAnswer) {
    if (d.mine !== null) line = 'Locked in. Look at the TV.'
    else line = d.phase === 'pick' ? "It's about you: pick your answer. Keep it secret!" : d.subject ? `What did ${d.subject} pick?` : 'Pick your answer.'
  } else if (d.phase === 'pick') line = `${d.subject} is choosing...`
  else line = d.isSubject ? "Everyone is guessing what you picked." : 'Look at the TV.'

  // A choice is a button only while this player may still make it.
  const open = d.phase !== 'reveal' && d.canAnswer && d.mine === null
  const mine = d.mine
  const answer = d.phase === 'reveal' ? d.answer : null
  return (
    <>
      <p className="text-sm text-gray-400">
        Question {d.number} of {d.total}
        {d.phase !== 'reveal' && d.secondsLeft !== null && ` - ${d.secondsLeft}s left`}
      </p>
      <p className="text-xl font-semibold break-words">{d.question}</p>
      <p role="status" className="font-bold text-amber-300">{line}</p>
      <ul className="flex flex-col gap-2">
        {d.choices.map((choice, i) => (
          <li key={i}>
            <button
              type="button"
              className={`w-full rounded-xl border-2 px-3 py-3 text-lg break-words ${
                answer === i
                  ? 'border-green-400 bg-green-900'
                  : mine === i
                    ? 'border-violet-400 bg-violet-800'
                    : 'border-gray-600 bg-gray-800'
              } ${open ? 'disabled:opacity-50' : ''}`}
              aria-pressed={mine === i}
              disabled={busy || !open}
              onClick={() => send(String(i))}
            >
              {choice}
              {mine === i && <span className="block text-sm">Your {d.phase === 'pick' || d.isSubject ? 'pick' : 'answer'}</span>}
              {answer === i && <span className="block text-sm">{d.subject ? `${d.subject}'s pick` : 'Right answer'}</span>}
            </button>
          </li>
        ))}
      </ul>
    </>
  )
}
