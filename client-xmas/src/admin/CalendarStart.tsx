import { useEffect, useState } from 'react'
import { adminApi } from './api'
import FormToggle from './FormToggle'

/** The first day of the players' advent calendar, saved on its own. */
export default function CalendarStart() {
  const [start, setStart] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [open, setOpen] = useState(false)

  useEffect(() => {
    adminApi.calendar().then((r) => setStart(r.start), (e: Error) => setMessage(e.message))
  }, [])

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setMessage('')
    try {
      setStart((await adminApi.saveCalendar(start)).start)
      setMessage('Saved')
      setOpen(false)
    } catch (err) {
      setMessage(`Not saved: ${(err as Error).message}`)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <h1 className="font-semibold">Advent calendar</h1>
      <p>First day: {start || '...'}</p>
      <FormToggle open={open} label="Change the first day" onOpen={() => setOpen(true)} onClose={() => setOpen(false)}>
    <form className="flex flex-col gap-2" onSubmit={save}>
      <label>
        First day
        <input
          className="w-full rounded-lg bg-gray-800 border border-gray-600 px-3 py-2 min-w-0 max-w-full box-border appearance-none"
          type="date"
          required
          min="2026-11-01"
          max="2026-12-25"
          value={start}
          onChange={(e) => {
            setStart(e.target.value)
            setMessage('')
          }}
        />
      </label>
      <p className="text-sm text-gray-400">On the player home page while the games are on. It ends on Christmas.</p>
      <button className="py-2 rounded-lg bg-green-700 font-semibold disabled:opacity-50" disabled={busy || !start}>
        Save first day
      </button>
    </form>
      </FormToggle>
      {message && <p role="status" className="text-amber-300">{message}</p>}
    </div>
  )
}
