// Pure helpers for the admin screens.
import type { Family, Gift, GiftChanges, Size } from './api'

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

// One colour per status, from not started (red) to done (green); the label stays beside it. Used wherever a status is shown as a pill.
const STATUS_PILL: Record<Status, string> = {
  not_purchased: 'bg-red-600 text-white',
  ordered: 'bg-amber-400 text-gray-900',
  delivered: 'bg-blue-600 text-white',
  in_hand: 'bg-teal-400 text-gray-900',
  wrapped: 'bg-violet-600 text-white',
  under_tree: 'bg-green-600 text-white',
}

/** The Tailwind classes for a status pill. */
export function statusPillClass(status: Status): string {
  return STATUS_PILL[status] ?? 'bg-gray-600 text-white'
}

/** The Gifts list's status filter choice for every gift except those under the tree (a filter value, not a gift status). */
export const NOT_UNDER_TREE = 'not_under_tree'

/** The Gifts list's status filter; ALL_GIFTS shows every status, NOT_UNDER_TREE every status but under_tree. */
export function filterByStatus<T extends { status: Status }>(gifts: T[], status: string): T[] {
  if (status === ALL_GIFTS) return gifts
  if (status === NOT_UNDER_TREE) return gifts.filter((g) => g.status !== 'under_tree')
  return gifts.filter((g) => g.status === status)
}

/** The status from the URL's `status` param: a known status or NOT_UNDER_TREE, else ALL_GIFTS (a stale or edited value shows every gift). */
export function statusParam(value: string | null): string {
  return value !== null && (value === NOT_UNDER_TREE || STATUSES.some((s) => s.value === value)) ? value : ALL_GIFTS
}

/** The Gifts list's "Show retired" from the URL's `retired` param: only '1' turns it on. */
export function retiredParam(value: string | null): boolean {
  return value === '1'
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
export function blankTags<T extends { assigned: boolean; retired: boolean; game?: boolean }>(tags: T[]): T[] {
  return tags.filter((t) => !t.assigned && !t.retired && !t.game)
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
export function giftChanges(form: { recipient: string | null; note: string; paper: string; status: Status; notes: string; size: Size | null; openAfter: number | null }): GiftChanges {
  return {
    recipient: form.recipient,
    note: form.note.trim() || null,
    paper: form.paper.trim() || null,
    status: form.status,
    notes: form.notes.trim() || null,
    size: form.size,
    openAfter: form.openAfter,
  }
}

/** "STAB is easy to misread as STAR (a box ID)." */
export function similarWarning(typed: string, similar: { id: string; what: string }[]): string {
  return `${typed.trim().toUpperCase()} is easy to misread as ${similar.map((s) => `${s.id} (${s.what})`).join(' and ')}.`
}

/** The one question before an edit changes a box ID, with any look-alikes in it. */
export function changeBoxIdQuestion(from: string, typed: string, similar: { id: string; what: string }[]): string {
  const to = typed.trim().toUpperCase()
  const warning = similar.length ? ` ${similarWarning(to, similar)}` : ''
  return `Change box ID ${from} to ${to}?${warning} Write the new ID on the box: the old one will stop working.`
}

export const SIZES: Size[] = ['S', 'M', 'L']

/** The gifts that could be opened before gift `id`, by box ID; retired ones last. */
export function openAfterChoices<T extends { id: number; boxId: string; retired: boolean }>(gifts: T[], id?: number): T[] {
  return gifts
    .filter((g) => g.id !== id)
    .sort((a, b) => Number(a.retired) - Number(b.retired) || a.boxId.localeCompare(b.boxId))
}

/** A box is known by its box ID and paper only. */
export function boxLabel(gift: { boxId: string; paper: string | null; retired: boolean }): string {
  return `${gift.boxId}, ${gift.paper ?? 'no paper'}${gift.retired ? ' (retired)' : ''}`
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

const TAG_LINK = /^https:\/\/xmas\.branam\.us\/g\/([a-z0-9-]+)\/?$/
const BARE_TAG_ID = /^[a-z0-9-]+$/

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

/** Lower-case, no diacritics, punctuation and hyphens turned to single spaces. */
export function normalizeText(s: string): string {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
}

/** Edit distance counting a swap of two neighbouring letters as one edit. */
export function editDistance(a: string, b: string): number {
  const d: number[][] = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)])
  for (let j = 0; j <= b.length; j++) d[0][j] = j
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost)
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1)
    }
  }
  return d[a.length][b.length]
}

/** Typos forgiven in a query word: none under 4 letters, 1 for 4 to 7, 2 for 8 or more. */
export function typoLimit(word: string): number {
  return word.length >= 8 ? 2 : word.length >= 4 ? 1 : 0
}

// Match quality, lower is closer.
const EXACT = 0
const PREFIX = 1
const INSIDE = 2
const TYPO = 3
const ID_JUMP = -10

/** How closely a query word matches one text field (already normalized), or null. */
function wordScore(q: string, field: string): number | null {
  const words = field.split(' ')
  if (words.includes(q)) return EXACT
  if (words.some((w) => w.startsWith(q))) return PREFIX
  if (field.includes(q) || field.replace(/ /g, '').includes(q)) return INSIDE
  const limit = typoLimit(q)
  if (limit && words.some((w) => editDistance(q, w) <= limit || editDistance(q, w.slice(0, q.length)) <= limit)) return TYPO
  return null
}

/** A gift's score for the query words (lower is closer), or null when it does not match. */
function giftScore(g: Gift, words: string[]): number | null {
  const ids = [g.boxId, g.publicId].map((f) => normalizeText(f ?? '')).filter(Boolean)
  const fields = [g.note, g.paper, g.recipient, g.notes].map((f) => normalizeText(f ?? '')).filter(Boolean)
  const whole = words.join(' ')
  if (ids.includes(whole)) return ID_JUMP
  let total = 0
  for (const q of words) {
    let best: number | null = ids.includes(q) ? EXACT : null
    for (const f of fields) {
      const s = wordScore(q, f)
      if (s !== null && (best === null || s < best)) best = s
    }
    if (best === null) {
      total = -1
      break
    }
    total += best
  }
  // "one punch" also finds "onepunch": the words run together inside one field.
  const joined = words.join('')
  const together = words.length > 1 && fields.some((f) => f.replace(/ /g, '').includes(joined))
  if (total >= 0) return together ? Math.min(total, INSIDE) : total
  return together ? INSIDE : null
}

/**
 * Gifts matching the person filter and a forgiving text search, closest first (ties keep their order).
 * Every query word must match some text field (exactly, as a word start, inside a word, or with a typo);
 * punctuation, case and accents are ignored. Box and tag IDs match whole only.
 */
export function filterGifts(gifts: Gift[], person: string, text: string): Gift[] {
  const words = normalizeText(text).split(' ').filter(Boolean)
  const inPerson = gifts.filter((g) => (person === NO_RECIPIENT ? g.recipient === null : person === ALL_GIFTS || g.recipient === person))
  if (words.length === 0) return inPerson
  const scored: { gift: Gift; score: number }[] = []
  for (const gift of inPerson) {
    const score = giftScore(gift, words)
    if (score !== null) scored.push({ gift, score })
  }
  return scored.sort((a, b) => a.score - b.score).map((s) => s.gift)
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

const answerDay = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'short', day: 'numeric' })
const answerClock = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit' })

/** "Sunday, Dec 20, 6 AM" */
export const formatAnswerFrom = (iso: string): string =>
  `${answerDay.format(new Date(iso))}, ${answerClock.format(new Date(iso)).replace(':00', '')}`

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

const CLUE_LINK = /^(?:https:\/\/)?xmas\.branam\.us\/c\/([a-z0-9-]+)\/?$/

/** A clue ID typed or pasted: bare, or its /c/ link. Null when it is neither. */
export function parseClueInput(input: string): string | null {
  const text = input.trim().toLowerCase()
  return CLUE_LINK.exec(text)?.[1] ?? (BARE_TAG_ID.test(text) ? text : null)
}

/** The IDs typed into an "own IDs" box: one per line, or set apart by spaces or commas. */
export const splitIds = (typed: string): string[] => typed.split(/[\s,]+/).filter(Boolean)
