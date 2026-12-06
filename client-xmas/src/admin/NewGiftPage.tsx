import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { adminApi, ApiError } from './api'
import { IN_APP, parseTagInput } from './logic'
import GiftForm from './GiftForm'
import ImportGifts from './ImportGifts'

// Every way to add a gift, on one page: a tag already in hand, no tag yet, or a JSON import.
export default function NewGiftPage() {
  const navigate = useNavigate()
  const [tagInput, setTagInput] = useState('')
  const [tagError, setTagError] = useState('')
  const [imported, setImported] = useState(0)
  // Back to the list as it was left (its filters are in the URL, kept in history).
  const back = () => navigate(-1)

  // A tag typed by hand (read off a phone): a known tag opens its page, where a blank one offers New present.
  const openTag = async (e: React.FormEvent) => {
    e.preventDefault()
    const publicId = parseTagInput(tagInput)
    if (!publicId) {
      setTagError('Type a tag ID or its https://xmas.branam.us/g/ link')
      return
    }
    setTagError('')
    try {
      await adminApi.tag(publicId)
    } catch (err) {
      setTagError(err instanceof ApiError && err.status === 404 ? 'No such tag' : (err as Error).message)
      return
    }
    navigate(`/g/${publicId}`, { state: IN_APP })
  }

  return (
    <div className="p-4 flex flex-col gap-4 max-w-md mx-auto">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">New gift</h1>
        <button className="px-3 py-2 rounded-lg bg-gray-700" onClick={back}>Back to gifts</button>
      </div>

      <section className="flex flex-col gap-2" aria-labelledby="new-has-tag">
        <h2 id="new-has-tag" className="font-semibold">1. Has a tag</h2>
        <p className="text-gray-400 text-sm">Type the tag ID or its link.</p>
        <form className="flex flex-col gap-2" onSubmit={openTag}>
          <div className="flex gap-2">
            <input
              className="flex-1 min-w-0 rounded-lg bg-gray-800 border border-gray-600 px-3 py-2 font-mono"
              placeholder="Tag ID or link"
              aria-label="Tag ID or link"
              autoCapitalize="none"
              autoCorrect="off"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
            />
            <button className="px-4 rounded-lg bg-violet-600">Open</button>
          </div>
          {tagError && <p role="alert" className="text-red-400">{tagError}</p>}
        </form>
      </section>

      <section className="flex flex-col gap-2" aria-labelledby="new-no-tag">
        <h2 id="new-no-tag" className="font-semibold">2. No tag yet</h2>
        <p className="text-gray-400 text-sm">Link a tag later with Scan on the gift page.</p>
        <GiftForm onSaved={(gift) => navigate(`/gifts/${gift.id}`, { replace: true })} onCancel={back} />
      </section>

      <section className="flex flex-col gap-2" aria-labelledby="new-import">
        <h2 id="new-import" className="font-semibold">3. Import JSON</h2>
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
