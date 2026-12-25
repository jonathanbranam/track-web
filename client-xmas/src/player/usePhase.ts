import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { getPhase, type Phase } from './api'

// A failed request gives a player nothing new: no games, no present opening.
const NEITHER: Phase = { live: false, playing: false, opening: false }

/** The game phase as this player has it. Undefined until known. */
export function usePhase(viewAs?: number): Phase | undefined {
  const { pathname } = useLocation()
  const [phase, setPhase] = useState<Phase>()
  useEffect(() => {
    getPhase(viewAs).then(setPhase, () => setPhase(NEITHER))
  }, [pathname, viewAs])
  return phase
}

/** Whether this player has the games and clues. */
export function useLive(viewAs?: number): boolean | undefined {
  return usePhase(viewAs)?.live
}
