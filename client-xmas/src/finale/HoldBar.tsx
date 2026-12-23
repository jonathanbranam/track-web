// Over the TV's page while a player's hold on it runs: full when it began,
// empty at its end. One transform animation, started from the server's time, so
// it lies over the page and moves nothing.
import { useState } from 'react'
import type { TvHoldBar } from './api'
import './finale.css'

export default function HoldBar({ ms, of }: TvHoldBar) {
  // Fixed as first shown: a later poll must not restart it.
  const [spent] = useState(of - ms)
  return (
    <div className="tv-hold" role="progressbar" aria-label="Held by a player">
      <div style={{ animationDuration: `${of}ms`, animationDelay: `-${spent}ms` }} />
    </div>
  )
}
