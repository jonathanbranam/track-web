import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import HomeLink from '../HomeLink'
import { formatScanTime } from '../admin/logic'
import { getGame, markGameSeen, sendAnswer, type Game, type GameClue, type ReceivedClue } from './api'
import ProgressBar from './ProgressBar'

const card = (isNew: boolean) => `rounded-xl bg-gray-800 p-3 flex flex-col gap-2 ${isNew ? 'border-2 border-yellow-300' : ''}`
const newMark = <strong className="text-yellow-300">NEW - </strong>

// A hunt step waiting for its answer.
function Step({ step, viewAs, onGame }: { step: GameClue; viewAs?: number; onGame: (game: Game) => void }) {
  const [answer, setAnswer] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setMessage('')
    try {
      const result = await sendAnswer(step.id, answer, viewAs)
      if (!result.correct) setMessage('RUDY: Wrong. Try again.')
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
      <form className="flex gap-2" onSubmit={submit}>
        <input
          className="flex-1 min-w-0 rounded-lg bg-gray-900 border border-gray-600 px-3 py-2"
          aria-label="Answer"
          required
          maxLength={100}
          autoCapitalize="none"
          autoCorrect="off"
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
        />
        <button className="rounded-lg bg-violet-600 px-4 py-2 disabled:opacity-50" disabled={busy || viewAs !== undefined}>
          Send
        </button>
      </form>
      {message && <p role="status" className="text-red-400">{message}</p>}
    </section>
  )
}

// Used clues show everything too; only their section and label set them apart.
function Clue({ clue }: { clue: ReceivedClue }) {
  return (
    <section className={card(clue.isNew)}>
      <h3 className="text-sm text-gray-400">
        {clue.isNew && newMark}
        {clue.label}
        {clue.used && <span className="ml-2 rounded border border-gray-500 px-1">Used</span>}
      </h3>
      <p className="text-xs text-gray-400">Received {formatScanTime(clue.receivedAt)}</p>
      {clue.prompt && <p className="whitespace-pre-wrap break-words">{clue.prompt}</p>}
      {clue.answer && <p className="whitespace-pre-wrap break-words font-semibold">Answer:{clue.answer.includes('\n') ? '\n' : ' '}{clue.answer}</p>}
      {clue.text && <p className="whitespace-pre-wrap break-words text-lg text-green-300">{clue.text}</p>}
      {clue.openBox && <p className="font-bold text-amber-300">You may now open the box in the {clue.openBox} paper.</p>}
      {clue.link && <Link to={clue.link} className="text-sm underline self-start">
          {clue.link.startsWith('/day/') ? 'Go to that day' : `Go to ${clue.label}`}
        </Link>}
    </section>
  )
}

/** The puzzles waiting for an answer, then every clue this player has received. */
export default function GamePage({ viewAs }: { viewAs?: number }) {
  const [game, setGame] = useState<Game>()
  const [error, setError] = useState('')
  // One load per visit: a second one (StrictMode) could answer after /seen and drop the NEW marks.
  const loaded = useRef(false)

  useEffect(() => {
    if (loaded.current) return
    loaded.current = true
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
      <ProgressBar progress={game.progress} />
      {steps.length > 0 && (
        <>
          <h2 className="font-semibold">Puzzles to solve</h2>
          {steps.map((s) => (
            <Step key={s.id} step={s} viewAs={viewAs} onGame={setGame} />
          ))}
        </>
      )}
      <h2 className="font-semibold">My clues</h2>
      {current.length === 0 && <p className="text-gray-400">{used.length ? 'No unused clues.' : 'Nothing unlocked yet.'}</p>}
      {list(current)}
      {used.length > 0 && (
        <>
          <h2 className="mt-3 border-t border-gray-700 pt-3 font-semibold">Used clues</h2>
          {list(used)}
        </>
      )}
    </div>
  )
}
