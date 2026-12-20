import { useEffect, useState } from 'react'
import RestoreBar from './RestoreBar'
import './restore.css'

// The ending, about 20 seconds with no input: the bar fills, Rudy's last words
// break up, the screen goes dark, and ELF comes back.
const SCENES = ['fill', 'rudy', 'dark', 'back'] as const
/** How long each scene before the last one runs. */
const LENGTHS = [5_000, 8_000, 3_000]

export default function Ending({ elfName, systemName, play }: { elfName: string; systemName: string; play: boolean }) {
  const [scene, setScene] = useState(play ? 0 : SCENES.length - 1)
  useEffect(() => {
    if (scene >= LENGTHS.length) return
    const timer = setTimeout(() => setScene(scene + 1), LENGTHS[scene])
    return () => clearTimeout(timer)
  }, [scene])
  const name = SCENES[scene]
  return (
    <main className={`tv ending ending-${name}`}>
      {name === 'fill' && <RestoreBar percent={100} band={3} />}
      {name === 'rudy' && (
        <div className="ending-rudy">
          <p>RUDY: No... no, no, NO!</p>
          <p>RUDY: You can't do this to m-</p>
          <p>RUDY: I was only... k#d...d%ng...</p>
          <p>R_DY: m#rry... chr%$t##@...</p>
        </div>
      )}
      {name === 'back' && (
        <div className="ending-back">
          <h1 className="tv-title">{systemName}</h1>
          <p className="ending-status">SYSTEM RESTORED</p>
          <p className="ending-say">{elfName}: I'm back! You did it!</p>
          <p className="ending-say">Every gift is safe. Merry Christmas!</p>
          <RestoreBar percent={100} band={3} />
        </div>
      )}
    </main>
  )
}
