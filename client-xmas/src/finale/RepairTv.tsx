// A puzzle's repair animation, the whole screen: an SVG that plays once by itself
// and holds its last frame. Each solve has an address of its own, so it starts
// from its first frame.
import { useEffect, useState } from 'react'
import type { TvRepair } from './api'
import { REPAIR_MS } from './show'
import './finale.css'

/** After this many failed loads it is given up, so the story screen still comes. */
const TRIES = 5

export default function RepairTv({ repair, preview, done }: { repair: TvRepair; preview: boolean; done: () => void }) {
  const { gameId, symbol, v, at, width } = repair
  const url = `/api/xmas/${preview ? `admin/finale/games/${gameId}/puzzles/${symbol}/repair` : `terminal/repair/${gameId}/${symbol}`}?v=${v}&at=${encodeURIComponent(at)}`
  const [tries, setTries] = useState(0)
  const [failed, setFailed] = useState(false)
  const [loaded, setLoaded] = useState(false)
  useEffect(() => {
    if (!failed) return
    const timer = setTimeout(() => {
      if (tries + 1 >= TRIES) return done()
      setFailed(false)
      setTries((n) => n + 1)
    }, 2_000)
    return () => clearTimeout(timer)
  }, [failed])
  // Its time runs from when it is there to be seen.
  useEffect(() => {
    if (!loaded) return
    const timer = setTimeout(done, REPAIR_MS)
    return () => clearTimeout(timer)
  }, [loaded])
  return (
    <main className="tv-picture">
      <img key={tries} src={url} alt="Repair animation" style={{ width: `${width}%` }} onLoad={() => setLoaded(true)} onError={() => setFailed(true)} />
    </main>
  )
}
