import { useEffect, useRef, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { scanTag, type TagScan } from './api'
import type { FirstData } from './FirstScan'
import { KIND_VIEWS } from './kinds'

const WORDS = {
  right: { title: 'Right!', colour: 'border-green-400 bg-green-900' },
  wrong: { title: 'Wrong!', colour: 'border-red-500 bg-red-900' },
  repeat: { title: 'Already counted', colour: 'border-green-400 bg-green-900' },
  found: { title: 'Already found', colour: 'border-amber-400 bg-amber-900' },
  locked: { title: 'Not open yet', colour: 'border-amber-400 bg-amber-900' },
}

/**
 * Wraps a tag's page while the finale is on: the running game is asked first,
 * and the page itself (`children`) shows only when the tag did not count.
 */
export default function GameScan({ publicId, children }: { publicId: string; children: React.ReactNode }) {
  const [scan, setScan] = useState<TagScan>()
  const [failed, setFailed] = useState(false)
  // Once per visit: a second send of a wrong tag would count again.
  const asked = useRef(false)

  const send = () => {
    setFailed(false)
    scanTag(publicId).then(
      (answer) => {
        // A reload must not count again: it lands on the game's page instead.
        if (answer.counted) window.history.replaceState(window.history.state, '', '/play')
        setScan(answer)
      },
      () => setFailed(true)
    )
  }
  useEffect(() => {
    if (asked.current) return
    asked.current = true
    send()
  }, [])

  if (failed) {
    return (
      <div className="p-4 flex flex-col gap-3 items-center">
        <p role="alert" className="text-red-400">That didn't get through.</p>
        <button className="px-4 py-2 rounded-lg bg-violet-600" onClick={send}>Try again</button>
      </div>
    )
  }
  if (!scan) return <p className="p-4 text-center text-gray-400">Loading...</p>
  if (!scan.counted) {
    // Instead of the tag's page, so nothing is opened or recorded.
    if (scan.say) {
      return (
        <main className="mx-auto flex max-w-md flex-col gap-4 p-4 text-center">
          <p role="alert" className="rounded-2xl border-2 border-amber-400 bg-amber-900 px-4 py-8 text-2xl font-bold text-white">{scan.say}</p>
          <Link to="/play" className="block rounded-xl bg-violet-600 py-3 font-semibold text-white">Back to the game</Link>
        </main>
      )
    }
    return <>{children}</>
  }

  const { game } = scan
  let { title, colour } = WORDS[scan.result]
  if (game.screen === 'game' && game.kind === 'first-scan') {
    const { winner } = game.data as FirstData
    if (scan.result === 'right') title = 'You got it!'
    if (scan.result === 'wrong') title = 'Not this one'
    if (scan.result === 'found') title = `Already found by ${winner}`
  }
  if (game.screen === 'game' && game.kind === 'puzzle' && scan.result === 'repeat') title = 'Already solved'
  // Scan together is against the clock: straight to the game's page, which keeps up.
  if (game.screen === 'game' && game.kind === 'scan-together') return <Navigate to="/play" replace />
  const Game = game.screen === 'game' ? KIND_VIEWS[game.kind]?.Phone : undefined
  return (
    <main className="mx-auto flex max-w-md flex-col gap-4 p-4 text-center">
      <p role="alert" className={`rounded-2xl border-2 py-8 text-3xl font-bold text-white ${colour}`}>{title}</p>
      {game.screen === 'game' && Game && <Game data={game.data} solved={game.solved} busy={false} send={() => {}} readOnly />}
      <Link to="/play" className="block rounded-xl bg-violet-600 py-3 font-semibold text-white">Back to the game</Link>
    </main>
  )
}
