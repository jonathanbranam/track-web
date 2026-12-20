export interface NavPage {
  label: string
  to: string
  /** Whether a current address belongs to this page (so a sub-address keeps its tab lit). */
  match: (path: string) => boolean
}

export interface NavGroup {
  label: string
  pages: NavPage[]
}

const under = (...bases: string[]) => (path: string) => bases.some((b) => path === b || path.startsWith(`${b}/`))

/** The admin ribbon: six groups, each with its pages. Addresses are the old ones. */
export const NAV: NavGroup[] = [
  {
    label: 'Presents',
    pages: [
      { label: 'Gifts', to: '/', match: (p) => p === '/' || under('/gifts')(p) },
      { label: 'Gift tags', to: '/tags', match: under('/tags') },
      { label: 'Write tags', to: '/write', match: under('/write') },
      { label: 'Christmas morning', to: '/opening', match: under('/opening') },
    ],
  },
  {
    label: 'Daily games',
    pages: [
      { label: 'Passwords', to: '/puzzles', match: under('/puzzles') },
      { label: 'Connections', to: '/groups', match: under('/groups') },
      { label: 'Snowflake', to: '/snowflakes', match: under('/snowflakes') },
      { label: 'Decoder', to: '/decoder', match: under('/decoder') },
    ],
  },
  {
    label: 'Hunt',
    pages: [
      { label: 'Puzzles', to: '/story-puzzles', match: under('/story-puzzles') },
      { label: 'Clues', to: '/clues', match: under('/clues') },
      { label: 'Clue tags', to: '/tag-puzzles', match: under('/tag-puzzles') },
      { label: 'Typed answers', to: '/answers', match: under('/answers') },
    ],
  },
  {
    label: 'Players',
    pages: [
      { label: 'Activity', to: '/activity', match: under('/activity') },
      { label: 'Easier mode', to: '/players/easier', match: under('/players/easier') },
      { label: 'Typing codes', to: '/players/typing', match: under('/players/typing') },
    ],
  },
  {
    label: 'Finale',
    pages: [
      { label: 'Remote', to: '/remote', match: under('/remote') },
      { label: 'TV screens', to: '/finale/tv', match: under('/finale/tv') },
    ],
  },
  {
    label: 'Settings',
    pages: [
      { label: 'Game', to: '/system', match: (p) => p === '/system' },
      { label: 'Look', to: '/system/look', match: under('/system/look') },
      { label: 'Story', to: '/system/story', match: under('/system/story', '/system/preview') },
    ],
  },
]

/** The group and page an address belongs to, or none for an address outside the ribbon. */
export function findNav(path: string): { group: NavGroup; page: NavPage } | undefined {
  for (const group of NAV) {
    const page = group.pages.find((p) => p.match(path))
    if (page) return { group, page }
  }
  return undefined
}
