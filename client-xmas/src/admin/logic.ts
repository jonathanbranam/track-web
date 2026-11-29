// Pure helpers for the admin screens.
import type { Family, Gift, GiftChanges } from './api'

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

/** The confirm before deleting a tag: it names everything that will be lost. */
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
  const tags = count === 1 ? '1 blank tag' : `all ${count} blank tags`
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
export function giftChanges(form: { recipient: string | null; note: string; paper: string }): GiftChanges {
  return { recipient: form.recipient, note: form.note.trim() || null, paper: form.paper.trim() || null }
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
    return [g.boxId, g.publicId, g.note, g.paper, g.recipient].some((f) => (f ?? '').toLowerCase().includes(query))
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
