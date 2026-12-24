// Which sound a change of the TV's screen gets. A "look" is what is on the screen:
// its key, the sound a change to that key gets, and the counts of what players have
// done, so that one answer of the server's makes at most one sound.
import type { TvFinale } from './api'

export type Sound = 'chime' | 'happy' | 'buzz' | 'press'

export interface Look {
  key: string
  /** Null: arriving here is silent. */
  sound: Sound | null
  /** The wrong answer on show; a new one buzzes. */
  wrong?: string
  /** Solves and the like: one going up is happy. */
  good?: Record<string, number>
  /** Players checking in or answering: one going up blips. */
  taps?: Record<string, number>
}

/** `repair`, `story`: what show.ts has on the screen. */
export function look(finale: TvFinale, repair?: string, story?: string): Look {
  const good: Record<string, number> = {}
  const taps: Record<string, number> = {}
  let wrong: string | undefined
  const restore = 'restore' in finale ? finale.restore : undefined
  if (restore?.systems) good.systems = restore.systems.filter((r) => r.ok).length
  let data: any
  if (finale.screen === 'game') {
    const { title } = finale
    data = finale.data ?? {}
    good[`solved:${title}`] = finale.solved ? 1 : 0
    if (data.puzzles) good[`puzzles:${title}`] = data.puzzles.filter((p: any) => p.solved).length
    if (finale.kind === 'scan-order') good[`right:${title}`] = data.right ?? 0
    if (data.jeer) wrong = `${title}:${data.jeer.n}`
    if (data.last?.result === 'wrong') wrong = `${title}:${data.tries}:${data.last.name}`
    if (data.late) wrong = `${title}:late:${data.tries}`
    const players: any[] | undefined = finale.ready?.players ?? data.players
    if (players) taps[`${title}:${data.number}:${data.phase}:${data.tries}`] = players.filter((p) => p.here || p.in || p.ready || p.answered).length
  }
  const at = (key: string, sound: Sound | null = 'chime'): Look => ({ key, sound, wrong, good, taps })

  if (repair) return at(`repair:${repair}`, 'happy')
  if (finale.screen === 'picture') return at(`picture:${finale.picture.gameId}:${finale.picture.symbol}:${finale.picture.v}`)
  if (story && (finale.screen !== 'test' || finale.phase !== 'result')) return at(`story:${story}`, 'happy')
  if (finale.screen === 'test') {
    if (finale.phase === 'noresponse') return at('test:noresponse', 'buzz')
    // Each press played has its own sound (TestPlay).
    if (finale.phase === 'playing') return at(`test:playing:${finale.run}`, finale.pressed.length ? null : 'chime')
    return at(`test:${finale.phase}`)
  }
  // The ending's later scenes sound for themselves (Ending).
  if (restore?.percent === 100 && (finale.screen !== 'game' || finale.ending)) return at('ending')
  if (finale.screen !== 'game') return at(finale.screen)
  const puzzles = data.puzzles?.map((p: any) => `${p.locked ? 'L' : ''}${p.hints?.length ?? 0}`).join() ?? ''
  const key = ['game', finale.kind, finale.title, finale.over, !!finale.ready, data.number, data.phase, data.hints?.length, puzzles].join(':')
  return at(key, data.phase === 'found' ? 'happy' : 'chime')
}

const more = (before: Record<string, number> = {}, after: Record<string, number> = {}) =>
  Object.keys(after).some((name) => name in before && after[name] > before[name])

/** The sound for this answer, and what to remember. Nothing for the first screen. */
export function cue(before: Look | null, next: Look): { sound: Sound | null; seen: Look } {
  if (!before) return { sound: null, seen: next }
  // What is not on this screen (a picture, a test) is remembered for when it is again.
  const seen = { ...next, wrong: next.wrong ?? before.wrong, good: { ...before.good, ...next.good }, taps: { ...before.taps, ...next.taps } }
  const sound =
    next.wrong && next.wrong !== before.wrong ? 'buzz'
    : more(before.good, next.good) ? 'happy'
    : next.key !== before.key ? next.sound
    : more(before.taps, next.taps) ? 'press'
    : null
  return { sound, seen }
}
