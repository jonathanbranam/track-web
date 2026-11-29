import { useEffect, useState } from 'react'
import { adminApi, type Family } from './api'
import { familyProblem } from './logic'

/** The family from the server; problem is what to show when it offers nobody. */
export function useFamily(): { family?: Family; problem: string | null } {
  const [family, setFamily] = useState<Family>()
  const [error, setError] = useState('')

  useEffect(() => {
    adminApi.players().then(setFamily, (e: Error) => setError(`Could not load the family: ${e.message}`))
  }, [])

  return { family, problem: error || (family ? familyProblem(family) : null) }
}
