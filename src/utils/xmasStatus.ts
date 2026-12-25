import type { XmasGift } from '../repositories/interfaces'

// A gift's status, in the order the admin sees them. Any can change to any other.
export const XMAS_STATUSES = ['not_purchased', 'ordered', 'delivered', 'in_hand', 'wrapped', 'under_tree'] as const

export type XmasStatus = (typeof XMAS_STATUSES)[number]

/**
 * What the lists and counts call a present still to open: wrapped up, so that
 * ideas not yet bought or wrapped don't inflate them, or unlocked on purpose.
 */
export const toOpen = (gift: XmasGift) =>
  !gift.retired && !gift.openedAt && (gift.status === 'wrapped' || gift.status === 'under_tree' || gift.unlockedAt !== null)

/** Recipients who are not users and never log in. */
export const XMAS_DOGS = ['Beckett', 'Lola']

/** The recipient of a present for anyone in the family. Not the same as no recipient. */
export const XMAS_EVERYONE = 'Everyone'

/**
 * The name a recipient goes by in xmas: the admin is Dad and Tiffany is Mom.
 * Applied when read, so gifts stored under their own names keep working and
 * account display names are untouched.
 */
export function xmasRecipientLabel(name: string, adminName: string | null): string {
  const key = name.trim().toLowerCase()
  if (key === 'dad' || key === 'jonathan' || key === adminName?.toLowerCase()) return 'Dad'
  const first = key.split(/[\s.]+/)[0]
  if (key === 'mom' || first === 'tiffany') return 'Mom'
  if (key === 'everyone') return XMAS_EVERYONE
  return name
}

const LABELS: Record<XmasStatus, string> = {
  not_purchased: 'Not purchased',
  ordered: 'Ordered',
  delivered: 'Delivered',
  in_hand: 'In hand',
  wrapped: 'Wrapped',
  under_tree: 'Under the tree',
}

/** A code or its label, in any case; null when it is neither. */
export function parseXmasStatus(text: string): XmasStatus | null {
  const key = text.trim().toLowerCase()
  return XMAS_STATUSES.find((s) => s === key || LABELS[s].toLowerCase() === key) ?? null
}
