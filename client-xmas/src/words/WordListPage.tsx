import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import HomeLink from '../HomeLink'
import Leaderboard from '../boards/Leaderboard'
import { useBoards } from '../boards/useBoards'
import { wordList, type PuzzleSummary } from './api'
import { puzzleDay } from './logic'
import './words.css'

function state(p: PuzzleSummary): string {
  if (p.solved) return 'Cracked'
  if (p.over) return 'Locked'
  if (!p.playable) return 'Clue only'
  return p.tries ? `${p.tries} tries so far` : 'Not tried'
}

export default function WordListPage({ viewAs }: { viewAs?: number }) {
  const [puzzles, setPuzzles] = useState<PuzzleSummary[]>()
  const [error, setError] = useState('')
  const boards = useBoards(viewAs)

  useEffect(() => {
    wordList(viewAs).then((r) => setPuzzles(r.puzzles), (e: Error) => setError(e.message))
  }, [])

  return (
    <div className="wg p-3 flex flex-col gap-3 max-w-md mx-auto">
      <h1 className="wg-title">RUDY'S PASSWORDS</h1>
      <p className="text-sm text-gray-400">Rudy changes the password every night at midnight Eastern.</p>
      <HomeLink />
      {boards && <Leaderboard board={boards.words} last={{ title: 'Fewest mistakes', of: (p) => p.fewest }} />}
      {error && <p role="alert" className="text-red-400">{error}</p>}
      {!puzzles && !error && <p className="text-gray-400">Loading...</p>}
      {puzzles?.length === 0 && <p className="wg-rudy">RUDY: Nothing to crack yet. Come back soon.</p>}
      {puzzles?.map((p) => (
        <Link key={p.date} to={`/words/${p.date}`} className="block rounded-xl bg-gray-800 p-3">
          <div className="flex justify-between gap-2">
            <strong>{puzzleDay(p.date)}</strong>
            <span className={p.solved ? 'text-green-400' : 'text-amber-300'}>
              {(p.newPuzzle || p.newClue) && 'NEW - '}
              {state(p)}
            </span>
          </div>
          {p.hasClue && <div className="text-sm text-green-300">Clue unlocked</div>}
          {p.solvedBy.length > 0 && <div className="text-sm text-gray-400">Cracked by: {p.solvedBy.join(', ')}</div>}
        </Link>
      ))}
    </div>
  )
}
