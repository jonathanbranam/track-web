import { xmasRecipientLabel } from './xmasStatus'

interface NamedGift {
  note: string | null
  recipient: string | null
}

/**
 * Splits an import into gifts to add and duplicates to skip. A duplicate has the
 * name and recipient of an existing gift (retired ones included) or of an earlier
 * entry, ignoring case, surrounding spaces and which label a recipient goes by.
 * No recipient matches only no recipient.
 */
export function splitDuplicateGifts<T extends NamedGift>(
  incoming: T[],
  existing: NamedGift[],
  adminName: string | null
): { added: T[]; skipped: T[] } {
  const key = (g: NamedGift) => {
    const recipient = g.recipient?.trim()
    return JSON.stringify([
      (g.note ?? '').trim().toLowerCase(),
      recipient ? xmasRecipientLabel(recipient, adminName).trim().toLowerCase() : '',
    ])
  }
  const seen = new Set(existing.map(key))
  const added: T[] = []
  const skipped: T[] = []
  for (const gift of incoming) {
    const k = key(gift)
    if (seen.has(k)) skipped.push(gift)
    else added.push(gift)
    seen.add(k)
  }
  return { added, skipped }
}
