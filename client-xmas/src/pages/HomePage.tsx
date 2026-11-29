import { Navigate } from 'react-router-dom'
import { useAuth } from '@repo/auth'
import GiftListPage from '../admin/GiftListPage'
import { isAdmin } from '../admin/logic'
import { pendingGiftPath } from '../returnPath'

export default function HomePage() {
  const { userId } = useAuth()
  const pending = pendingGiftPath()
  if (pending) return <Navigate to={pending} replace />

  if (isAdmin(userId)) return <GiftListPage />
  return <p className="p-4 text-gray-400">Nothing here yet.</p>
}
