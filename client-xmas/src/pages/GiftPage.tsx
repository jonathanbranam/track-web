import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useAuth } from '@repo/auth'
import AdminGiftPage from '../admin/AdminGiftPage'
import { isAdmin } from '../admin/logic'
import PresentPage from '../player/PresentPage'
import ScanPage from '../player/ScanPage'
import { usePhase } from '../player/usePhase'
import { forgetGiftPath } from '../returnPath'
import type { ViewAs } from '../viewAs'

// A scanned tag. The phase is asked first: a scan is recorded except in present opening.
export default function GiftPage({ viewAs }: { viewAs: ViewAs | null }) {
  const { userId } = useAuth()
  const { publicId = '' } = useParams()
  const phase = usePhase(viewAs?.userId)
  const [managing, setManaging] = useState(false)
  useEffect(() => forgetGiftPath(), [])

  if (!phase || userId === null) return <p className="p-4 text-center text-gray-400">Loading...</p>

  const admin = isAdmin(userId) && !viewAs
  const adminPage = <AdminGiftPage key={publicId} publicId={publicId} />

  if (phase.opening && !(admin && managing)) {
    return (
      <PresentPage
        key={publicId}
        presentKey={{ publicId }}
        viewAs={viewAs?.userId}
        otherwise={admin ? adminPage : undefined}
        onManage={admin ? () => setManaging(true) : undefined}
      />
    )
  }
  if (admin) return adminPage

  return <ScanPage key={publicId} publicId={publicId} viewAs={viewAs?.userId} />
}
