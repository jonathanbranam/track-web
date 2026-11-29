// Pure helpers for the admin screens.

export const FAMILY = ['Tiffany', 'Judah', 'Sam', 'Zeal', 'Esther'] as const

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
