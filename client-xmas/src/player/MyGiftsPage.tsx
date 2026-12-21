import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import AdventCalendar from '../calendar/AdventCalendar'
import { formatScanTime } from '../admin/logic'
import { dailyGames } from '../dailyGames'
import { useDecoder } from '../decoder/useDecoder'
import { getGame, type Game } from '../game/api'
import { huntSummary } from '../game/logic'
import ProgressBar from '../game/ProgressBar'
import { gameButton } from '../unfinished'
import { leaderboard, myScans } from './api'
import { RudyLine } from '../takeover/context'
import CodeForm from './CodeForm'
import { numberGifts, type MyGift } from './logic'
import OpeningList from './OpeningList'
import { usePhase } from './usePhase'

const GAMES = [
  { key: 'words', list: '/words', title: "Crack Rudy's password" },
  { key: 'grids', list: '/connections', title: "Untangle Rudy's files (Connections)" },
  { key: 'flakes', list: '/snowflake', title: "Catch Rudy's Snowflake" },
] as const

export default function MyGiftsPage({ viewAs }: { viewAs?: number }) {
  const [gifts, setGifts] = useState<MyGift[]>()
  const [openedOthers, setOpenedOthers] = useState(0)
  const [error, setError] = useState('')
  const [game, setGame] = useState<Game>()

  const phase = usePhase(viewAs)
  const live = phase?.live
  const decoder = useDecoder(viewAs, undefined, live === true)
  const [counts, setCounts] = useState<{ name: string; scans: number }[]>()

  const [daily, setDaily] = useState<Awaited<ReturnType<typeof dailyGames>>>()

  useEffect(() => {
    if (live === true) dailyGames(viewAs).then(setDaily)
  }, [live, viewAs])

  useEffect(() => {
    // A non-family login is refused: no progress bar or counts.
    if (live === true) getGame(viewAs).then(setGame, () => {})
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
      {decoder.open && (
        <Link to="/decoder" className="block rounded-xl bg-violet-600 p-4 text-center text-lg font-bold text-white">
          ELF's Decoder
        </Link>
      )}
      <OpeningList viewAs={viewAs} opening={phase?.opening} />
      {phase?.typeCode && (
        <>
          <CodeForm label="Type the code from a present or a clue" viewAs={viewAs} />
          <Link to="/clue" className="self-start underline">Enter Clue ID</Link>
        </>
      )}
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
      {live &&
        GAMES.map(({ key, list, title }) => {
          const b = gameButton(list, daily?.[key] ?? [])
          return (
            <Link
              key={key}
              to={b.to}
              className={`rounded-xl p-3 font-mono ${
                b.alert ? 'border-2 border-yellow-300 bg-red-700 font-bold text-white' : 'border border-green-700 bg-gray-800 text-green-300'
              }`}
            >
              <div>&gt; {title}</div>
              {b.line && (
                <div className="flex flex-wrap items-center justify-between gap-x-2 text-sm">
                  <span>{b.line}</span>
                  {b.newToday && <span className="rounded bg-yellow-300 px-2 font-bold text-gray-900">NEW today</span>}
                </div>
              )}
            </Link>
          )
        })}
      {live && <AdventCalendar viewAs={viewAs} />}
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
