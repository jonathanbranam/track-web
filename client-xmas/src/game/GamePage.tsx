import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { formatAnswerFrom, formatScanTime } from '../admin/logic'
import { getDecoder } from '../decoder/api'
import HomeLink from '../HomeLink'
import { RudyLine } from '../takeover/context'
import { getGame, markGameSeen, sendAnswer, type Game, type GameClue, type ReceivedClue } from './api'
import { card, Clue, newMark } from './Clue'

/** The player's own earlier answers, as typed. */
export function Tried({ words }: { words?: string[] }) {
  if (!words?.length) return null
  return <p className="text-sm text-gray-400 break-words">You've tried: {words.join(', ')}</p>
}

// A hunt step waiting for its answer.
function Step({ step, viewAs, onGame }: { step: GameClue; viewAs?: number; onGame: (game: Game) => void }) {
  const [answer, setAnswer] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [, tick] = useState(0)
  // Counted from the seconds left, so the phone's clock doesn't matter.
  const until = useMemo(() => (step.retryIn ? Date.now() + step.retryIn * 1000 : 0), [step])
  const wait = Math.max(0, Math.ceil((until - Date.now()) / 1000))

  useEffect(() => {
    if (until <= Date.now()) return
    const timer = setInterval(() => {
      tick((n) => n + 1)
      if (Date.now() >= until) clearInterval(timer)
    }, 250)
    return () => clearInterval(timer)
  }, [until])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setMessage('')
    try {
      const result = await sendAnswer(step.id, answer, viewAs)
      if (result.correct === false) setMessage('RUDY: Wrong. Try again.')
      onGame(result.game)
    } catch (err) {
      setMessage((err as Error).message)
    }
    setBusy(false)
  }

  return (
    <section className={card(step.isNew)}>
      <h3 className="text-sm text-gray-400">
        {step.isNew && newMark}
        Puzzle step
      </h3>
      <p className="whitespace-pre-wrap break-words">{step.prompt}</p>
      {step.answerFrom ? (
        <p className="text-amber-300">You can answer this from {formatAnswerFrom(step.answerFrom)}.</p>
      ) : (
        <form className="flex gap-2" onSubmit={submit}>
          <input
            className="flex-1 min-w-0 rounded-lg bg-gray-900 border border-gray-600 px-3 py-2 disabled:opacity-50"
            disabled={wait > 0}
            aria-label="Answer"
            required
            maxLength={100}
            autoCapitalize="none"
            autoCorrect="off"
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
          />
          <button className="rounded-lg bg-violet-600 px-4 py-2 disabled:opacity-50" disabled={wait > 0 || busy || viewAs !== undefined}>
            Send
          </button>
        </form>
      )}
      <Tried words={step.tried} />
      {wait > 0 ? (
        <p className="text-red-400">
          RUDY: Too many wrong answers. Cool your circuits.{' '}
          <span role="timer">Try again in {Math.floor(wait / 60)}:{String(wait % 60).padStart(2, '0')}</span>
        </p>
      ) : (
        message && <p role="status" className="text-red-400">{message}</p>
      )}
    </section>
  )
}

function Section({ title, about, children }: { title: string; about: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3 border-b border-gray-700 pb-4 last:border-b-0">
      <div>
        <h2 className="font-semibold">{title}</h2>
        <p className="text-sm text-gray-400">{about}</p>
      </div>
      {children}
    </section>
  )
}

/** The puzzles waiting for an answer, the open clues, then the solved puzzles. */
export default function GamePage({ viewAs }: { viewAs?: number }) {
  const [game, setGame] = useState<Game>()
  const [error, setError] = useState('')
  const [decoder, setDecoder] = useState(false)
  // One load per visit: a second one (StrictMode) could answer after /seen and drop the NEW marks.
  const loaded = useRef(false)

  useEffect(() => {
    if (loaded.current) return
    loaded.current = true
    // Says nothing about the Decoder unless it is open.
    getDecoder(viewAs).then((d) => setDecoder(d.open), () => {})
    getGame(viewAs).then(
      (r) => {
        setGame(r)
        // The page keeps its NEW marks; the next visit drops them.
        markGameSeen(viewAs).catch(() => {})
      },
      (e: Error) => setError(e.message)
    )
  }, [])

  if (!game) return <p className="p-4 text-gray-400">{error || 'Loading...'}</p>
  // New steps first.
  const steps = game.clues.filter((c) => c.state === 'answer').sort((a, b) => Number(b.isNew) - Number(a.isNew))
  const current = game.received.filter((c) => !c.used)
  const used = game.received.filter((c) => c.used)
  const list = (clues: ReceivedClue[]) => clues.map((c) => <Clue key={`${c.source}-${c.id}`} clue={c} />)

  return (
    <div className="p-4 flex flex-col gap-3 max-w-md mx-auto">
      <HomeLink />
      <h1 className="text-xl font-bold">Clues and puzzles</h1>
      <RudyLine />
      {decoder && (
        <Link to="/decoder" className="block rounded-xl border border-violet-500 bg-gray-800 p-3">
          <span className="block text-lg font-semibold">ELF's Decoder</span>
          <span className="block text-sm text-gray-400">ELF: Rudy scrambled the cards. Point your camera at one and I'll decode it.</span>
        </Link>
      )}
      {game.openPuzzles.map((p) => (
        <section key={p.number} className="rounded-xl border border-violet-500 bg-gray-800 p-3">
          <h2 className="text-lg font-semibold">Puzzle {p.number} unlocked</h2>
          <p className="text-sm text-gray-400 break-words">
            {p.solvedBy.length ? `Solved by ${p.solvedBy.join(', ')}` : 'Nobody has solved it yet.'}
          </p>
        </section>
      ))}
      {game.orders.map((o) => (
        <Link key={o.id} to={`/order/${o.id}`} className="block rounded-xl border border-violet-500 bg-gray-800 p-3">
          <span className="block text-lg font-semibold">{o.found === o.total ? 'Put them in order' : 'Keep finding them'}</span>
          <span className="block text-sm text-gray-400">
            You have found {o.found} of {o.total}.
          </span>
        </Link>
      ))}
      {game.openPuzzles.length === 0 && game.orders.length === 0 && steps.every((s) => s.answerFrom) && (
        <p className="rounded-xl bg-gray-800 p-3 text-gray-400">No puzzle to solve right now. Watch for the next one.</p>
      )}
      {steps.length > 0 && (
        <Section title={`Needs your answer (${steps.length})`} about="Work this out from your clues, then type the answer.">
          {steps.map((s) => (
            <Step key={s.id} step={s} viewAs={viewAs} onGame={setGame} />
          ))}
        </Section>
      )}
      <Section title={`Open clues (${current.length})`} about="Each one helps solve a puzzle. We won't say which one.">
        {current.length === 0 && <p className="text-gray-400">You have no open clues right now.</p>}
        {list(current)}
      </Section>
      <Section title={`Solved puzzles (${game.solved.length})`} about="Clues you've used are kept here.">
        {game.solved.length === 0 && <p className="text-gray-400">You haven't solved a puzzle yet.</p>}
        {game.solved.map((p) => (
          <Link key={p.id} to={`/solved/${p.id}`} className="block rounded-xl bg-gray-800 p-3">
            <span className="block text-lg font-semibold break-words">{p.name}</span>
            <span className="block text-sm text-gray-400">Solved {formatScanTime(p.solvedAt)}</span>
            {p.alsoSolvedBy.length > 0 && (
              <span className="block text-sm text-gray-400 break-words">Also solved by {p.alsoSolvedBy.join(', ')}</span>
            )}
          </Link>
        ))}
      </Section>
      {used.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="font-semibold">Used clues</h2>
          {list(used)}
        </section>
      )}
    </div>
  )
}
