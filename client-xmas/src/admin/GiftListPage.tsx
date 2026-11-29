import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { adminApi, ApiError, type Gift } from './api'
import { cleanBoxId, parseTagInput } from './logic'
import GiftCard from './GiftCard'

export default function GiftListPage() {
  const [gifts, setGifts] = useState<Gift[]>()
  const [boxId, setBoxId] = useState('')
  const [found, setFound] = useState<Gift>()
  const [lookupError, setLookupError] = useState('')
  const [error, setError] = useState('')
  const [typingTag, setTypingTag] = useState(false)
  const [tagInput, setTagInput] = useState('')
  const [tagError, setTagError] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    adminApi.gifts().then((r) => setGifts(r.gifts), (e: Error) => setError(e.message))
  }, [])

  // The looked-up card and the list can show the same gift.
  const saved = (next: Gift) => {
    setGifts((all) => all?.map((g) => (g.id === next.id ? next : g)))
    setFound((f) => (f?.id === next.id ? next : f))
  }

  const unassigned = gifts?.filter((g) => !g.recipient).length ?? 0

  const lookUp = async (e: React.FormEvent) => {
    e.preventDefault()
    const id = cleanBoxId(boxId)
    if (!id) return
    setFound(undefined)
    setLookupError('')
    try {
      setFound((await adminApi.giftByBoxId(id)).gift)
    } catch (err) {
      setLookupError((err as Error).message)
    }
  }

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
    setTagInput('')
    setTypingTag(false)
    navigate(`/g/${publicId}`)
  }

  return (
    <div className="p-4 flex flex-col gap-3 max-w-md mx-auto">
      <button className="w-full py-3 rounded-xl bg-green-700 font-semibold" onClick={() => setTypingTag((on) => !on)}>
        New present
      </button>
      {typingTag && (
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
      )}
      <form className="flex gap-2" onSubmit={lookUp}>
        <input
          className="flex-1 min-w-0 rounded-lg bg-gray-800 border border-gray-600 px-3 py-2 uppercase font-mono"
          placeholder="Box ID"
          autoCapitalize="characters"
          autoCorrect="off"
          maxLength={8}
          value={boxId}
          onChange={(e) => setBoxId(e.target.value)}
        />
        <button className="px-4 rounded-lg bg-violet-600">Look up</button>
      </form>
      {lookupError && <p role="alert" className="text-red-400">{lookupError}</p>}
      {found && (
        <div className="rounded-xl border-2 border-violet-500">
          <GiftCard gift={found} onSaved={saved} />
        </div>
      )}

      <h2 className="font-semibold mt-2">All gifts{gifts ? ` (${gifts.length})` : ''}</h2>
      {unassigned > 0 && <p className="text-amber-300">{unassigned} with no recipient</p>}
      {error && <p role="alert" className="text-red-400">{error}</p>}
      {!gifts && !error && <p className="text-gray-400">Loading...</p>}
      {gifts?.length === 0 && <p className="text-gray-400">No gifts yet. Scan a blank tag to add one.</p>}
      {gifts?.map((gift) => <GiftCard key={gift.id} gift={gift} onSaved={saved} />)}
    </div>
  )
}
