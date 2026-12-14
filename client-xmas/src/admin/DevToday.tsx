import { useState } from 'react'
import { publishDevToday } from '../devToday'
import { adminApi } from './api'

/** Development only: the fake today for the whole site. `saved` is the one in force. */
export default function DevToday({ saved, onSaved }: { saved: string | null; onSaved: (date: string | null) => void }) {
  const [date, setDate] = useState(saved ?? '')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  const save = async (next: string | null) => {
    setBusy(true)
    setMessage('')
    try {
      const r = await adminApi.setDevToday(next)
      setDate(r.date ?? '')
      publishDevToday(r.date)
      onSaved(r.date)
    } catch (err) {
      setMessage(`Not saved: ${(err as Error).message}`)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form
      className="flex flex-col gap-2 rounded-lg border-2 border-fuchsia-700 p-3"
      onSubmit={(e) => {
        e.preventDefault()
        save(date)
      }}
    >
      <h1 className="font-semibold">Fake today (development only)</h1>
      <label>
        Pretend it is
        <input
          className="w-full rounded-lg bg-gray-800 border border-gray-600 px-3 py-2"
          type="date"
          required
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
      </label>
      <p className="text-sm text-gray-400">
        {saved ? `The site is on ${saved}.` : 'The site is on the real date.'} The time of day stays real.
      </p>
      <div className="grid grid-cols-2 gap-2">
        <button className="py-2 rounded-lg bg-green-700 font-semibold disabled:opacity-50" disabled={busy || !date}>
          Set date
        </button>
        <button
          type="button"
          className="py-2 rounded-lg bg-gray-700 disabled:opacity-50"
          disabled={busy || !saved}
          onClick={() => save(null)}
        >
          Use real date
        </button>
      </div>
      {message && <p role="status" className="text-amber-300">{message}</p>}
    </form>
  )
}
