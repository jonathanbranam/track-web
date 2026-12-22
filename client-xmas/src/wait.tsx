// The wait after a wrong answer: its countdown and line. The server decides it
// (src/utils/xmasWait.ts).
import { useEffect, useMemo, useState } from 'react'

/**
 * Seconds still to wait. `seconds` is what the server said was left when it sent
 * `from`, counted down from there, so the phone's clock doesn't matter.
 */
export function useWait(seconds: number | null | undefined, from: unknown): number {
  const until = useMemo(() => (seconds ? Date.now() + seconds * 1000 : 0), [from])
  const [, tick] = useState(0)
  useEffect(() => {
    if (until <= Date.now()) return
    const timer = setInterval(() => {
      tick((n) => n + 1)
      if (Date.now() >= until) clearInterval(timer)
    }, 250)
    return () => clearInterval(timer)
  }, [until])
  return Math.max(0, Math.ceil((until - Date.now()) / 1000))
}

export function WaitLine({ wait, className = '' }: { wait: number; className?: string }) {
  return (
    <p className={`text-red-400 ${className}`}>
      RUDY: Cool your circuits.{' '}
      <span role="timer">Try again in {Math.floor(wait / 60)}:{String(wait % 60).padStart(2, '0')}</span>
    </p>
  )
}
