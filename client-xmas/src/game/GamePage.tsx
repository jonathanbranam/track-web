import { useEffect, useRef, useState } from 'react'
import HomeLink from '../HomeLink'
import { useBoards } from '../boards/useBoards'
import { formatScanTime } from '../admin/logic'
import { getGame, markGameSeen, sendAnswer, type Game, type GameClue } from './api'
import ProgressBar from './ProgressBar'

const HEADINGS: Record<GameClue['kind'], string> = {
  gift: 'Registered in a present',
  place: 'Found on a hidden clue',
  step: 'Puzzle step',
  timed: 'Unlocked',
}

function Clue({ clue, viewAs, onGame }: { clue: GameClue; viewAs?: number; onGame: (game: Game) => void }) {
  const [answer, setAnswer] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setMessage('')
    try {
      const result = await sendAnswer(clue.id, answer, viewAs)
      if (!result.correct) setMessage('RUDY: Wrong. Try again.')
      onGame(result.game)
    } catch (err) {
      setMessage((err as Error).message)
    }
    setBusy(false)
  }

  return (
    <section className={`rounded-xl bg-gray-800 p-3 flex flex-col gap-2 ${clue.isNew ? 'border-2 border-yellow-300' : ''}`}>
      <h2 className="text-sm text-gray-400">
        {clue.isNew && <strong className="text-yellow-300">NEW - </strong>}
        {HEADINGS[clue.kind]}
      </h2>
      {clue.prompt && <p className="whitespace-pre-wrap break-words">{clue.prompt}</p>}
      {clue.text && <p className="whitespace-pre-wrap break-words text-lg text-green-300">{clue.text}</p>}
      {clue.openBox && <p className="font-bold text-amber-300">You may now open the box in the {clue.openBox} paper.</p>}
      {clue.state === 'answer' && (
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
      )}
      {message && <p role="status" className="text-red-400">{message}</p>}
    </section>
  )
}

/** The family's hunt: progress, what this player has unlocked, and the leaderboard. */
export default function GamePage({ viewAs }: { viewAs?: number }) {
  const [game, setGame] = useState<Game>()
  const [error, setError] = useState('')
  const boards = useBoards(viewAs)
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
  const { players, familyScans, firsts } = game.leaderboard
  // New first, then steps waiting for an answer.
  const rank = (c: GameClue) => (c.isNew ? 0 : c.state === 'answer' ? 1 : 2)
  const clues = [...game.clues].sort((a, b) => rank(a) - rank(b))

  return (
    <div className="p-4 flex flex-col gap-3 max-w-md mx-auto">
      <HomeLink />
      <ProgressBar progress={game.progress} />
      <h1 className="font-semibold">My clues</h1>
      {clues.length === 0 && <p className="text-gray-400">Nothing unlocked yet.</p>}
      {clues.map((c) => (
        <Clue key={c.id} clue={c} viewAs={viewAs} onGame={setGame} />
      ))}

      {boards && (
        <>
          <h1 className="font-semibold">Overall completion</h1>
          <table className="w-full text-sm text-right">
            <thead className="text-gray-400">
              <tr>
                <th className="text-left">Who</th>
                <th>Games solved</th>
                <th>Gifts registered</th>
              </tr>
            </thead>
            <tbody>
              {boards.overall.map((p, i) => (
                <tr key={i} className="border-t border-gray-700">
                  <td className="text-left">{p.name}</td>
                  <td>{p.games}%</td>
                  <td>{p.gifts}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}

      <h1 className="font-semibold">Leaderboard</h1>
      <table className="w-full text-sm text-right">
        <thead className="text-gray-400">
          <tr>
            <th className="text-left">Who</th>
            <th>Gifts registered</th>
            <th>Registered first</th>
          </tr>
        </thead>
        <tbody>
          {players.map((p, i) => (
            <tr key={i} className="border-t border-gray-700">
              <td className="text-left">{p.name}</td>
              <td>{p.scans}</td>
              <td>{p.firsts}</td>
            </tr>
          ))}
          <tr className="border-t border-gray-500 font-semibold">
            <td className="text-left">Family</td>
            <td>{familyScans}</td>
            <td>{firsts.length}</td>
          </tr>
        </tbody>
      </table>
      {firsts.length > 0 && (
        <ul className="text-sm text-gray-400">
          {[...firsts].reverse().map((f) => (
            <li key={f.number}>Present #{f.number}: registered first by {f.name}, {formatScanTime(f.at)}</li>
          ))}
        </ul>
      )}
    </div>
  )
}
