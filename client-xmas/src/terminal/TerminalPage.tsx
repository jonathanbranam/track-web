import { useEffect } from 'react'
import { usePolled } from '../player/poll'
import { useTheme } from '../theme'
import { getBoard } from './api'
import Board from './Board'
import './terminal.css'

const POLL_MS = 10_000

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
  const { data, error } = usePolled(() => getBoard(preview), preview, POLL_MS)
  const fallback = useTheme()
  const theme = data?.theme ?? fallback
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    return () => {
      delete document.documentElement.dataset.theme
    }
  }, [theme])
  useWakeLock()

  if (data) return <Board board={data} offline={!!error} />
  return (
    <main className="tv tv-blank">
      <h1 className="tv-title">GIFTNET</h1>
      <p role="status">{data === null ? 'This screen is not connected.' : error ? 'Waiting for signal...' : 'Connecting...'}</p>
    </main>
  )
}
