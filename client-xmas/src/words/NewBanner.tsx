import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { getGame } from '../game/api'
import { wordList, type PuzzleSummary } from './api'
import { puzzleDay } from './logic'

/** Loud notice of puzzles and unlocks the player has not opened yet. */
export default function NewBanner({ viewAs }: { viewAs?: number }) {
  const { pathname } = useLocation()
  const [puzzles, setPuzzles] = useState<PuzzleSummary[]>([])

  const [unlocks, setUnlocks] = useState(0)

  useEffect(() => {
    getGame(viewAs).then((r) => setUnlocks(r.clues.filter((c) => c.isNew).length), () => setUnlocks(0))
    // A non-family login is refused: no banner.
    wordList(viewAs).then((r) => setPuzzles(r.puzzles), () => setPuzzles([]))
  }, [pathname, viewAs])

  const fresh = puzzles.filter((p) => p.newPuzzle || p.newClue)
  // Not over a game: it would push the keyboard off a phone screen.
  const hunt = unlocks > 0 && pathname !== '/hunt'
  if ((fresh.length === 0 && !hunt) || pathname.startsWith('/words/')) return null
  return (
    <div role="status" className="m-3 flex flex-col gap-2">
      {hunt && (
        <Link to="/hunt" className="block rounded-xl border-2 border-yellow-300 bg-red-700 px-4 py-3 text-center font-bold text-white">
          NEW: something was unlocked in the hunt. Tap to open.
        </Link>
      )}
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
