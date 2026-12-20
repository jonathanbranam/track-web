import { useEffect, useState } from 'react'
import type { Restore } from './api'
import './restore.css'

/** SYSTEM RESTORE n%. It starts where it last stood, so a change is seen to move. */
let last = 0

export default function RestoreBar({ percent, band }: Restore) {
  const [shown, setShown] = useState(Math.min(last, percent))
  useEffect(() => {
    last = percent
    // A moment at the old width first, for the transition to start from.
    const timer = setTimeout(() => setShown(percent), 50)
    return () => clearTimeout(timer)
  }, [percent])
  return (
    <div className={`restore restore-band${band}`}>
      <p className="restore-label">SYSTEM RESTORE {percent}%</p>
      <div className="restore-track" role="progressbar" aria-label="System restore" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>
        <div className="restore-fill" style={{ width: `${shown}%` }} />
      </div>
    </div>
  )
}
