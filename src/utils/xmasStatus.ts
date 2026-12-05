// A gift's status, in the order the admin sees them. Any can change to any other.
export const XMAS_STATUSES = ['not_purchased', 'ordered', 'delivered', 'in_hand', 'wrapped', 'under_tree'] as const

export type XmasStatus = (typeof XMAS_STATUSES)[number]

/** Recipients who are not users and never log in. */
export const XMAS_DOGS = ['Beckett', 'Lola']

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
