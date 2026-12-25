import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import AdventCalendar from '../calendar/AdventCalendar'
import { dailyGames } from '../dailyGames'
import { useDecoder } from '../decoder/useDecoder'
import { getGame, type Game } from '../game/api'
import { huntSummary } from '../game/logic'
import ProgressBar from '../game/ProgressBar'
import { gameButton } from '../unfinished'

// What a player has of the games: on the home page while they are on, and on
// /games in present opening. Mount only when they can be played.

const GAMES = [
  { key: 'words', list: '/words', title: "Crack Rudy's password" },
  { key: 'grids', list: '/connections', title: "Untangle Rudy's files (Connections)" },
  { key: 'flakes', list: '/snowflake', title: "Catch Rudy's Snowflake" },
] as const

export function DecoderLink({ viewAs }: { viewAs?: number }) {
  const decoder = useDecoder(viewAs, undefined, true)
  if (!decoder.open) return null
  return (
    <Link to="/decoder" className="block rounded-xl bg-violet-600 p-4 text-center text-lg font-bold text-white">
      ELF's Decoder
    </Link>
  )
}

export function Games({ viewAs }: { viewAs?: number }) {
  const [game, setGame] = useState<Game>()
  const [daily, setDaily] = useState<Awaited<ReturnType<typeof dailyGames>>>()

  useEffect(() => {
    dailyGames(viewAs).then(setDaily)
    // A non-family login is refused: no progress bar.
    getGame(viewAs).then(setGame, () => {})
  }, [viewAs])

  return (
    <>
      {game && (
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
      {GAMES.map(({ key, list, title }) => {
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
      <AdventCalendar viewAs={viewAs} />
    </>
  )
}
