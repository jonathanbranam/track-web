import { adminApi } from './api'
import type { Gift } from './api'
import { deleteGiftWarning, deleteWarning } from './logic'

/** Confirm, then delete a tag with any gift on it. False when the admin cancels. */
export async function confirmDeleteTag(publicId: string): Promise<boolean> {
  // Read afresh, so the confirm counts the scans there are now.
  const { gift } = await adminApi.tag(publicId)
  if (!window.confirm(deleteWarning(publicId, gift))) return false
  await adminApi.deleteTag(publicId)
  return true
}

/** Confirm, then delete a gift (with its tag, if any). False when the admin cancels. */
export async function confirmDeleteGift(gift: Gift): Promise<boolean> {
  if (gift.publicId) return confirmDeleteTag(gift.publicId)
  if (!window.confirm(deleteGiftWarning(gift))) return false
  await adminApi.deleteGift(gift.id)
  return true
}
