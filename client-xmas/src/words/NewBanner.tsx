import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { connList, type ConnSummary } from '../connections/api'
import { getGame } from '../game/api'
import { huntNotice } from '../game/logic'
import { myPresents, type PresentRef } from '../player/api'
import { snowList, type SnowSummary } from '../snowflake/api'
import { wordList, type PuzzleSummary } from './api'
import { puzzleDay } from './logic'

/**
 * Loud notice of presents unlocked early and, with `games` on, of puzzles and
 * unlocks the player has not opened yet.
 */
export default function NewBanner({ viewAs, games }: { viewAs?: number; games: boolean }) {
  const { pathname } = useLocation()
  const [puzzles, setPuzzles] = useState<PuzzleSummary[]>([])

  const [notice, setNotice] = useState<string | null>(null)
  const [boards, setBoards] = useState<ConnSummary[]>([])
  const [flakes, setFlakes] = useState<SnowSummary[]>([])
  const [unlocked, setUnlocked] = useState<PresentRef[]>([])

  useEffect(() => {
    // In present opening everything is unlocked, so there is nothing to announce.
    // A non-family login is refused: no banner.
    myPresents(viewAs).then((r) => setUnlocked(r.remaining === null ? r.mine : []), () => setUnlocked([]))
  }, [pathname, viewAs])

  useEffect(() => {
    if (!games) {
      setNotice(null)
      setBoards([])
      setPuzzles([])
      setFlakes([])
      return
    }
    getGame(viewAs).then(
      (r) => {
        // Clues from the tag puzzles are announced like the hunt's own.
        const tags = r.received.filter((c) => c.source === 'tag').map((c) => ({ state: 'unlocked' as const, isNew: c.isNew }))
        setNotice(huntNotice([...r.clues, ...tags]))
      },
      () => setNotice(null)
    )
    // A non-family login is refused: no banner.
    connList(viewAs).then((r) => setBoards(r.puzzles), () => setBoards([]))
    snowList(viewAs).then((r) => setFlakes(r.puzzles), () => setFlakes([]))
    wordList(viewAs).then((r) => setPuzzles(r.puzzles), () => setPuzzles([]))
  }, [pathname, viewAs, games])

  // The clue list shows new clues itself, and reading it clears them.
  const onList = pathname === '/hunt'
  const fresh = puzzles.filter((p) => p.newPuzzle || (p.newClue && !onList))
  // Not over a game: it would push the keyboard off a phone screen.
  // Not on a clue's own page: an earlier notice there would read as that clue's doing.
  const hunt = notice !== null && !onList && !pathname.startsWith('/c/')
  const grids = boards.filter((p) => p.newPuzzle || (p.newClue && !onList))
  const snow = flakes.filter((p) => p.newPuzzle || (p.newClue && !onList))
  const playingOne = pathname.startsWith('/snowflake/') || pathname.startsWith('/words/') || pathname.startsWith('/connections/')
  const presents = pathname.startsWith('/present/') ? 0 : unlocked.length
  if ((fresh.length === 0 && grids.length === 0 && snow.length === 0 && !hunt && !presents) || playingOne) return null
  return (
    <div role="status" className="m-3 flex flex-col gap-2">
      {presents > 0 && (
        <Link
          to={presents === 1 ? `/present/${unlocked[0].boxId}` : '/'}
          className="block rounded-xl border-2 border-yellow-300 bg-red-700 px-4 py-3 text-center font-bold text-white"
        >
          {presents === 1 ? 'You have an unlocked present' : `You have ${presents} unlocked presents`}. Tap to see.
        </Link>
      )}
      {hunt && (
        <Link to="/hunt" className="block rounded-xl border-2 border-yellow-300 bg-red-700 px-4 py-3 text-center font-bold text-white">
          {notice}
        </Link>
      )}
      {grids.map((p) => (
        <Link
          key={`grid-${p.id}`}
          to={`/connections/${p.id}`}
          className="block rounded-xl border-2 border-yellow-300 bg-red-700 px-4 py-3 text-center font-bold text-white"
        >
          NEW: {p.newClue && !onList ? 'a clue was unlocked' : "Rudy's files to untangle"} ({p.name}). Tap to open.
        </Link>
      ))}
      {snow.map((p) => (
        <Link
          key={`snow-${p.date}`}
          to={`/snowflake/${p.date}`}
          className="block rounded-xl border-2 border-yellow-300 bg-red-700 px-4 py-3 text-center font-bold text-white"
        >
          NEW: {p.newClue && !onList ? 'a clue was unlocked' : "Rudy's Snowflake"} ({puzzleDay(p.date)}). Tap to open.
        </Link>
      ))}
      {fresh.map((p) => (
        <Link
          key={p.date}
          to={`/words/${p.date}`}
          className="block rounded-xl border-2 border-yellow-300 bg-red-700 px-4 py-3 text-center font-bold text-white"
        >
          NEW: {p.newClue && !onList ? 'a clue was unlocked' : 'a password to crack'} ({puzzleDay(p.date)}). Tap to open.
        </Link>
      ))}
    </div>
  )
}
