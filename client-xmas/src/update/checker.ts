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
