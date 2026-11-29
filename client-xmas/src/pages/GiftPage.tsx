import { useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { useAuth } from '@repo/auth'
import AdminGiftPage from '../admin/AdminGiftPage'
import { isAdmin } from '../admin/logic'
import ScanPage from '../player/ScanPage'
import { forgetGiftPath } from '../returnPath'
import type { ViewAs } from '../viewAs'

export default function GiftPage({ viewAs }: { viewAs: ViewAs | null }) {
  const { userId } = useAuth()
  const { publicId = '' } = useParams()
  useEffect(() => forgetGiftPath(), [])

  if (isAdmin(userId) && !viewAs) return <AdminGiftPage key={publicId} publicId={publicId} />

  return <ScanPage key={publicId} publicId={publicId} viewAs={viewAs?.userId} />
}
