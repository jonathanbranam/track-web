// Pure helpers for the admin screens.
import type { Family, Gift, GiftChanges } from './api'

/** Router state on in-app links to /g/<id>, so they are not taken for a tag scan. */
export const IN_APP = { inApp: true }

export const STATUSES = [
  { value: 'not_purchased', label: 'Not purchased' },
  { value: 'ordered', label: 'Ordered' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'in_hand', label: 'In hand' },
  { value: 'wrapped', label: 'Wrapped' },
  { value: 'under_tree', label: 'Under the tree' },
] as const

export type Status = (typeof STATUSES)[number]['value']

export function statusLabel(status: Status): string {
  return STATUSES.find((s) => s.value === status)?.label ?? status
}

/** The Gifts list's status filter; ALL_GIFTS shows every status. */
export function filterByStatus<T extends { status: Status }>(gifts: T[], status: string): T[] {
  return status === ALL_GIFTS ? gifts : gifts.filter((g) => g.status === status)
}

// Untagged gifts to pick from: those nearest to being wrapped first.
const PICK_ORDER: Status[] = ['in_hand', 'delivered', 'ordered', 'not_purchased', 'wrapped', 'under_tree']

/** The gifts a scanned tag can go on: untagged first, by status; tagged ones last. Retired ones are left out. */
export function pickOrder<T extends { status: Status; publicId: string | null; retired: boolean }>(gifts: T[]): T[] {
  const rank = (g: T) => (g.publicId ? PICK_ORDER.length : 0) + PICK_ORDER.indexOf(g.status)
  return gifts.filter((g) => !g.retired).sort((a, b) => rank(a) - rank(b))
}

/** The confirm before retiring a tag by itself. */
export function retireTagWarning(publicId: string): string {
  return `Retire tag ${publicId}?\n\nIt will never work or be used again. The gift is kept, with no tag.`
}

/** The gifts in a pasted or loaded JSON file: a list of objects. Throws with what is wrong. */
export function parseImport(text: string): unknown[] {
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch {
    throw new Error('Not valid JSON. Check for curly quotes or a missing comma.')
  }
  if (!Array.isArray(data) || data.length === 0) throw new Error('Expected a list of gifts: [ { "name": "..." } ]')
  return data
}

/** The line shown after an import. */
export function importSummary(added: number, skipped: number): string {
  const text = `Added ${added} ${added === 1 ? 'gift' : 'gifts'}`
  return skipped ? `${text}, skipped ${skipped} ${skipped === 1 ? 'duplicate' : 'duplicates'}` : text
}

/** What to tell the admin when there is nobody to offer, else null. */
export function familyProblem(family: Family): string | null {
  if (!family.groupFound) return 'There is no group named "Branams".'
  return family.players.length === 0 ? 'The "Branams" group has no members besides you.' : null
}

/** The family's names, once each. */
export function familyNames(family: Family | undefined): string[] {
  return [...new Set(family?.players.map((p) => p.name))]
}

// The server enforces this too (403); the client only picks which screen to show.
export function isAdmin(userId: number | null): boolean {
  return userId === 1
}

/** Tags free to write and put on a gift: no gift, and not retired. */
export function blankTags<T extends { assigned: boolean; retired: boolean }>(tags: T[]): T[] {
  return tags.filter((t) => !t.assigned && !t.retired)
}

/** What NFC Tools takes: the URL without its protocol (it adds https:// itself). */
export function tagCopyText(url: string): string {
  return url.replace(/^https?:\/\//, '')
}

/** The confirm before deleting a tag: it names everything that will be lost. */
export function deleteGiftWarning(gift: Pick<Gift, 'boxId' | 'note' | 'scans' | 'publicId'>): string {
  if (gift.publicId) return deleteWarning(gift.publicId, gift)
  return `Delete this gift?\n\nBox ID: ${gift.boxId}\nWhat it is: ${gift.note ?? '(not set)'}\n\nThis cannot be undone.`
}

export function deleteWarning(publicId: string, gift: Pick<Gift, 'boxId' | 'note' | 'scans'> | null): string {
  if (!gift) {
    return `Delete tag ${publicId}?\n\nThis is for tags never written to a sticker. For a written one, use "Not using".`
  }
  const scans = gift.scans.length === 1 ? '1 scan' : `${gift.scans.length} scans`
  return `Delete tag ${publicId} AND its gift?\n\nBox ID: ${gift.boxId}\nWhat it is: ${gift.note ?? '(not set)'}\n\n` +
    `The gift and its ${scans} will be deleted. This cannot be undone.`
}

/** The confirm before retiring a present. */
export function retireWarning(gift: Pick<Gift, 'boxId' | 'note'>): string {
  return `Retire this present?\n\nBox ID: ${gift.boxId}\nWhat it is: ${gift.note ?? '(not set)'}\n\n` +
    'It is kept, but players no longer see it and its tag is not in use. You can un-retire it.'
}

export function deleteBlankWarning(count: number): string {
  const tags = count === 1 ? '1 unwritten tag' : `all ${count} unwritten tags`
  return `Delete ${tags}?\n\nThis is for tags never written to a sticker.`
}

/** One URL per line, for pasting into an NFC writing app. */
export function urlText(tags: { url: string }[]): string {
  return tags.map((t) => t.url).join('\n')
}

export function urlCsv(tags: { publicId: string; url: string }[]): string {
  return ['publicId,url', ...tags.map((t) => `${t.publicId},${t.url}`)].join('\n') + '\n'
}

/** What the gift form saves: trimmed, with blank fields cleared. */
export function giftChanges(form: { recipient: string | null; note: string; paper: string; status: Status; notes: string; tagLocation: string }): GiftChanges {
  return {
    recipient: form.recipient,
    note: form.note.trim() || null,
    paper: form.paper.trim() || null,
    status: form.status,
    notes: form.notes.trim() || null,
    tagLocation: form.tagLocation.trim() || null,
  }
}

/** The pick list: the papers used before, plus the current one if it is not among them. */
export function paperOptions(papers: string[], current: string): string[] {
  return current.trim() && !pickedPaper(papers, current) ? [...papers, current] : papers
}

/** The pick-list entry matching a typed paper, or '' for a new one. */
export function pickedPaper(papers: string[], typed: string): string {
  const key = typed.trim().toLowerCase()
  return papers.find((p) => p.toLowerCase() === key) ?? ''
}

const TAG_LINK = /^https:\/\/xmas\.branam\.us\/g\/([a-z0-9]+)\/?$/
const BARE_TAG_ID = /^[a-z0-9]+$/

/**
 * The public ID of a tag typed by hand: a bare ID or a full https://xmas.branam.us/g/<id>
 * link, trimmed and lower-cased. Null when the input is neither.
 */
export function parseTagInput(input: string): string | null {
  const text = input.trim().toLowerCase()
  const fromLink = TAG_LINK.exec(text)
  if (fromLink) return fromLink[1]
  return BARE_TAG_ID.test(text) ? text : null
}

/** A typed box ID, ready to look up; spaces from copying handwriting are dropped. */
export function cleanBoxId(input: string): string {
  return input.replace(/\s+/g, '').toUpperCase()
}

/** The Gifts list's person filter: 'all' shows every gift, '' only gifts with no recipient (a blank recipient is stored as null, so '' never names a person). */
export const ALL_GIFTS = 'all'
export const NO_RECIPIENT = ''

/** The people the filter offers: the family, then any other recipient already on a gift. */
export function personChoices(family: string[], recipients: (string | null)[]): string[] {
  const others = [...new Set(recipients.filter((r): r is string => !!r && !family.includes(r)))].sort()
  return [...family, ...others]
}

/** The presents in use, or the retired ones: the Gifts list shows one set at a time. */
export function giftsByRetired<T extends { retired: boolean }>(gifts: T[], retired: boolean): T[] {
  return gifts.filter((g) => g.retired === retired)
}

/** Gifts matching the person filter and a case-insensitive substring over every text field. */
export function filterGifts(gifts: Gift[], person: string, text: string): Gift[] {
  const query = text.trim().toLowerCase()
  return gifts.filter((g) => {
    if (person === NO_RECIPIENT ? g.recipient !== null : person !== ALL_GIFTS && g.recipient !== person) return false
    if (!query) return true
    return [g.boxId, g.publicId, g.note, g.paper, g.recipient, g.notes].some((f) => (f ?? '').toLowerCase().includes(query))
  })
}

const eastern = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/New_York',
  month: 'short',
  day: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
})

export function formatScanTime(iso: string): string {
  return eastern.format(new Date(iso))
}

/** Run `fn`, retrying quietly after each delay (ms) while it fails; true when it succeeded. */
export async function retryQuietly(fn: () => Promise<unknown>, delays: number[] = [1000, 1000]): Promise<boolean> {
  for (let i = 0; ; i++) {
    try {
      await fn()
      return true
    } catch {
      if (i >= delays.length) return false
      await new Promise((r) => setTimeout(r, delays[i]))
    }
  }
}
