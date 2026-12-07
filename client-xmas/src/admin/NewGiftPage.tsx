import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import GiftForm from './GiftForm'
import ImportGifts from './ImportGifts'

// Every way to add a gift, on one page: one gift form with an optional tag, or a JSON import.
export default function NewGiftPage() {
  const navigate = useNavigate()
  const [imported, setImported] = useState(0)
  // Back to the list as it was left (its filters are in the URL, kept in history).
  const back = () => navigate(-1)

  return (
    <div className="p-4 flex flex-col gap-4 max-w-md mx-auto">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">New gift</h1>
        <button className="px-3 py-2 rounded-lg bg-gray-700" onClick={back}>Back to gifts</button>
      </div>

      <section className="flex flex-col gap-2" aria-labelledby="new-gift">
        <h2 id="new-gift" className="font-semibold">1. Gift</h2>
        <p className="text-gray-400 text-sm">Leave Tag blank to link one later with Scan on the gift page.</p>
        <GiftForm withTag onSaved={(gift) => navigate(`/gifts/${gift.id}`, { replace: true })} onCancel={back} />
      </section>

      <section className="flex flex-col gap-2" aria-labelledby="new-import">
        <h2 id="new-import" className="font-semibold">2. Import JSON</h2>
        <ImportGifts onImported={(made) => setImported((n) => n + made.length)} />
        {imported > 0 && (
          <button className="py-2 rounded-xl bg-green-700 font-semibold" onClick={back}>
            Back to gifts ({imported} added)
          </button>
        )}
      </section>
    </div>
  )
}
