import type { UserSummary } from '../repositories/interfaces'

// The family who play. A player's account is the one whose display name matches,
// ignoring case and outer spaces. Same names as FAMILY in client-xmas.
const FAMILY = ['Tiffany', 'Judah', 'Sam', 'Zeal', 'Esther', 'Josiah']

export interface XmasPlayer {
  name: string
  /** Null when no account has that display name. */
  userId: number | null
}

export function xmasPlayers(users: UserSummary[]): XmasPlayer[] {
  return FAMILY.map((name) => {
    const user = users.find((u) => u.id !== 1 && u.displayName?.trim().toLowerCase() === name.toLowerCase())
    return { name, userId: user?.id ?? null }
  })
}
