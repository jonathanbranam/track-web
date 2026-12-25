import { useEffect, useRef, useState } from 'react'
import type { Together } from './api'

/** What a screen says with this long to go: "get ready", 5 to 1, then open. */
export function countAt(msLeft: number): 'ready' | 'open' | number {
  if (msLeft <= 0) return 'open'
  return msLeft > 5000 ? 'ready' : Math.ceil(msLeft / 1000)
}

/**
 * The countdown by this screen's own timer, set by the time left that the
 * server sends, so a wrong clock counts right. Undefined before the countdown.
 */
export function useCount(event: Together): ReturnType<typeof countAt> | undefined {
  // When it opens, by performance.now(). An answer that was slow to arrive says
  // too late a time, so the earliest one said is the nearest.
  const openAt = useRef<{ id: number; at: number }>(undefined)
  const [, tick] = useState(0)
  const { id, stage, msLeft } = event
  if (openAt.current?.id !== id) openAt.current = undefined
  // Once for each answer: the time left is only right as it arrives.
  const seen = useRef<Together>(undefined)
  if (msLeft !== null && seen.current !== event) {
    seen.current = event
    const at = performance.now() + msLeft
    openAt.current = { id, at: Math.min(at, openAt.current?.at ?? at) }
  }
  useEffect(() => {
    if (stage !== 'countdown') return
    const timer = setInterval(() => tick((n) => n + 1), 100)
    return () => clearInterval(timer)
  }, [id, stage])
  if (stage === 'open') return 'open'
  return stage === 'countdown' && openAt.current ? countAt(openAt.current.at - performance.now()) : undefined
}
