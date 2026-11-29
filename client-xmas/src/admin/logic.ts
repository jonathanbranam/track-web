// Pure helpers for the admin screens.
import type { GiftChanges } from './api'

export const FAMILY = ['Tiffany', 'Judah', 'Sam', 'Zeal', 'Esther', 'Josiah'] as const

// The server enforces this too (403); the client only picks which screen to show.
export function isAdmin(userId: number | null): boolean {
  return userId === 1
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
