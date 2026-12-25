// When an open page takes a new release or a new game day by reloading itself
// (openspec/specs/xmas-gifts, "An open page keeps itself current").

/** What /api/version says. */
export interface Release {
  sha: string
  commitTime: string | null
}

/**
 * The server's release, when it is news to a page built from `own`: both shas
 * known and different. A server that reports an older commit than the page's is
 * part way through a deploy (the new pages are in place before the version is
 * written), not a new release.
 */
export function newRelease(own: Release, server: Release): string | null {
  const known = (sha: string) => sha !== '' && sha !== 'unknown' && sha !== 'dev'
  if (!known(own.sha) || !known(server.sha) || own.sha === server.sha) return null
  if (own.commitTime && server.commitTime && Date.parse(server.commitTime) < Date.parse(own.commitTime)) return null
  return server.sha
}

/** The release and day already reloaded for. */
export interface Tried {
  release?: string
  day?: string
}

export interface Situation {
  /** A release newer than the page, or null. */
  release: string | null
  /** A game day after the one the page was opened on, or null. */
  day: string | null
  /** Null when the browser can't remember a reload, so none is safe. */
  tried: Tried | null
  admin: boolean
  terminal: boolean
  /** The page has just become visible, or the player moved to another page. */
  moment: boolean
  busy: boolean
}

export function decide(s: Situation): 'none' | 'bar' | 'reload' {
  if (!s.release && !s.day) return 'none'
  // The TV is left alone during a finale game, bar and all.
  if (s.terminal && s.busy) return 'none'
  const { tried } = s
  if (!tried || s.admin || s.busy || (!s.terminal && !s.moment)) return 'bar'
  const done = (!s.release || tried.release === s.release) && (!s.day || tried.day === s.day)
  return done ? 'bar' : 'reload'
}

// A game, a finale game, the Decoder's camera, and what a scan opened.
const BUSY_PATHS = [/^\/(g|c|found|present)\//, /^\/(play|decoder|together)(\/|$)/, /^\/(words|snowflake|connections|order)\/./]
export const busyPath = (pathname: string) => BUSY_PATHS.some((p) => p.test(pathname))

const KEY = 'xmas.autoReload'
type Store = Pick<Storage, 'getItem' | 'setItem'>

export function loadTried(store: () => Store = () => sessionStorage): Tried | null {
  try {
    return JSON.parse(store().getItem(KEY) ?? '{}') as Tried
  } catch {
    return null
  }
}

/** Remembers a reload about to happen; false when it can't, and so must not happen. */
export function saveTried(tried: Tried, store: () => Store = () => sessionStorage): boolean {
  try {
    store().setItem(KEY, JSON.stringify(tried))
    return true
  } catch {
    return false
  }
}
