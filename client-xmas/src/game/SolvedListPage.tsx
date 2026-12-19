import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import HomeLink from '../HomeLink'
import { formatScanTime } from '../admin/logic'
import { getGame, type Solved } from './api'

/** The story puzzles this player has solved. */
export default function SolvedListPage({ viewAs }: { viewAs?: number }) {
  const [solved, setSolved] = useState<Solved[]>()
  const [error, setError] = useState('')

  useEffect(() => {
    getGame(viewAs).then((r) => setSolved(r.solved), (e: Error) => setError(e.message))
  }, [])

  if (!solved) return <p className="p-4 text-gray-400">{error || 'Loading...'}</p>
  return (
    <div className="p-4 flex flex-col gap-3 max-w-md mx-auto">
      <HomeLink />
      <Link to="/hunt" className="self-start text-sm underline">My clues</Link>
      <h1 className="font-semibold">Solved puzzles</h1>
      {solved.length === 0 && <p className="text-gray-400">None yet.</p>}
      {solved.map((p) => (
        <Link key={p.id} to={`/solved/${p.id}`} className="block rounded-xl bg-gray-800 p-3">
          <span className="block text-lg font-semibold break-words">{p.name}</span>
          <span className="block text-sm text-gray-400">Solved {formatScanTime(p.solvedAt)}</span>
        </Link>
      ))}
    </div>
  )
}
