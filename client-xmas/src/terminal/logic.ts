import type { GameBest, Puzzle } from './api'

export interface Message {
  from: string
  text: string
  rogue: boolean
}

const ELF_LINES = [
  'Nice work, everyone. Keep going.',
  'I am still here. We can do this together.',
  'Every gift you register helps.',
  'Look out for each other. Teamwork counts.',
  'You are doing great. Christmas is coming.',
]
const RESTORED_LINES = ['All systems restored. Thank you, everyone.', 'We did it. Merry Christmas!']

/** The `n`th message: Rudy and the good AI take turns, when Rudy has lines. */
export function messageAt(n: number, goodAiName: string, rudy: string[], restored: boolean): Message {
  const elf = restored ? RESTORED_LINES : ELF_LINES
  if (rudy.length && n % 2 === 0) return { from: 'Rudy', text: rudy[(n / 2) % rudy.length], rogue: true }
  return { from: goodAiName, text: elf[(rudy.length ? (n - 1) / 2 : n) % elf.length], rogue: false }
}

export function puzzleName({ kind, part }: Partial<Puzzle> & Pick<Puzzle, 'kind' | 'part'>): string {
  if (kind === 'word') return 'Password'
  if (kind === 'snowflake') return 'Snowflake'
  return part ? `Connections ${part}` : 'Connections'
}

const counted = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`

/** Beside a best solver's name; no hints or retries go unsaid. */
export function bestDetail(kind: GameBest['kind'], { count, hints, retries }: GameBest['best'][number]): string {
  const main =
    kind === 'word'
      ? counted(count, 'guess', 'guesses')
      : kind === 'connections'
        ? count === 0
          ? 'no mistakes'
          : `${count} wrong`
        : counted(count, 'point')
  return [main, hints && counted(hints, 'hint'), retries && counted(retries, 'retry', 'retries')].filter(Boolean).join(', ')
}

export const wrongTries = (n: number) => (n ? counted(n, 'wrong try', 'wrong tries') : '')

const ZONE = 'America/New_York'
const clock = new Intl.DateTimeFormat('en-US', { timeZone: ZONE, hour: 'numeric', minute: '2-digit' })
const weekday = new Intl.DateTimeFormat('en-US', { timeZone: ZONE, weekday: 'short' })
const monthDay = new Intl.DateTimeFormat('en-US', { timeZone: ZONE, month: 'short', day: 'numeric' })
// As YYYY-MM-DD.
const isoDay = new Intl.DateTimeFormat('en-CA', { timeZone: ZONE, year: 'numeric', month: '2-digit', day: '2-digit' })

// Some versions put a narrow no-break space before AM and PM.
export const solveClock = (at: string) => clock.format(new Date(at)).replace(/\s/g, ' ')

/** "Sat 7:12 AM", with the date once it is more than 6 days before `today`. */
export function solveWhen(at: string, today: string): string {
  const date = new Date(at)
  const days = (Date.parse(today) - Date.parse(isoDay.format(date))) / 86_400_000
  const day = days > 6 ? `${weekday.format(date)}, ${monthDay.format(date)},` : weekday.format(date)
  return `${day} ${solveClock(at)}`
}

export const countdownWords = (daysLeft: number) => (daysLeft === 1 ? 'day until Christmas' : 'days until Christmas')

export const STATUS: Record<1 | 2 | 3 | 4, string> = {
  1: 'SYSTEM MALFUNCTION. Gift tracking is broken.',
  2: 'SYSTEM MALFUNCTION. Gift tracking is failing.',
  3: 'SYSTEM HIJACKED.',
  4: 'System restored.',
}

export const PANEL_MS = 20_000
/** How long a screen chosen by hand stays. */
export const HAND_MS = 60_000
/** The longest a paused screen stays. */
export const PAUSE_MS = 15 * 60_000

/** Which screen shows, and when the next turn is due. */
export interface Turns {
  shown: number
  paused: boolean
  until: number
  /** How long this turn was given, for the bar that counts it down. */
  ms: number
}

const lasting = (now: number, ms: number) => ({ until: now + ms, ms })

export const startTurns = (now: number): Turns => ({ shown: 0, paused: false, ...lasting(now, PANEL_MS) })

/** How long the bar takes to fill: the turn's whole time, and none while paused. */
export const barMs = (turns: Turns): number | null => (turns.paused ? null : turns.ms)

const wrap = (n: number, count: number) => ((n % count) + count) % count

/** The time is up, paused or not. */
export const turnEnded = (turns: Turns, count: number, now: number): Turns => ({
  shown: wrap(wrap(turns.shown, count) + 1, count),
  paused: false,
  ...lasting(now, PANEL_MS),
})

/** Previous (-1) or next (1) by hand. A paused screen stays paused. */
export const turnBy = (turns: Turns, step: 1 | -1, count: number, now: number): Turns => ({
  shown: wrap(wrap(turns.shown, count) + step, count),
  paused: turns.paused,
  ...lasting(now, turns.paused ? PAUSE_MS : HAND_MS),
})

export const togglePause = (turns: Turns, now: number): Turns => ({
  shown: turns.shown,
  paused: !turns.paused,
  ...lasting(now, turns.paused ? PANEL_MS : PAUSE_MS),
})

/** The largest value from `min` to `max` that fits; `min` when none does. */
export function largestFit(min: number, max: number, fits: (value: number) => boolean): number {
  if (fits(max)) return max
  let low = min
  let high = max
  for (let i = 0; i < 8; i++) {
    const mid = (low + high) / 2
    if (fits(mid)) low = mid
    else high = mid
  }
  return low
}

/** Text sizes for clues, as parts of the panel's text. */
export const CLUE_SCALES = [1, 0.92, 0.84, 0.75]

/**
 * How many of the newest `count` clues to show, and how big: all of them smaller
 * before any is left out. `cut` when even the newest alone does not fit.
 */
export function fitClues(count: number, fits: (shown: number, scale: number) => boolean) {
  for (let shown = count; shown > 0; shown--) {
    const scale = CLUE_SCALES.find((s) => fits(shown, s))
    if (scale !== undefined) return { shown, scale, cut: false }
  }
  return { shown: Math.min(1, count), scale: CLUE_SCALES[CLUE_SCALES.length - 1], cut: count > 0 }
}
