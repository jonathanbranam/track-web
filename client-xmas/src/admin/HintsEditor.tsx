import { useEffect, useState } from 'react'

/**
 * The Hints box of a puzzle's editor: one hint per line, in order, saved by its own button.
 * Only Easier mode players see them. Needs the puzzle to exist already.
 */
export default function HintsEditor({ game, id }: { game: 'words' | 'connections' | 'snowflakes'; id: string | number | null }) {
  const [text, setText] = useState('')
  const [exists, setExists] = useState(false)
  const [message, setMessage] = useState('')
  const url = `/api/xmas/admin/hints/${game}/${encodeURIComponent(String(id))}`

  useEffect(() => {
    setMessage('')
    setExists(false)
    setText('')
    if (id === null || id === '') return
    let current = true
    fetch(url, { credentials: 'include' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!current || !data) return
        setExists(true)
        setText((data.hints as string[]).join('\n'))
      })
      .catch(() => undefined)
    return () => {
      current = false
    }
  }, [url, id])

  const save = async () => {
    const hints = text.split('\n').map((l) => l.trim()).filter(Boolean)
    const res = await fetch(url, {
      method: 'PUT',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ hints }),
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) return setMessage(data.error ?? `Request failed (${res.status})`)
    setText((data.hints as string[]).join('\n'))
    setMessage(`Saved ${data.hints.length} hints`)
  }

  return (
    <div className="flex flex-col gap-1">
      <label>
        Hints for Easier mode, one per line, in order
        <textarea
          className="w-full rounded-lg bg-gray-800 border border-gray-600 px-3 py-2"
          rows={4}
          disabled={!exists}
          placeholder={exists ? '' : 'Save the puzzle first, then add hints.'}
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
      </label>
      <button type="button" className="py-2 rounded-lg bg-violet-600 disabled:opacity-50" disabled={!exists} onClick={save}>
        Save hints
      </button>
      {message && <p role="status" className="text-amber-300 text-sm">{message}</p>}
    </div>
  )
}
