import { Navigate } from 'react-router-dom'
import { pendingGiftPath } from '../returnPath'

export default function HomePage() {
  const pending = pendingGiftPath()
  if (pending) return <Navigate to={pending} replace />

  return <p className="p-4 text-gray-400">Nothing here yet.</p>
}
