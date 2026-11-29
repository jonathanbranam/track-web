import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { adminApi, type Gift } from './api'
import { FAMILY } from './logic'

// What the admin sees on scanning a tag: New present for a blank one, else the gift.
export default function AdminGiftPage({ publicId }: { publicId: string }) {
  // undefined while loading, null for a blank tag
  const [gift, setGift] = useState<Gift | null>()
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const show = (next: Gift | null) => {
    setGift(next)
    setNote(next?.note ?? '')
  }

  const run = async (action: () => Promise<void>) => {
    setBusy(true)
    setError('')
    try {
      await action()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Request failed')
    } finally {
      setBusy(false)
    }
  }

  const load = () => run(async () => show((await adminApi.tag(publicId)).gift))

  useEffect(() => {
    load()
  }, [])

  const create = () => run(async () => show((await adminApi.createGift(publicId)).gift))

  const save = (changes: { recipient?: string; note?: string }) =>
    run(async () => show((await adminApi.updateGift(gift!.id, changes)).gift))

  return (
    <div className="p-4 flex flex-col gap-4 max-w-md mx-auto">
      {error && (
        <div role="alert" className="rounded-lg bg-red-900 p-3 flex items-center justify-between gap-3">
          <span>{error}</span>
          <button className="underline" onClick={load}>Reload</button>
        </div>
      )}

      {gift === undefined && !error && <p className="text-gray-400">Loading...</p>}

      {gift === null && (
        <>
          <p className="text-gray-400 text-center">Blank tag</p>
          <button className="w-full py-8 rounded-xl bg-green-700 text-2xl font-bold disabled:opacity-50" disabled={busy} onClick={create}>
            New present
          </button>
        </>
      )}

      {gift && (
        <>
          <div className="text-center">
            <div className="text-gray-400 text-sm">Box ID: write it on the box</div>
            <div className="text-7xl font-mono font-bold tracking-widest">{gift.boxId}</div>
            <div className="mt-1 text-lg">{gift.recipient ? `For ${gift.recipient}` : 'No recipient yet'}</div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {FAMILY.map((name) => (
              <button
                key={name}
                aria-pressed={gift.recipient === name}
                className={`py-4 rounded-xl text-lg font-semibold disabled:opacity-50 ${gift.recipient === name ? 'bg-violet-600' : 'bg-gray-700'}`}
                disabled={busy}
                // The note goes along, so typing it first still takes one tap.
                onClick={() => save({ recipient: name, note: note.trim() })}
              >
                {name}
              </button>
            ))}
          </div>
          <form
            className="flex gap-2"
            onSubmit={(e) => {
              e.preventDefault()
              save({ note: note.trim() })
            }}
          >
            <input
              className="flex-1 min-w-0 rounded-lg bg-gray-800 border border-gray-600 px-3 py-2"
              placeholder="Note (optional), e.g. blue sweater"
              maxLength={200}
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
            <button className="px-4 rounded-lg bg-gray-700 disabled:opacity-50" disabled={busy || note.trim() === (gift.note ?? '')}>
              Save note
            </button>
          </form>
        </>
      )}

      <Link to="/" className="text-violet-400 underline text-center">All gifts</Link>
    </div>
  )
}
