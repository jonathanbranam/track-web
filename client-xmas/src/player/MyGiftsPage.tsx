import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { formatScanTime } from '../admin/logic'
import { getGame, type Game } from '../game/api'
import ProgressBar from '../game/ProgressBar'
import { myScans } from './api'
import { numberGifts, type MyGift } from './logic'

export default function MyGiftsPage({ viewAs }: { viewAs?: number }) {
  const [gifts, setGifts] = useState<MyGift[]>()
  const [error, setError] = useState('')
  const [game, setGame] = useState<Game>()

  useEffect(() => {
    // A non-family login is refused: no progress bar.
    getGame(viewAs).then(setGame, () => {})
    myScans(viewAs).then((r) => setGifts(numberGifts(r)), (e: Error) => setError(e.message))
  }, [])

  return (
    <div className="p-4 flex flex-col gap-3 max-w-md mx-auto">
      {game && (
        <Link to="/hunt" className="block rounded-xl bg-gray-800 p-3">
          <ProgressBar progress={game.progress} />
          <div className="mt-2 underline">Clues and leaderboard</div>
        </Link>
      )}
      <Link to="/words" className="rounded-xl border border-green-700 bg-gray-800 p-3 font-mono text-green-300">
        &gt; Crack Rudy's password
      </Link>
      <Link to="/connections" className="rounded-xl border border-green-700 bg-gray-800 p-3 font-mono text-green-300">
        &gt; Untangle Rudy's files (Connections)
      </Link>
      <h1 className="font-semibold">My gifts{gifts ? ` (${gifts.length})` : ''}</h1>
      {error && <p role="alert" className="text-red-400">{error}</p>}
      {!gifts && !error && <p className="text-gray-400">Loading...</p>}
      {gifts?.length === 0 && <p className="text-gray-400">No gifts yet. Scan a gift's tag to add it.</p>}
      {gifts?.map((gift) => (
        <div key={gift.number} className="rounded-xl bg-gray-800 p-3">
          <div className="text-xl font-bold">Gift {gift.number}</div>
          <div className="text-sm text-gray-400">Found {formatScanTime(gift.firstScannedAt)}</div>
          {gift.lastScannedAt !== gift.firstScannedAt && (
            <div className="text-sm text-gray-400">Last scanned {formatScanTime(gift.lastScannedAt)}</div>
          )}
        </div>
      ))}
    </div>
  )
}
