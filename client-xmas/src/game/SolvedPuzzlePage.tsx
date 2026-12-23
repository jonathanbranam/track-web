import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import HomeLink from '../HomeLink'
import { formatScanTime } from '../admin/logic'
import { PresentCard } from '../player/PresentPage'
import { getSolved, type ReceivedClue, type SolvedPuzzle } from './api'
import { Clue } from './Clue'

const list = (clues: ReceivedClue[]) => clues.map((c) => <Clue key={`${c.source}-${c.id}`} clue={c} />)

/** One solved puzzle: congratulations, any present it let them open, when, what solving it gave, and its clues. */
export default function SolvedPuzzlePage({ viewAs }: { viewAs?: number }) {
  const { id = '' } = useParams()
  const [puzzle, setPuzzle] = useState<SolvedPuzzle>()
  const [error, setError] = useState('')

  const load = () => {
    getSolved(id, viewAs).then(setPuzzle, (e: Error) => setError(e.message))
  }
  useEffect(load, [])

  return (
    <div className="p-4 flex flex-col gap-3 max-w-md mx-auto">
      <HomeLink />
      <Link to="/hunt" className="self-start text-sm underline">Clues and puzzles</Link>
      {!puzzle && <p className="text-gray-400">{error || 'Loading...'}</p>}
      {puzzle && (
        <>
          <h1 className="text-2xl font-bold text-center">Congratulations!</h1>
          <p className="text-lg text-center text-green-300 break-words">You solved {puzzle.name}.</p>
          {puzzle.presents.some((p) => !p.opened) && <p className="text-xl font-bold text-center">You get to open a present!</p>}
          {puzzle.presents.map((p) => (
            <PresentCard key={p.boxId} initial={p} viewAs={viewAs} onOpened={load} />
          ))}
          <p className="text-sm text-gray-400">Solved {formatScanTime(puzzle.solvedAt)}</p>
          {puzzle.alsoSolvedBy.length > 0 && (
            <p className="text-sm text-gray-400 break-words">Also solved by {puzzle.alsoSolvedBy.join(', ')}</p>
          )}
          {puzzle.reward.length > 0 && (
            <>
              <h2 className="font-semibold">Reward</h2>
              {list(puzzle.reward)}
            </>
          )}
          {puzzle.clues.length > 0 && (
            <>
              <h2 className="font-semibold">Clues</h2>
              {list(puzzle.clues)}
            </>
          )}
        </>
      )}
    </div>
  )
}
