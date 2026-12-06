// The wrapping papers always offered to the admin, whether or not a gift uses them.
// Lowercase; add more here.
export const XMAS_PAPERS = [
  'mario santa',
  'pastel trees',
  'colored snowflakes',
  'snowman',
  'red snowflakes',
  'gold snowflakes',
  'green grid',
  'brown pines',
  'green trees',
] as const

/** Every stored paper name: trimmed, inner spaces collapsed, lowercase. */
export function normalizeXmasPaper(paper: string): string {
  return paper.trim().replace(/\s+/g, ' ').toLowerCase()
}
