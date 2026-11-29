import { useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { useAuth } from '@repo/auth'
import AdminGiftPage from '../admin/AdminGiftPage'
import { isAdmin } from '../admin/logic'
import ScanPage from '../player/ScanPage'
import { forgetGiftPath } from '../returnPath'

export default function GiftPage() {
  const { userId } = useAuth()
  const { publicId = '' } = useParams()
  useEffect(() => forgetGiftPath(), [])

  if (isAdmin(userId)) return <AdminGiftPage key={publicId} publicId={publicId} />

  return <ScanPage key={publicId} publicId={publicId} />
}
