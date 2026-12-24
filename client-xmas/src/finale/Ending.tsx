import { useEffect, useRef, useState } from 'react'
import type { TvRestore } from './api'
import RepairScreen, { rowCards } from '../terminal/RepairScreen'
import RestoreBar from './RestoreBar'
import { useFit } from './RoundViews'
import Systems from './Systems'
import { signed } from './signed'
import { play as sound } from './sound'
import './finale.css'
import './restore.css'

// The ending, with no input: the whole machine fixed, the bar fills, Rudy's last
// words break up, the screen goes dark, and ELF comes back. The server waits as
// long before it hands out the presents (src/utils/xmasFinalePresents.ts).
const SCENES = ['machine', 'fill', 'rudy', 'dark', 'back'] as const
/** How long each scene before the last one runs. */
const LENGTHS = [8_000, 5_000, 8_000, 3_000]

export default function Ending({ restore, systemName, play, done }: { restore: TvRestore; systemName: string; play: boolean; done: () => void }) {
  const { elfName, systems, closing } = restore
  // Every system, fixed. A finale the machine can't show goes straight to the bar.
  const machine = rowCards(systems ?? [], true)
  const [scene, setScene] = useState(play ? (machine ? 0 : 1) : SCENES.length - 1)
  useEffect(() => {
    if (scene >= LENGTHS.length) {
      done()
      return
    }
    const timer = setTimeout(() => setScene(scene + 1), LENGTHS[scene])
    return () => clearTimeout(timer)
  }, [scene])
  const name = SCENES[scene]
  // The first scene sounds as the ending arrives (cue.ts); the dark one not at all.
  const heard = useRef(scene)
  useEffect(() => {
    if (heard.current === scene) return
    heard.current = scene
    if (name !== 'dark') sound(name === 'back' ? 'happy' : 'chime')
  }, [scene])
  if (name === 'machine' && machine) {
    return (
      <main className="tv-machine">
        <h1 className="sr-only">All systems OK</h1>
        <RepairScreen cards={machine} name={systemName} />
      </main>
    )
  }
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
