import { useState } from 'react'
import { publishDevToday } from '../devToday'
import { adminApi } from './api'

interface Props {
  /** The date and time of day in force, as they were set. */
  saved: string | null
  savedTime: string | null
  onSaved: (date: string | null, time: string | null) => void
}

/** Development only: the fake today for the whole site. */
export default function DevToday({ saved, savedTime, onSaved }: Props) {
  const [date, setDate] = useState(saved ?? '')
  const [time, setTime] = useState(savedTime ?? '')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  const save = async (next: string | null, nextTime: string | null) => {
    setBusy(true)
    setMessage('')
    try {
      const r = await adminApi.setDevToday(next, nextTime)
      setDate(r.date ?? '')
      setTime(r.time ?? '')
      publishDevToday(r.date, r.time)
      onSaved(r.date, r.time)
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
        save(date, time || null)
      }}
    >
      <h1 className="font-semibold">Fake today (development only)</h1>
      <label>
        Pretend it is
        <input
          className="w-full rounded-lg bg-gray-800 border border-gray-600 px-3 py-2 min-w-0 max-w-full box-border appearance-none"
          type="date"
          required
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
      </label>
      <label>
        At the time (optional, Eastern)
        <input
          className="w-full rounded-lg bg-gray-800 border border-gray-600 px-3 py-2 min-w-0 max-w-full box-border appearance-none"
          type="time"
          value={time}
          onChange={(e) => setTime(e.target.value)}
        />
      </label>
      <p className="text-sm text-gray-400">
        A day runs from 6 AM to 5:59 the next morning. To see the minute before 12/20 opens, set 12/19 and 5:59 AM. The
        clock runs on from the time set; with no time, the time of day stays real.
      </p>
      <p className="text-sm text-gray-400">
        {saved
          ? `The site is on ${saved}${savedTime ? `, set to ${savedTime}` : ''}.`
          : 'The site is on the real date.'}
      </p>
      <div className="grid grid-cols-2 gap-2">
        <button className="py-2 rounded-lg bg-green-700 font-semibold disabled:opacity-50" disabled={busy || !date}>
          Set date
        </button>
        <button
          type="button"
          className="py-2 rounded-lg bg-gray-700 disabled:opacity-50"
          disabled={busy || !saved}
          onClick={() => save(null, null)}
        >
          Use real date
        </button>
      </div>
      {message && <p role="status" className="text-amber-300">{message}</p>}
    </form>
  )
}
