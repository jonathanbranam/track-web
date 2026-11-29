import { useEffect, useState } from 'react'
import { adminApi, type Gift } from './api'
import { cleanBoxId } from './logic'
import GiftCard from './GiftCard'

export default function GiftListPage() {
  const [gifts, setGifts] = useState<Gift[]>()
  const [boxId, setBoxId] = useState('')
  const [found, setFound] = useState<Gift>()
  const [lookupError, setLookupError] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    adminApi.gifts().then((r) => setGifts(r.gifts), (e: Error) => setError(e.message))
  }, [])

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

  return (
    <div className="p-4 flex flex-col gap-3 max-w-md mx-auto">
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
          <GiftCard gift={found} />
        </div>
      )}

      <h2 className="font-semibold mt-2">All gifts{gifts ? ` (${gifts.length})` : ''}</h2>
      {error && <p role="alert" className="text-red-400">{error}</p>}
      {!gifts && !error && <p className="text-gray-400">Loading...</p>}
      {gifts?.length === 0 && <p className="text-gray-400">No gifts yet. Scan a blank tag to add one.</p>}
      {gifts?.map((gift) => <GiftCard key={gift.id} gift={gift} />)}
    </div>
  )
}
