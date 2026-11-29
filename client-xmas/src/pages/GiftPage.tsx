import { useEffect } from 'react'
import { forgetGiftPath } from '../returnPath'

// Placeholder: the player and admin gift screens come later. Never show the public ID.
export default function GiftPage() {
  useEffect(() => forgetGiftPath(), [])

  return (
    <div className="p-4 text-center">
      <h1 className="text-xl font-bold">You found a gift tag</h1>
      <p className="mt-2 text-gray-400">There is nothing to see here yet.</p>
    </div>
  )
}
