import { Navigate } from 'react-router-dom'
import { useAuth } from '@repo/auth'
import GiftListPage from '../admin/GiftListPage'
import { isAdmin } from '../admin/logic'
import MyGiftsPage from '../player/MyGiftsPage'
import { pendingGiftPath } from '../returnPath'
import type { ViewAs } from '../viewAs'

export default function HomePage({ viewAs }: { viewAs: ViewAs | null }) {
  const { userId } = useAuth()
  const pending = pendingGiftPath()
  if (pending) return <Navigate to={pending} replace />

  if (isAdmin(userId) && !viewAs) return <GiftListPage />
  return <MyGiftsPage viewAs={viewAs?.userId} />
}
