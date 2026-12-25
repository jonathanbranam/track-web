import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { usePolled } from '../player/poll'
import TakeoverScene from '../takeover/TakeoverScene'
import { stageTurned } from '../takeover/logic'
import { useTheme } from '../theme'
import type { TvScreen } from '../finale/api'
import { getBoard, type Board as BoardData } from './api'
import Board from './Board'
import TogetherTv from '../together/TogetherTv'
import PairScreen from './PairScreen'
import { useUpdate } from '../update/useUpdate'
import UpdateBar from '../update/UpdateBar'
import './terminal.css'

// Fetched only once the finale is on.
const TvFinale = lazy(() => import('../finale/TvFinale'))

const POLL_MS = 10_000
// While the finale is on: fast for a game, gentler for the board.
const FINALE_MS = 1_000
const FINALE_BOARD_MS = 3_000
// In present opening: soon enough to begin opening together, then in step with it.
const OPENING_MS = 2_000
const TOGETHER_MS = 1_000

function pollMs(next: BoardData | TvScreen | null): number {
  if (next?.finale) return next.finale.screen === 'board' ? FINALE_BOARD_MS : FINALE_MS
  if (!next || !('phase' in next) || next.phase !== 'opening') return POLL_MS
  return next.together ? TOGETHER_MS : OPENING_MS
}

// Where the browser allows it (a secure page), the screen does not sleep. The
// lock is lost whenever the page is hidden, so it is taken again on return.
function useWakeLock() {
  useEffect(() => {
    let lock: WakeLockSentinel | undefined
    let live = true
    const take = () => {
      if (document.hidden) return
      navigator.wakeLock?.request('screen').then(
        (next) => {
          if (live) lock = next
          else void next.release()
        },
        () => {}
      )
    }
    take()
    document.addEventListener('visibilitychange', take)
    return () => {
      live = false
      document.removeEventListener('visibilitychange', take)
      lock?.release()
    }
  }, [])
}

/** The GIFTNET Terminal (`preview`: the admin looking at it in an ordinary tab). */
export default function TerminalPage({ preview = false }: { preview?: boolean }) {
  const [ms, setMs] = useState(POLL_MS)
  // Counts pairings, so the board is asked for as soon as there is a pass.
  const [paired, setPaired] = useState(0)
  const { data, error } = usePolled(
    async () => {
      const next = await getBoard(preview)
      setMs(pollMs(next))
      return next
    },
    `${preview}:${ms}:${paired}`,
    ms
  )
  const fallback = useTheme()
  // Stage 3 is in Rudy's colors, unless the games are off (a finale screen has no phase).
  const taken = data?.stage === 3 && (!('phase' in data) || data.phase === 'live')
  const theme = taken ? 'takeover' : (data?.theme ?? fallback)
  const board = data && (!data.finale || data.finale.screen === 'board') ? (data as BoardData) : undefined
  // The scene plays over the board when the stage turns under it.
  const [scene, setScene] = useState(false)
  const stageBefore = useRef<number>(undefined)
  useEffect(() => {
    if (!data) return
    if (board?.phase === 'live' && stageTurned(stageBefore.current, data.stage)) setScene(true)
    if (data.stage !== 3) setScene(false)
    stageBefore.current = data.stage
  }, [data])
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    return () => {
      delete document.documentElement.dataset.theme
    }
  }, [theme])
  useWakeLock()
  // Reloads by itself, but never under a finale game or the takeover scene.
  const update = useUpdate({
    enabled: true,
    admin: preview,
    terminal: !preview,
    busy: () => scene || (preview ? false : data === undefined || data?.finale?.screen === 'game' || !!board?.together),
  })
  // Seen only if reloading didn't bring the new version.
  const bar = update && <UpdateBar className="fixed inset-x-0 bottom-0 z-50" />

  return (
    <>
      {screen()}
      {bar}
    </>
  )

  function screen() {
    if (board?.together) return <TogetherTv event={board.together} offline={!!error} />
    if (board) {
      return (
        <>
          <Board board={board} offline={!!error} />
          {data?.finale && <p className="tv-finale-on" role="status">THE FINALE IS ON</p>}
          {scene && board.games && (
            <TakeoverScene tv systemName={board.systemName} goodAiName={board.games.goodAiName} onDone={() => setScene(false)} />
          )}
        </>
      )
    }
    if (data) {
      return (
        <Suspense fallback={<main className="tv" />}>
          <TvFinale screen={data as TvScreen} offline={!!error} preview={preview} />
        </Suspense>
      )
    }
    if (data === null && !preview) return <PairScreen key={paired} onPaired={() => setPaired((n) => n + 1)} />
    return (
      <main className="tv tv-blank">
        <h1 className="tv-title">GIFTNET</h1>
        <p role="status">{data === null ? 'This screen is not connected.' : error ? 'Waiting for signal...' : 'Connecting...'}</p>
      </main>
    )
  }
}
