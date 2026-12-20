import { useEffect, useState } from 'react'

interface Hints {
  easier: boolean
  hints?: string[]
  more?: boolean
}

/**
 * Easier mode hints: one button that opens the next hint, and every hint opened so far,
 * in order. Players without Easier mode get nothing, and neither does a puzzle with no hints.
 */
export default function HintBox({ game, id, viewAs }: { game: 'words' | 'connections' | 'snowflakes'; id: string; viewAs?: number }) {
  const [state, setState] = useState<Hints | null>(null)
  const [message, setMessage] = useState('')
  const url = `/api/xmas/hints/${game}/${encodeURIComponent(id)}`
  const query = viewAs === undefined ? '' : `?viewAs=${viewAs}`

  useEffect(() => {
    let current = true
    fetch(`${url}${query}`, { credentials: 'include' })
      .then((res) => (res.ok ? res.json() : { easier: false }))
      .then((data: Hints) => current && setState(data))
      .catch(() => current && setState({ easier: false }))
    return () => {
      current = false
    }
  }, [url, query])

  const next = async () => {
    try {
      const res = await fetch(`${url}/next${query}`, { method: 'POST', credentials: 'include' })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? `Request failed (${res.status})`)
      setState(data)
      setMessage('')
    } catch (err) {
      setMessage((err as Error).message)
    }
  }

  if (!state?.easier) return null
  const hints = state.hints ?? []
  if (hints.length === 0 && !state.more) return null
  return (
    <div className="flex flex-col gap-2" aria-label="Hints">
      {state.more && (
        <button className="self-center underline text-sm" disabled={viewAs !== undefined} onClick={next}>
          {hints.length === 0 ? 'Hint' : 'Another hint'}
        </button>
      )}
      {message && <p className="text-center text-sm text-red-400">{message}</p>}
      {hints.length > 0 && (
        <div>
          <h2 className="text-sm text-gray-400">Hints</h2>
          <ol className="list-decimal pl-6 text-sm">
            {hints.map((h, i) => (
              <li key={i}>{h}</li>
            ))}
          </ol>
        </div>
      )}
    </div>
  )
}
