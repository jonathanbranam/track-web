import { adminApi } from './api'
import { deleteWarning } from './logic'

/** Confirm, then delete a tag with any gift on it. False when the admin cancels. */
export async function confirmDeleteTag(publicId: string): Promise<boolean> {
  // Read afresh, so the confirm counts the scans there are now.
  const { gift } = await adminApi.tag(publicId)
  if (!window.confirm(deleteWarning(publicId, gift))) return false
  await adminApi.deleteTag(publicId)
  return true
}
