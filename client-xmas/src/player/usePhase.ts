import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { phaseLive } from './api'

/** Whether this player has the games and clues. Undefined until known; a failure is "no". */
export function useLive(viewAs?: number): boolean | undefined {
  const { pathname } = useLocation()
  const [live, setLive] = useState<boolean>()
  useEffect(() => {
    phaseLive(viewAs).then(setLive, () => setLive(false))
  }, [pathname, viewAs])
  return live
}
