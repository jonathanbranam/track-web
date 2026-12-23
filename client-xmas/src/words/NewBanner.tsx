import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { getGame } from '../game/api'
import { answerBanners, clueNotice, type Waiting } from '../game/logic'
import { myPresents, type PresentRef } from '../player/api'
import { gamesNotice, type DailyGame } from '../unfinished'
import { dailyGames } from '../dailyGames'

const box = 'block rounded-xl border-2 border-yellow-300 bg-red-700 px-4 py-3 text-center font-bold text-white'

/** A window event: a clue was marked seen on the page shown. */
export const CLUE_SEEN = 'xmas-clue-seen'

/**
 * Loud notice of presents unlocked early and, with `games` on, one box for
 * today's games not opened yet, one for new clues and those for what waits for
 * an answer (answerBanners).
 */
export default function NewBanner({ viewAs, games }: { viewAs?: number; games: boolean }) {
  const { pathname } = useLocation()
  const [clues, setClues] = useState<string | null>(null)
  const [waiting, setWaiting] = useState<Waiting>({ clues: [], orders: [] })
  const [daily, setDaily] = useState<DailyGame[]>([])
  const [unlocked, setUnlocked] = useState<PresentRef[]>([])

  const [seen, setSeen] = useState(0)
  useEffect(() => {
    const again = () => setSeen((n) => n + 1)
    // Coming back to the site asks again too: something may have opened meanwhile.
    const back = () => !document.hidden && again()
    window.addEventListener(CLUE_SEEN, again)
    document.addEventListener('visibilitychange', back)
    return () => {
      window.removeEventListener(CLUE_SEEN, again)
      document.removeEventListener('visibilitychange', back)
    }
  }, [])

  useEffect(() => {
    // In present opening everything is unlocked, so there is nothing to announce.
    // A non-family login is refused: no banner.
    myPresents(viewAs).then((r) => setUnlocked(r.remaining === null ? r.mine : []), () => setUnlocked([]))
  }, [pathname, viewAs, seen])

  useEffect(() => {
    if (!games) {
      setClues(null)
      setWaiting({ clues: [], orders: [] })
      setDaily([])
      return
    }
    // A non-family login is refused: no banner.
    // An answer that comes after a newer question is dropped.
    let live = true
    getGame(viewAs).then(
      (r) => {
        if (!live) return
        setClues(clueNotice(r))
        setWaiting(r)
      },
      () => {
        if (!live) return
        setClues(null)
        setWaiting({ clues: [], orders: [] })
      }
    )
    dailyGames(viewAs).then((r) => live && setDaily([...r.words, ...r.grids, ...r.flakes]))
    return () => {
      live = false
    }
  }, [pathname, viewAs, games, seen])

  // Not over a game: it would push the keyboard off a phone screen.
  const playingOne = pathname.startsWith('/snowflake/') || pathname.startsWith('/words/') || pathname.startsWith('/connections/')
  // The home page's game buttons say it themselves.
  const newGames = pathname === '/' ? null : gamesNotice(daily)
  // The clue list shows new clues itself. Not on a clue's own page: an earlier
  // notice there would read as that clue's doing.
  const newClues = pathname === '/hunt' || pathname.startsWith('/c/') ? null : clues
  // Not where the present itself is shown.
  const presents = pathname.startsWith('/present/') || pathname.startsWith('/solved/') ? 0 : unlocked.length
  const toAnswer = answerBanners(waiting, pathname)
  if ((!newGames && !newClues && !presents && !toAnswer.length) || playingOne) return null
  return (
    <div role="status" className="m-3 flex flex-col gap-2">
      {presents > 0 && (
        <Link to={presents === 1 ? `/present/${unlocked[0].boxId}` : '/'} className={box}>
          {presents === 1 ? 'You have an unlocked present' : `You have ${presents} unlocked presents`}. Tap to see.
        </Link>
      )}
      {toAnswer.map((o) => (
        <Link key={o.to} to={o.to} className={box}>
          <span className="block text-lg">{o.title}</span>
          <span className="block text-sm font-normal">{o.detail}</span>
        </Link>
      ))}
      {newClues && (
        <Link to="/hunt" className={box}>
          {newClues}
        </Link>
      )}
      {newGames && (
        <Link to="/" className={box}>
          {newGames}
        </Link>
      )}
    </div>
  )
}
