import { pollWhileVisible } from '../player/poll'
import { decide, loadTried, newRelease, saveTried, type Release } from './logic'

export interface Answer {
  release: Release
  day: string
}

export interface Context {
  admin: boolean
  terminal: boolean
  /** Read when the answer arrives, not when it was asked for. */
  busy: () => boolean
}

interface Options {
  own: Release
  ask: () => Promise<Answer>
  context: () => Context
  showBar: (show: boolean) => void
  reload: () => void
  store?: () => Pick<Storage, 'getItem' | 'setItem'>
}

/** Asks the server and acts on the answer. A failed request changes nothing. */
export function createChecker({ own, ask, context, showBar, reload, store }: Options) {
  // The game day of the first answer: what this page is showing.
  let openedOn: string | undefined
  let dayBefore: string | undefined
  let latest = 0
  return async (moment: boolean) => {
    const request = ++latest
    let answer: Answer
    try {
      answer = await ask()
    } catch {
      return
    }
    if (request !== latest) return
    openedOn ??= answer.day
    const release = newRelease(own, answer.release)
    const { admin, terminal, busy } = context()
    // The TV takes a new day a check later: its board must first have the chance
    // to turn to stage 3 under it and play the takeover scene.
    const turned = answer.day !== openedOn && (!terminal || answer.day === dayBefore)
    dayBefore = answer.day
    const day = turned ? answer.day : null
    const tried = loadTried(store)
    const action = decide({ release, day, tried, admin, terminal, moment, busy: busy() })
    if (action !== 'reload') return showBar(action === 'bar')
    if (saveTried({ release: release ?? tried?.release, day: day ?? tried?.day }, store)) reload()
    else showBar(true)
  }
}

export const TERMINAL_CHECK_MS = 5 * 60_000

/**
 * When to check: at the start and on each return to the page. Only the Terminal,
 * where nobody changes pages, also checks on a timer. Returns how to stop.
 */
export function watchPage(
  check: (moment: boolean) => unknown,
  terminal: boolean,
  page: Parameters<typeof pollWhileVisible>[2] = document
): () => void {
  if (terminal) return pollWhileVisible((shown) => void check(shown), TERMINAL_CHECK_MS, page)
  const shown = () => {
    if (!page.hidden) void check(true)
  }
  page.addEventListener('visibilitychange', shown)
  shown()
  return () => page.removeEventListener('visibilitychange', shown)
}

/** Says whether the player has moved to another page since last asked. */
export function createRouteWatch(first?: string) {
  let before = first
  return (route?: string) => {
    const moved = route !== before
    before = route
    return moved
  }
}
