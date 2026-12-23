import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useAuth } from '@repo/auth'
import GameScan from '../finale/GameScan'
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
  // The finale's running game has first say on a tag a player opens.
  const forGame = (page: React.ReactNode) =>
    phase.finale && !admin && !viewAs ? (
      <GameScan key={publicId} publicId={publicId}>{page}</GameScan>
    ) : (
      page
    )

  if (phase.opening && !(admin && managing)) {
    return forGame(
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

  return forGame(<ScanPage key={publicId} scanKey={{ publicId }} viewAs={viewAs?.userId} />)
}
