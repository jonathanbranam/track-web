import { createContext, useContext, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { getPhase } from '../player/api'
import { usePolled } from '../player/poll'
import { fillLine, getSystem, type SystemPage } from '../player/system'
import { lineAt, takenOver } from './logic'
import './takeover.css'

/** The stage 3 system page while Rudy has the site; null otherwise. */
export const TakeoverContext = createContext<SystemPage | null>(null)

/** Asked on each page and every few seconds, so restoring puts the site back at once. */
export function useTakeoverState(enabled: boolean, viewAs?: number): SystemPage | null {
  const { pathname } = useLocation()
  const { data } = usePolled(
    async () => {
      if (!enabled) return null
      const [phase, page] = await Promise.all([getPhase(viewAs), getSystem()])
      return takenOver(phase.live, page.stage) ? page : null
    },
    `${enabled}:${viewAs}:${pathname}`,
    10_000
  )
  return enabled ? (data ?? null) : null
}

/** For the header. */
export function TakeoverMark() {
  return (
    <span className="ml-auto mr-12 flex items-center gap-2 text-sm font-bold text-red-400">
      <span className="tk-eye" aria-hidden="true" />
      Under Rudy's control
    </span>
  )
}

/** One of the admin's stage 3 lines; nothing when none are set. */
export function RudyLine() {
  const page = useContext(TakeoverContext)
  const [pick] = useState(() => Math.random())
  const line = page && lineAt(page.lines, pick)
  if (!page || !line) return null
  return (
    <p className="rounded-lg border border-red-400 bg-gray-800 px-3 py-2 font-mono text-sm break-words">
      <strong>Rudy:</strong> {fillLine(line, page)}
    </p>
  )
}
