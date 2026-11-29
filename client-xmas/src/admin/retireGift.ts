import { adminApi, type Gift } from './api'
import { retireWarning } from './logic'

/** Retire (after a confirm) or un-retire a present. Null when the admin cancels. */
export async function changeGiftRetired(gift: Gift, retired: boolean): Promise<Gift | null> {
  if (retired && !window.confirm(retireWarning(gift))) return null
  return (await adminApi.setGiftRetired(gift.id, retired)).gift
}
