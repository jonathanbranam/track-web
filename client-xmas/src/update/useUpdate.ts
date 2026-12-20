import { useEffect, useRef, useState } from 'react'
import { pollWhileVisible } from '../player/poll'
import { createChecker, type Answer, type Context } from './checker'

const CHECK_MS = 60_000

async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(8000) })
  if (!res.ok) throw new Error(`Request failed (${res.status})`)
  return (await res.json()) as T
}

async function ask(): Promise<Answer> {
  const [release, { date }] = await Promise.all([
    getJson<Answer['release']>('/api/version'),
    getJson<{ date: string }>('/api/xmas/day'),
  ])
  if (!date) throw new Error('No day')
  return { release, day: date }
}

// When this bundle was built from. A dev server without git says 'dev'.
const own = { sha: __COMMIT_SHA__, commitTime: __COMMIT_TIME__ || null }

/** Something typed, or a box being typed in. */
function typing() {
  if (document.activeElement?.matches('input, textarea, select')) return true
  const fields = document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(
    'textarea, input:not([type=checkbox], [type=radio], [type=button], [type=submit], [type=hidden], [type=range])'
  )
  return [...fields].some((f) => f.value !== '')
}

interface Options extends Context {
  /** False until it is known who is looking. */
  enabled: boolean
  /** The page being looked at: moving to another is a moment to reload. */
  route?: string
}

/**
 * Keeps an open page current: reloads it when that is safe, else says a bar is
 * wanted. Typing and a finger or button held down (a drag) count as busy.
 */
export function useUpdate({ enabled, route, ...context }: Options): boolean {
  const [bar, setBar] = useState(false)
  const held = useRef(false)
  const latest = useRef(context)
  latest.current = context
  const [check] = useState(() =>
    createChecker({
      own,
      ask,
      context: () => ({ ...latest.current, busy: () => latest.current.busy() || held.current || typing() }),
      showBar: setBar,
      reload: () => window.location.reload(),
    })
  )

  useEffect(() => {
    const down = () => (held.current = true)
    const up = () => (held.current = false)
    window.addEventListener('pointerdown', down, true)
    window.addEventListener('pointerup', up, true)
    window.addEventListener('pointercancel', up, true)
    return () => {
      window.removeEventListener('pointerdown', down, true)
      window.removeEventListener('pointerup', up, true)
      window.removeEventListener('pointercancel', up, true)
    }
  }, [])

  useEffect(() => {
    if (!enabled) return
    return pollWhileVisible((shown) => void check(shown), CHECK_MS)
  }, [enabled])

  const routeBefore = useRef(route)
  useEffect(() => {
    if (routeBefore.current === route) return
    routeBefore.current = route
    if (enabled) void check(true)
  }, [route])

  return bar
}
