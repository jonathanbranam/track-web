import { useEffect, useState } from 'react'

const POLL_MS = 5000

type Page = Pick<Document, 'hidden' | 'addEventListener' | 'removeEventListener'>

/**
 * Run now and every few seconds while the page is showing. Returns how to stop.
 * `shown` is true for the run at the start and on each return to the page.
 */
export function pollWhileVisible(run: (shown: boolean) => void, ms: number = POLL_MS, page: Page = document): () => void {
  let timer: ReturnType<typeof setInterval> | undefined
  const restart = () => {
    clearInterval(timer)
    timer = undefined
    if (page.hidden) return
    run(true)
    timer = setInterval(() => run(false), ms)
  }
  page.addEventListener('visibilitychange', restart)
  restart()
  return () => {
    clearInterval(timer)
    page.removeEventListener('visibilitychange', restart)
  }
}

/** What `load` answers, kept fresh. A failed refresh leaves the last answer. */
export function usePolled<T>(load: () => Promise<T>, key?: unknown, ms?: number): { data?: T; error: string } {
  const [data, setData] = useState<T>()
  const [error, setError] = useState('')
  useEffect(() => {
    let live = true
    // An answer older than one already taken is dropped, so a slow one can't put
    // an old count back. One merely slower than the next poll still counts.
    let latest = 0
    let answered = 0
    const stop = pollWhileVisible(() => {
      const request = ++latest
      load().then(
        (next) => {
          if (!live || request < answered) return
          answered = request
          setData(() => next)
          setError('')
        },
        (e: Error) => live && request === latest && setError(e.message)
      )
    }, ms)
    return () => {
      live = false
      stop()
    }
  }, [key])
  return { data, error }
}
