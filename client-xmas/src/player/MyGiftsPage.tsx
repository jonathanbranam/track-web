import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import AdventCalendar from '../calendar/AdventCalendar'
import { formatScanTime } from '../admin/logic'
import { getGame, type Game } from '../game/api'
import { huntSummary } from '../game/logic'
import ProgressBar from '../game/ProgressBar'
import { leaderboard, myScans } from './api'
import { numberGifts, type MyGift } from './logic'
import OpeningList from './OpeningList'
import { usePhase } from './usePhase'

export default function MyGiftsPage({ viewAs }: { viewAs?: number }) {
  const [gifts, setGifts] = useState<MyGift[]>()
  const [error, setError] = useState('')
  const [game, setGame] = useState<Game>()

  const phase = usePhase(viewAs)
  const live = phase?.live
  const [counts, setCounts] = useState<{ name: string; scans: number }[]>()

  useEffect(() => {
    // A non-family login is refused: no progress bar or counts.
    if (live === true) getGame(viewAs).then(setGame, () => {})
    if (live === false) leaderboard(viewAs).then(setCounts, () => {})
  }, [live])

  useEffect(() => {
    myScans(viewAs).then((r) => setGifts(numberGifts(r)), (e: Error) => setError(e.message))
  }, [])

  return (
    <div className="p-4 flex flex-col gap-3 max-w-md mx-auto">
      <OpeningList viewAs={viewAs} opening={phase?.opening} />
      {live && game && (
        <>
          <div className="rounded-xl bg-gray-800 p-3">
            <ProgressBar progress={game.progress} />
          </div>
          <Link to="/hunt" className="block rounded-xl bg-gray-800 p-3">
            <div className="flex items-center gap-2">
              <span className="font-semibold underline">Clues and puzzles</span>
              {game.received.some((c) => c.isNew) && (
                <span className="rounded bg-yellow-300 px-2 text-sm font-bold text-gray-900">NEW</span>
              )}
            </div>
            <p className="text-sm text-gray-400">{huntSummary(game)}</p>
          </Link>
          <Link to="/leaderboard" className="self-start underline">Leaderboard</Link>
        </>
      )}
      {live && (
        <>
          <Link to="/words" className="rounded-xl border border-green-700 bg-gray-800 p-3 font-mono text-green-300">
            &gt; Crack Rudy's password
          </Link>
          <Link to="/connections" className="rounded-xl border border-green-700 bg-gray-800 p-3 font-mono text-green-300">
            &gt; Untangle Rudy's files (Connections)
          </Link>
          <Link to="/snowflake" className="rounded-xl border border-green-700 bg-gray-800 p-3 font-mono text-green-300">
            &gt; Catch Rudy's Snowflake
          </Link>
        </>
      )}
      {live && <AdventCalendar viewAs={viewAs} />}
      <h1 className="font-semibold">My gifts{gifts ? ` (${gifts.length})` : ''}</h1>
      {error && <p role="alert" className="text-red-400">{error}</p>}
      {!gifts && !error && <p className="text-gray-400">Loading...</p>}
      {gifts?.length === 0 && <p className="text-gray-400">No gifts registered yet.</p>}
      {gifts?.map((gift) => (
        <Link key={gift.ref} to={`/found/${gift.ref}`} className="block rounded-xl bg-gray-800 p-3">
          <div className="text-xl font-bold">Gift {gift.number}</div>
          {gift.paper && <div className="break-words">Wrapping paper: {gift.paper}</div>}
          <div className="text-sm text-gray-400">Registered {formatScanTime(gift.firstScannedAt)}</div>
          {gift.lastScannedAt !== gift.firstScannedAt && (
            <div className="text-sm text-gray-400">Last registered {formatScanTime(gift.lastScannedAt)}</div>
          )}
        </Link>
      ))}
      {!live && !phase?.opening && counts && (
        <table className="mt-2 w-full text-sm">
          <caption className="text-left font-semibold text-base">Family gifts registered</caption>
          <tbody>
            {counts.map((p, i) => (
              <tr key={i} className="border-t border-gray-700">
                <td className="py-1">{p.name}</td>
                <td className="py-1 text-right">{p.scans}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}
