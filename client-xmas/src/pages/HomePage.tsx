import { Navigate } from 'react-router-dom'
import { useAuth } from '@repo/auth'
import GiftListPage from '../admin/GiftListPage'
import { isAdmin } from '../admin/logic'
import MyGiftsPage from '../player/MyGiftsPage'
import OpenBoxForm from '../player/OpenBoxForm'
import OpeningList from '../player/OpeningList'
import { usePhase } from '../player/usePhase'
import { pendingGiftPath } from '../returnPath'
import type { ViewAs } from '../viewAs'

export default function HomePage({ viewAs }: { viewAs: ViewAs | null }) {
  const { userId } = useAuth()
  const pending = pendingGiftPath()
  const phase = usePhase(viewAs?.userId)
  if (pending) return <Navigate to={pending} replace />

  if (isAdmin(userId) && !viewAs) {
    return (
      <>
        {phase?.opening && (
          <div className="p-4 pb-0 max-w-md mx-auto">
            <div className="flex flex-col gap-3">
              <OpenBoxForm />
              <OpeningList />
            </div>
          </div>
        )}
        <GiftListPage />
      </>
    )
  }
  return <MyGiftsPage viewAs={viewAs?.userId} />
}
