import { useState } from 'react'
import DragOrder from '../order/DragOrder'
import { adminApi } from './api'

/** Who opens after whom, saved as it is changed. */
export default function TurnOrder({ order }: { order: string[] }) {
  // Once changed here it is what this page shows, so an older answer can't put it back.
  const [changed, setChanged] = useState<string[]>()
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState<{ error?: string }>()
  const names = changed ?? order

  const save = async (next: string[]) => {
    setChanged(next)
    setBusy(true)
    setNote(undefined)
    try {
      setChanged((await adminApi.saveTurnOrder(next)).order)
      setNote({})
    } catch (e) {
      setChanged(changed)
      setNote({ error: `Not saved: ${(e as Error).message}` })
    }
    setBusy(false)
  }

  return (
    <section aria-label="Turn order" className="flex flex-col gap-2">
      <h2 className="text-lg font-bold">Turn order</h2>
      <p className="text-sm text-gray-400">Drag them, or use the arrows. A change made in the middle of a round counts from the next one.</p>
      <DragOrder items={names.map((name) => ({ id: name, name }))} onChange={(items) => save(items.map((i) => i.name))} disabled={busy} />
      {note && (note.error ? <p role="alert" className="text-red-400">{note.error}</p> : <p role="status" className="text-sm text-green-400">Saved</p>)}
    </section>
  )
}
