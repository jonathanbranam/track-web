import { useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { useAuth } from '@repo/auth'
import AdminGiftPage from '../admin/AdminGiftPage'
import { isAdmin } from '../admin/logic'
import { forgetGiftPath } from '../returnPath'

export default function GiftPage() {
  const { userId } = useAuth()
  const { publicId = '' } = useParams()
  useEffect(() => forgetGiftPath(), [])

  if (isAdmin(userId)) return <AdminGiftPage key={publicId} publicId={publicId} />

  // Placeholder: the player screen comes later. Never show the public ID.
  return (
    <div className="p-4 text-center">
      <h1 className="text-xl font-bold">You found a gift tag</h1>
      <p className="mt-2 text-gray-400">There is nothing to see here yet.</p>
    </div>
  )
}
