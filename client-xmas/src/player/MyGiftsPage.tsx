import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { formatScanTime } from '../admin/logic'
import { leaderboard, myScans } from './api'
import { RudyLine } from '../takeover/context'
import CodeForm from './CodeForm'
import { DecoderLink, Games } from './Games'
import { numberGifts, type MyGift } from './logic'
import OpeningList from './OpeningList'
import { usePhase } from './usePhase'

export default function MyGiftsPage({ viewAs }: { viewAs?: number }) {
  const [gifts, setGifts] = useState<MyGift[]>()
  const [openedOthers, setOpenedOthers] = useState(0)
  const [error, setError] = useState('')
  const phase = usePhase(viewAs)
  const live = phase?.live
  const [counts, setCounts] = useState<{ name: string; scans: number }[]>()

  useEffect(() => {
    // A non-family login is refused: no counts.
    if (live === false) leaderboard(viewAs).then(setCounts, () => {})
  }, [live])

  useEffect(() => {
    myScans(viewAs).then(
      (r) => {
        setGifts(numberGifts(r.gifts))
        setOpenedOthers(r.openedOthers)
      },
      (e: Error) => setError(e.message),
    )
  }, [])

  return (
    <div className="p-4 flex flex-col gap-3 max-w-md mx-auto">
      <RudyLine />
      {live && <DecoderLink viewAs={viewAs} />}
      <OpeningList viewAs={viewAs} opening={phase?.opening} />
      {phase?.opening && phase.playing && (
        <Link to="/games" className="block rounded-xl bg-green-700 p-4 text-center text-lg font-bold text-white">
          Games and clues
        </Link>
      )}
      {phase?.typeCode && (
        <>
          <CodeForm label="Type the code from a present or a clue" viewAs={viewAs} />
          <Link to="/clue" className="self-start underline">Enter Clue ID</Link>
        </>
      )}
      {live && <Games viewAs={viewAs} />}
      <h1 className="font-semibold">My gifts{gifts ? ` (${gifts.length + openedOthers})` : ''}</h1>
      {error && <p role="alert" className="text-red-400">{error}</p>}
      {!gifts && !error && <p className="text-gray-400">Loading...</p>}
      {gifts?.length === 0 && openedOthers === 0 && <p className="text-gray-400">No gifts registered yet.</p>}
      {gifts?.map((gift) => (
        <Link key={gift.ref} to={`/found/${gift.ref}`} className="block rounded-xl bg-gray-800 p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xl font-bold">Gift {gift.number}</span>
            {gift.opened && <span className="rounded bg-gray-700 px-2 text-sm">Opened</span>}
          </div>
          {gift.paper && <div className="break-words">Wrapping paper: {gift.paper}</div>}
          <div className="text-sm text-gray-400">Registered {formatScanTime(gift.firstScannedAt)}</div>
          {gift.lastScannedAt !== gift.firstScannedAt && (
            <div className="text-sm text-gray-400">Last registered {formatScanTime(gift.lastScannedAt)}</div>
          )}
        </Link>
      ))}
      {openedOthers > 0 && (
        <p className="text-sm text-gray-400">
          {openedOthers === 1 ? '1 opened present also counts' : `${openedOthers} opened presents also count`} for everyone
        </p>
      )}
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
