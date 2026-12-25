// The quiz and "how well do you know" on the TV and the phones; what `data` holds
// is src/utils/xmasFinaleRounds.ts.
import { useLayoutEffect, useRef, useState } from 'react'
import DragOrder from '../order/DragOrder'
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
  /** Empty while the subject is choosing, but for the subject. */
  choices: string[]
  /** Whose pick is being guessed; null in a quiz. */
  subject: string | null
}

type Asked = Extract<RoundData, { phase: 'pick' | 'answer' | 'guess' }>
type Revealed = Extract<RoundData, { phase: 'reveal' }>

// A question answered by putting items in order (`choices` is then empty).
type OrderAsked = Question & { phase: 'answer'; secondsLeft: number | null; items: string[] }
type OrderRevealed = Question & { phase: 'reveal'; right: string[] }

type OrderTvData =
  | (OrderAsked & { players: { name: string; answered: boolean }[] })
  | (OrderRevealed & { fullyRight: number; scores: Score[] })

type OrderPhoneData =
  | (OrderAsked & { canAnswer: boolean; mine: string[] | null })
  | (OrderRevealed & { mine: string[] | null; inOrder: number; points: number })

type TvData =
  | Extract<RoundData, { phase: 'final' }>
  | (Asked & { players: { name: string; answered: boolean }[] })
  | (Revealed & { answers: { name: string; choice: number | null }[]; scores: Score[] })

type PhoneData =
  | Extract<RoundData, { phase: 'final' }>
  | (Asked & { isSubject: boolean; canAnswer: boolean; mine: number | null; canWrite?: boolean })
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
  if ('items' in (data as object) || 'right' in (data as object)) return <OrderRoundTv d={data as OrderTvData} />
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
      {d.choices.length > 0 && (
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
      )}
      {d.phase === 'reveal' && 'scores' in d && (
        <p className="tv-scores">{d.scores.map((s) => <span key={s.name}>{s.name} {s.points}</span>)}</p>
      )}
      {d.phase !== 'reveal' && 'players' in d && <Waiting players={d.players} secondsLeft={d.secondsLeft} />}
    </div>
  )
}

function Waiting({ players, secondsLeft }: { players: { name: string; answered: boolean }[]; secondsLeft: number | null }) {
  return (
    <div className="tv-waiting">
      <ul className="tv-chips">
        {players.map((p) => (
          <li key={p.name} className={p.answered ? 'tv-chip-in' : ''}>
            {p.name} {p.answered ? 'IN' : '...'}
          </li>
        ))}
      </ul>
      {secondsLeft !== null && <span className="tv-clock">{secondsLeft}s</span>}
    </div>
  )
}

// The items mixed while the question runs, numbered in their right order after it.
function OrderRoundTv({ d }: { d: OrderTvData }) {
  const fit = useFit()
  const many = (items: string[]) => (items.length > 4 ? ' tv-order-many' : '')
  return (
    <div className="tv-round" ref={fit}>
      <p className="tv-muted">
        Question {d.number} of {d.total}
      </p>
      <p className="tv-question">{d.question}</p>
      <p className="tv-doing" role="status">
        {d.phase === 'answer' ? 'Put these in order on your phone' : `The right order. Fully right: ${d.fullyRight}`}
      </p>
      {d.phase === 'answer' ? (
        <>
          <ul className="tv-choices">
            {d.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <Waiting players={d.players} secondsLeft={d.secondsLeft} />
        </>
      ) : (
        <>
          <ol className={`tv-choices tv-order${many(d.right)}`} style={{ gridTemplateRows: `repeat(${d.right.length > 4 ? Math.ceil(d.right.length / 2) : d.right.length}, auto)` }}>
            {d.right.map((item, i) => (
              <li key={item} className="tv-right">
                {i + 1}. {item}
              </li>
            ))}
          </ol>
          <p className="tv-scores">{d.scores.map((s) => <span key={s.name}>{s.name} {s.points}</span>)}</p>
        </>
      )}
    </div>
  )
}

export function RoundPhone({ data, send, busy }: PhoneProps) {
  const d = data as PhoneData
  if ('items' in (data as object) || 'right' in (data as object)) {
    return <OrderRoundPhone d={data as OrderPhoneData} send={send} busy={busy} />
  }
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
      {open && d.canWrite && <WriteOwn send={send} busy={busy} />}
    </>
  )
}

// The page is kept through a step's polls, so what is half typed stays.
function WriteOwn({ send, busy }: { send: PhoneProps['send']; busy: boolean }) {
  const [text, setText] = useState('')
  const empty = !text.trim().replace(/\.$/, '').trim()
  return (
    <form
      className="flex flex-col gap-2 text-left"
      onSubmit={(e) => {
        e.preventDefault()
        if (!empty && !busy) send(`own:${text}`)
      }}
    >
      <label className="flex flex-col gap-1">
        Or write your own
        <input
          className="w-full rounded-xl border-2 border-gray-500 bg-gray-800 px-3 py-3 text-lg lowercase"
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={40}
          autoComplete="off"
          autoCapitalize="none"
          enterKeyHint="send"
        />
      </label>
      <button type="submit" className="rounded-xl bg-red-700 py-3 text-lg font-bold text-white disabled:opacity-50" disabled={busy || empty}>
        Send my answer
      </button>
    </form>
  )
}

function OrderRoundPhone({ d, send, busy }: { d: OrderPhoneData; send: PhoneProps['send']; busy: boolean }) {
  // An item's id is where it was in the list given, which is what is sent back.
  // The page is kept through a step's polls, so the player's arranging stays.
  const [order, setOrder] = useState(() => (d.phase === 'answer' ? d.items.map((name, i) => ({ id: String(i), name })) : []))
  const head = (
    <>
      <p className="text-sm text-gray-400">
        Question {d.number} of {d.total}
        {d.phase === 'answer' && d.secondsLeft !== null && ` - ${d.secondsLeft}s left`}
      </p>
      <p className="text-xl font-semibold break-words">{d.question}</p>
    </>
  )
  if (d.phase === 'reveal') {
    const line = !d.mine
      ? 'You missed this one.'
      : d.inOrder === d.right.length
        ? 'All in order! A point for you.'
        : `${d.inOrder} of ${d.right.length} in order: ${points(d.points)}.`
    return (
      <>
        {head}
        <p role="status" className="font-bold text-amber-300">{line}</p>
        <OrderList title="The right order" items={d.right} />
        {d.mine && <OrderList title="Your order" items={d.mine} />}
      </>
    )
  }
  const open = d.canAnswer && d.mine === null
  return (
    <>
      {head}
      <p role="status" className="font-bold text-amber-300">
        {d.mine ? 'Locked in. Look at the TV.' : open ? 'Put these in order, then send.' : 'Look at the TV.'}
      </p>
      <div className="text-left">
        <DragOrder items={d.mine ? d.mine.map((name) => ({ id: name, name })) : order} onChange={setOrder} disabled={busy || !open} />
      </div>
      {open && (
        <button type="button" className="rounded-xl bg-red-700 py-4 text-xl font-bold text-white disabled:opacity-50" disabled={busy} onClick={() => send(order.map((i) => i.id).join(','))}>
          Send my order
        </button>
      )}
    </>
  )
}

function OrderList({ title, items }: { title: string; items: string[] }) {
  return (
    <section className="text-left">
      <h2 className="text-sm text-gray-400">{title}</h2>
      <ol className="flex flex-col gap-2">
        {items.map((item, i) => (
          <li key={item} className="rounded-xl border-2 border-gray-600 bg-gray-800 px-3 py-2 text-lg break-words">
            {i + 1}. {item}
          </li>
        ))}
      </ol>
    </section>
  )
}
