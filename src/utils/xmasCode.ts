/**
 * The ID in what a player typed: a bare code, or a pasted /g/<id> or /c/<id>
 * address. Case and spaces don't matter. Null when it is neither.
 */
export function parseXmasCode(text: string): string | null {
  const typed = text.replace(/\s/g, '').toLowerCase()
  const address = /\/[gc]\/([a-z0-9-]+)\/?(?:[?#].*)?$/.exec(typed)
  if (address) return address[1]
  return /^[a-z0-9-]{1,20}$/.test(typed) ? typed : null
}
