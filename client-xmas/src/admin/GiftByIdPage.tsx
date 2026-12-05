import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { adminApi, type Gift } from './api'
import GiftDetail from './GiftDetail'

// A gift opened from the list; it needs no tag.
export default function GiftByIdPage() {
  const { id } = useParams()
  const [gift, setGift] = useState<Gift>()
  const [error, setError] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    adminApi.gift(Number(id)).then((r) => setGift(r.gift), (e: Error) => setError(e.message))
  }, [id])

  return (
    <div className="p-4 flex flex-col gap-4 max-w-md mx-auto">
      {error && <p role="alert" className="text-red-400">{error}</p>}
      {!gift && !error && <p className="text-gray-400">Loading...</p>}
      {gift && <GiftDetail key={gift.id} gift={gift} onChange={setGift} onDeleted={() => navigate('/')} />}
      <Link to="/" className="text-violet-400 underline text-center">All gifts</Link>
    </div>
  )
}
