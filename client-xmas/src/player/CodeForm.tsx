import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { IN_APP } from '../admin/logic'
import { findCode } from './api'

const UNKNOWN = 'Nothing has that code. Check it and try again.'

/**
 * A typed code in place of holding a phone to it: it goes to the same page.
 * With `clueOnly`, only a clue's code is taken. Player wording never says "tag" or "scan".
 */
export default function CodeForm({ label, clueOnly }: { label: React.ReactNode; clueOnly?: boolean }) {
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const navigate = useNavigate()

  const go = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!code.trim() || busy) return
    setBusy(true)
    setMessage('')
    try {
      const found = await findCode(code)
      if (found && (!clueOnly || found.kind === 'clue')) {
        // `inApp`: the admin's pages take any other arrival as a tag just written.
        navigate(`/${found.kind === 'clue' ? 'c' : 'g'}/${found.publicId}`, { state: IN_APP })
        return
      }
      setMessage(UNKNOWN)
    } catch {
      setMessage("That didn't get through. Try again.")
    }
    setBusy(false)
  }

  return (
    <form className="flex flex-col gap-2 rounded-xl border border-gray-600 p-3 text-left" onSubmit={go}>
      <label htmlFor="code" className="font-semibold">{label}</label>
      <div className="flex gap-2">
        <input
          id="code"
          className="min-w-0 flex-1 rounded-lg bg-gray-800 border border-gray-600 px-3 py-2 font-mono"
          autoComplete="off"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          value={code}
          onChange={(e) => {
            setCode(e.target.value)
            setMessage('')
          }}
        />
        <button className="shrink-0 rounded-lg bg-green-700 px-4 py-2 font-semibold disabled:opacity-50" disabled={busy || !code.trim()}>
          Go
        </button>
      </div>
      {message && <p role="alert" className="text-amber-300">{message}</p>}
    </form>
  )
}
