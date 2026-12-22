import { useEffect, useState } from 'react'
import type { TvRestore } from './api'
import RestoreBar from './RestoreBar'
import { useFit } from './RoundViews'
import Systems from './Systems'
import { signed } from './signed'
import './finale.css'
import './restore.css'

// The ending, about 20 seconds with no input: the bar fills, Rudy's last words
// break up, the screen goes dark, and ELF comes back.
const SCENES = ['fill', 'rudy', 'dark', 'back'] as const
/** How long each scene before the last one runs. */
const LENGTHS = [5_000, 8_000, 3_000]

export default function Ending({ restore, systemName, play }: { restore: TvRestore; systemName: string; play: boolean }) {
  const { elfName, systems, closing } = restore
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
        <Back systemName={systemName} elfName={elfName} systems={systems} closing={closing} />
      )}
    </main>
  )
}

// How it stays. With a closing message or a systems list there is more to fit, so
// it shrinks to the screen.
function Back({ systemName, elfName, systems, closing }: { systemName: string; elfName: string } & Pick<TvRestore, 'systems' | 'closing'>) {
  const fit = useFit()
  return (
    <div className={`ending-back${systems || closing ? ' ending-full' : ''}`} ref={fit}>
      <h1 className="tv-title">{systemName}</h1>
      <p className="ending-status">SYSTEM RESTORED</p>
      <p className="ending-say">{elfName}: I'm back! You did it!</p>
      <p className="ending-say">Every gift is safe. Merry Christmas!</p>
      {closing && <p className="ending-closing">{signed(closing)}</p>}
      {systems && <Systems rows={systems} tv />}
      <RestoreBar percent={100} band={3} />
    </div>
  )
}
