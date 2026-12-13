import { useEffect, useState } from 'react'
import { findPresent, type PresentKey } from './api'

/**
 * Whether this viewer may see the present behind a tag or a My gifts entry.
 * Undefined until asked; `key` null asks nothing. A failed request says no.
 */
export function useUnlockedPresent(key: PresentKey | null, viewAs?: number): boolean | undefined {
  const [unlocked, setUnlocked] = useState<boolean>()
  useEffect(() => {
    if (key) findPresent(key, viewAs).then((p) => setUnlocked(typeof p === 'object'), () => setUnlocked(false))
  }, [key === null])
  return unlocked
}
