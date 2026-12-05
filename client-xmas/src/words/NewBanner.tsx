import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { connList, type ConnSummary } from '../connections/api'
import { getGame } from '../game/api'
import { huntNotice } from '../game/logic'
import { wordList, type PuzzleSummary } from './api'
import { puzzleDay } from './logic'

/** Loud notice of puzzles and unlocks the player has not opened yet. */
export default function NewBanner({ viewAs }: { viewAs?: number }) {
  const { pathname } = useLocation()
  const [puzzles, setPuzzles] = useState<PuzzleSummary[]>([])

  const [notice, setNotice] = useState<string | null>(null)
  const [boards, setBoards] = useState<ConnSummary[]>([])

  useEffect(() => {
    getGame(viewAs).then((r) => setNotice(huntNotice(r.clues)), () => setNotice(null))
    // A non-family login is refused: no banner.
    connList(viewAs).then((r) => setBoards(r.puzzles), () => setBoards([]))
    wordList(viewAs).then((r) => setPuzzles(r.puzzles), () => setPuzzles([]))
  }, [pathname, viewAs])

  const fresh = puzzles.filter((p) => p.newPuzzle || p.newClue)
  // Not over a game: it would push the keyboard off a phone screen.
  const hunt = notice !== null && pathname !== '/hunt'
  const grids = boards.filter((p) => p.newPuzzle || p.newClue)
  const playingOne = pathname.startsWith('/words/') || pathname.startsWith('/connections/')
  if ((fresh.length === 0 && grids.length === 0 && !hunt) || playingOne) return null
  return (
    <div role="status" className="m-3 flex flex-col gap-2">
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
          NEW: {p.newClue ? 'a clue was unlocked' : "Rudy's files to untangle"} (grid {p.id}). Tap to open.
        </Link>
      ))}
      {fresh.map((p) => (
        <Link
          key={p.date}
          to={`/words/${p.date}`}
          className="block rounded-xl border-2 border-yellow-300 bg-red-700 px-4 py-3 text-center font-bold text-white"
        >
          NEW: {p.newClue ? 'a clue was unlocked' : 'a password to crack'} ({puzzleDay(p.date)}). Tap to open.
        </Link>
      ))}
    </div>
  )
}
