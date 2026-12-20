import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import HomeLink from '../HomeLink'
import Leaderboard from '../boards/Leaderboard'
import { useBoards } from '../boards/useBoards'
import { puzzleDay } from '../words/logic'
import { snowList, type SnowSummary } from './api'
import '../words/words.css'

export default function SnowflakeListPage({ viewAs }: { viewAs?: number }) {
  const [puzzles, setPuzzles] = useState<SnowSummary[]>()
  const [error, setError] = useState('')
  const boards = useBoards(viewAs)

  useEffect(() => {
    snowList(viewAs).then((r) => setPuzzles(r.puzzles), (e: Error) => setError(e.message))
  }, [])

  return (
    <div className="wg p-3 flex flex-col gap-3 max-w-md mx-auto">
      <h1 className="wg-title">SNOWFLAKE</h1>
      <p className="text-sm text-gray-400">
        Seven letters. {puzzles?.some((p) => p.total === 0) ? 'Make words.' : 'Make words, and find the hidden bonus words.'}
      </p>
      <HomeLink />
      {boards && (
        <Leaderboard board={boards.snowflakes} last={{ title: 'Words found', of: (p) => p.words }} />
      )}
      {error && <p role="alert" className="text-red-400">{error}</p>}
      {!puzzles && !error && <p className="text-gray-400">Loading...</p>}
      {puzzles?.length === 0 && <p className="wg-rudy">RUDY: No snowflakes yet. Come back later.</p>}
      {puzzles?.map((p) => (
        <Link key={p.date} to={`/snowflake/${p.date}`} className="block rounded-xl bg-gray-800 p-3">
          <div className="flex justify-between gap-2">
            <strong>{puzzleDay(p.date)}</strong>
            <span className={p.solved ? 'text-green-400' : 'text-amber-300'}>
              {(p.newPuzzle || p.newClue) && 'NEW - '}
              {p.solved ? 'Solved' : p.started ? 'In progress' : 'Not tried'}
            </span>
          </div>
          <div className="text-sm text-gray-400">
            {p.total > 0 ? `Found ${p.found} of ${p.total} bonus words${p.started || p.hintCost > 0 ? `, score ${p.score}` : ''}${p.hintCost > 0 ? ` (hints -${p.hintCost})` : ''}` : `${p.score} of ${p.goal} points`}
          </div>
        </Link>
      ))}
    </div>
  )
}
