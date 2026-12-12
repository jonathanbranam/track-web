import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { adminApi, type Gift } from './api'
import { ALL_GIFTS, filterGifts } from './logic'
import { field } from './PaperField'

// How many gifts the search offers at once.
const SHOWN = 8

const label = (gift: Gift) => (
  <>
    <span className="block">
      {gift.note ?? '-'} <span className={gift.recipient ? 'text-gray-300' : 'text-amber-300'}>for {gift.recipient ?? 'no recipient'}</span>
    </span>
    <span className="block text-sm text-gray-400">
      Box <span className="font-mono">{gift.boxId}</span>
      {gift.retired && <span className="text-amber-300">, retired</span>}
    </span>
  </>
)

// The other gifts to be opened at the same time as this one. Linked gifts are one set.
export default function OpenTogether({ gift, onChange }: { gift: Gift; onChange: (gift: Gift) => void }) {
  const [gifts, setGifts] = useState<Gift[]>()
  const [adding, setAdding] = useState(false)
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    adminApi.gifts().then((r) => setGifts(r.gifts), (e: Error) => setError(e.message))
  }, [])

  const save = async (openWith: number[]) => {
    setBusy(true)
    setError('')
    try {
      onChange((await adminApi.setOpenWith(gift.id, openWith)).gift)
      setAdding(false)
      setText('')
    } catch (e) {
      setError(`Not saved: ${(e as Error).message}`)
    }
    setBusy(false)
  }

  const linked = gifts?.filter((g) => gift.openWith.includes(g.id)) ?? []
  const others = gifts?.filter((g) => g.id !== gift.id && !gift.openWith.includes(g.id)) ?? []
  // Retired gifts can be linked too, but come last.
  const matches = filterGifts(others, ALL_GIFTS, text).sort((a, b) => Number(a.retired) - Number(b.retired))

  return (
    <section aria-label="Open together with" className="flex flex-col gap-2">
      <h2 className="text-gray-400">Open together with</h2>
      {!gifts && !error && <p className="text-gray-400">Loading...</p>}
      {gifts && linked.length === 0 && <p>No other gifts.</p>}
      {linked.map((g) => (
        <div key={g.id} className="flex items-center gap-2 rounded-xl bg-gray-800 p-3">
          <Link to={`/gifts/${g.id}`} className="flex-1 min-w-0 underline">{label(g)}</Link>
          <button className="shrink-0 px-3 py-2 rounded-lg bg-gray-700 disabled:opacity-50" disabled={busy} aria-label={`Remove box ${g.boxId}`} onClick={() => save(gift.openWith.filter((id) => id !== g.id))}>
            Remove
          </button>
        </div>
      ))}
      {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
      {adding ? (
        <>
          <input
            className={field}
            aria-label="Search gifts to add"
            placeholder="Search box ID, gift, paper, recipient..."
            type="text"
            autoFocus
            autoCapitalize="none"
            autoCorrect="off"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          {matches.slice(0, SHOWN).map((g) => (
            <button key={g.id} className="rounded-xl bg-gray-800 p-3 text-left disabled:opacity-50" disabled={busy} onClick={() => save([...gift.openWith, g.id])}>
              {label(g)}
              {g.openWith.length > 0 && <span className="block text-sm text-sky-300">Linked with {g.openWith.length}: all are added</span>}
            </button>
          ))}
          {matches.length === 0 && <p className="text-gray-400">No gifts match.</p>}
          {matches.length > SHOWN && <p className="text-sm text-gray-400">{matches.length - SHOWN} more: search to narrow.</p>}
          <button
            className="py-2 rounded-xl bg-gray-700"
            onClick={() => {
              setAdding(false)
              setText('')
            }}
          >
            Cancel
          </button>
        </>
      ) : (
        <button className="w-full py-2 rounded-xl bg-gray-700 disabled:opacity-50" disabled={!gifts} onClick={() => setAdding(true)}>
          Add a gift
        </button>
      )}
    </section>
  )
}
