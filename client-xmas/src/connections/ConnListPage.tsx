import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import HomeLink from '../HomeLink'
import Leaderboard from '../boards/Leaderboard'
import { useBoards } from '../boards/useBoards'
import { connList, type ConnSummary } from './api'
import '../words/words.css'

function state(p: ConnSummary): string {
  if (p.solved) return 'Solved'
  if (p.failed) return 'Locked out'
  if (!p.playable) return 'Clue only'
  return p.guesses ? 'In progress' : 'Not tried'
}

export default function ConnListPage({ viewAs }: { viewAs?: number }) {
  const [puzzles, setPuzzles] = useState<ConnSummary[]>()
  const [error, setError] = useState('')
  const boards = useBoards(viewAs)

  useEffect(() => {
    connList(viewAs).then((r) => setPuzzles(r.puzzles), (e: Error) => setError(e.message))
  }, [])

  return (
    <div className="wg p-3 flex flex-col gap-3 max-w-md mx-auto">
      <h1 className="wg-title">RUDY'S FILES</h1>
      <p className="text-sm text-gray-400">Rudy has scrambled the files. Sort 16 words into four groups of four.</p>
      <HomeLink />
      {boards && <Leaderboard board={boards.connections} last={{ title: 'Fewest mistakes', of: (p) => p.fewest }} />}
      {error && <p role="alert" className="text-red-400">{error}</p>}
      {!puzzles && !error && <p className="text-gray-400">Loading...</p>}
      {puzzles?.length === 0 && <p className="wg-rudy">RUDY: No files for you yet. Come back later.</p>}
      {puzzles?.map((p) => (
        <Link key={p.id} to={`/connections/${p.id}`} className="block rounded-xl bg-gray-800 p-3">
          <div className="flex justify-between gap-2">
            <strong>{p.name}</strong>
            <span className={p.solved ? 'text-green-400' : 'text-amber-300'}>
              {(p.newPuzzle || p.newClue) && 'NEW - '}
              {state(p)}
            </span>
          </div>
          {p.hasClue && <div className="text-sm text-green-300">Clue unlocked</div>}
          {p.solvedBy.length > 0 && <div className="text-sm text-gray-400">Solved by: {p.solvedBy.join(', ')}</div>}
        </Link>
      ))}
    </div>
  )
}
