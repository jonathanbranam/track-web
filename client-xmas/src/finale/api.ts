import type { Theme } from '../theme'

export type Kind = 'message' | 'roll-call' | 'quiz' | 'how-well' | 'scan-order' | 'scan-together' | 'first-scan' | 'puzzle'

/** The system restore's progress, 0 to 100, and which quarter it is in. */
export interface Restore {
  percent: number
  band: 0 | 1 | 2 | 3
  /** The machine's systems, for a finale that names any. */
  systems?: SystemRow[]
  /** The last words and code: sent only once the system is restored. */
  closing?: string
}

export interface SystemRow {
  id: string
  name: string
  ok: boolean
  /** Not open yet. */
  locked?: boolean
  /** Can only be repaired once everything else is. */
  last?: boolean
  gives: string | null
  /** Rudy's line: repairing this gets a story screen. */
  rudy?: string
  /** What the phone says of it while it is not repaired. */
  note?: string
  /** On the TV: its card is on the screen too. */
  onCard?: boolean
}

export interface TvRestore extends Restore {
  elfName: string
  elf: string
  rudy: string
  /** Whose turn it is to react to the latest solve. */
  reacts: 'elf' | 'rudy'
  /** The title of the last thing solved. */
  last: string | null
}

/** What the TV is told of the finale (src/routes/xmasFinalePlay.ts). */
export interface TvPicture {
  gameId: number
  symbol: string
  /** Percent of the screen's width. */
  width: number
  /** Changes when the file does. */
  v: string
}

/** The repair animation of a puzzle solved (show.ts). */
export interface TvRepair extends TvPicture {
  /** When it was solved: a solve after a start-over is another one. */
  at: string
  /** Cut short from the Remote. */
  cut?: boolean
}

/** The bar of the player who has the TV: what was left of `of` when sent. */
export interface TvHoldBar {
  at: string
  ms: number
  of: number
}

export type TvFinale = { repairs?: TvRepair[]; hold?: TvHoldBar; restored?: boolean } & (
  | { screen: 'board' }
  | { screen: 'picture'; picture: TvPicture }
  // The test mode: the entry played on the machine, then NO RESPONSE, or the
  // self-test (`lit`: after a played entry) and a result that has no picture.
  | { screen: 'test'; phase: 'playing'; run: string; pressed: TestButton[]; systems: MachineSystem[] }
  | { screen: 'test'; phase: 'noresponse'; systems: MachineSystem[]; line?: string }
  | { screen: 'test'; phase: 'running'; lit?: boolean }
  | { screen: 'test'; phase: 'result'; text?: string }
  | { screen: 'begun' | 'restore'; restore: TvRestore }
  // `over`: ended early, and `data` is then an OverData.
  // `ready`: getting ready, and `data` is then null.
  // No `restore`: a game just for fun, shown by itself.
  | { screen: 'game'; kind: Kind; title: string; solved: boolean; over: boolean; data: unknown; restore?: TvRestore; ending?: boolean; ready?: TvReady }
)

export interface TvReady {
  /** For the kinds that ask questions. */
  questions: number | null
  players: { name: string; ready: boolean }[]
}

/** The Terminal's answer while the finale has the screen. */
export interface TvScreen {
  theme: Theme
  stage: 1 | 2 | 3 | 4
  systemName: string
  finale: TvFinale
}

/** What this player's phone can do now. */
/** A system as the machine draws it. */
export type MachineSystem = Pick<SystemRow, 'name' | 'ok' | 'locked'>

/** The machine's service panel, once there is one, and how far a test is. */
export interface TestPanel {
  /** The system it belongs to, where it has one. */
  system?: string
  /** A right one has the TV. */
  up: boolean
  /** The TV has not shown how it went. */
  playing?: boolean
  /** NO RESPONSE is still up. */
  wait?: boolean
}

/** A picture reached, which a phone may put on the TV. */
export interface PhonePicture {
  gameId: number
  symbol: string
  system?: string
  shown: boolean
}

/** One thing shown so far (src/utils/xmasStoryLog.ts). */
export interface LogEntry {
  id: string
  kind: 'story' | 'clue' | 'hint' | 'gives' | 'rudy'
  title?: string
  symbol?: string
  text: string
}

/** This player's own present, once the TV's closing screen is up. */
export interface FinalePresent {
  boxId: string
  paper: string | null
  text: string
}

/** Who has the TV's switch, while that binds this player (src/utils/xmasTvHold.ts). */
export interface PhoneHold {
  mine: boolean
  by: string
  /** Only of one's own: others may take it now. */
  open: boolean
  seconds: number
  /** The system on the TV; none for the machine. */
  showing?: string
}

/**
 * `repairing`: no answer or self-test is taken until the TV is done. `closed`:
 * the finale is over, and the phone has nothing to do with the TV any more. A
 * game with no `restore` is just for fun, and has none of these.
 */
export type PlayView = { log?: LogEntry[]; presents?: FinalePresent[]; hold?: PhoneHold; repairing?: boolean; closed?: boolean } & (
  | { screen: 'watch'; restore: Restore; test?: TestPanel; pictures?: PhonePicture[]; tvWaiting?: boolean }
  | { screen: 'game'; restore?: Restore; test?: TestPanel; pictures?: PhonePicture[]; tvWaiting?: boolean; gameId: number; run: string; step: number; kind: Kind; title: string; solved: boolean; over: boolean; data: unknown; ready?: { me: boolean } }
  )

/** Null when there is no such page: the finale is off, or the caller doesn't play. */
export async function getPlay(): Promise<PlayView | null> {
  const res = await fetch('/api/xmas/play', { credentials: 'include', signal: AbortSignal.timeout(8000) })
  if (res.status === 404) return null
  if (!res.ok) throw new Error(`Request failed (${res.status})`)
  return (await res.json()) as PlayView
}

/** What the server says when it will not: a repair is on the TV. */
export async function sendAction(view: Extract<PlayView, { screen: 'game' }>, value: string): Promise<string | undefined> {
  const { gameId, run, step } = view
  const res = await fetch('/api/xmas/play', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ gameId, run, step, value }),
    signal: AbortSignal.timeout(8000),
  })
  if (res.status === 409) return ((await res.json()) as { error: string }).error
  // 404: the finale was switched off, which the next poll finds.
  if (!res.ok && res.status !== 404) throw new Error(`Request failed (${res.status})`)
}

/** What the server says when it will not: the TV is busy, or another player has it. */
export async function sendPictureChoice(body: { gameId: number; symbol: string } | { off: true }): Promise<string | undefined> {
  const res = await fetch('/api/xmas/play/picture', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(8000),
  })
  if (res.status === 409) return ((await res.json()) as { error: string }).error
  // 404: gone since the page was shown, which the next poll finds.
  if (!res.ok && res.status !== 404) throw new Error(`Request failed (${res.status})`)
}

export type TestButton = 'left' | 'right' | 'start' | 'coin'

/** `busy`: one was already playing. `out`: milliseconds until the TV shows how this one went. */
export interface TestSent {
  wrong: boolean
  busy?: boolean
  out?: number
  /** Why it would not take it: nothing was run. */
  refused?: string
}

export async function sendTest(body: { pressed: TestButton[] } | { again: true } | { off: true }): Promise<TestSent> {
  const res = await fetch('/api/xmas/play/test', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(8000),
  })
  if (res.status === 404) return { wrong: false }
  if (res.status === 409) return { wrong: false, refused: ((await res.json()) as { error: string }).error }
  if (!res.ok) throw new Error(`Request failed (${res.status})`)
  return (await res.json()) as TestSent
}

/** What a tag's page is told while the finale is on. */
export type TagScan =
  /** `say`: a memory module scanned before its step. */
  | { counted: false; say?: string }
  | { counted: true; result: 'right' | 'wrong' | 'repeat' | 'found' | 'locked'; game: Extract<PlayView, { screen: 'game' }> | { screen: 'watch' } }

export async function scanTag(publicId: string): Promise<TagScan> {
  const res = await fetch('/api/xmas/play/scan', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ publicId }),
    signal: AbortSignal.timeout(8000),
  })
  // Switched off since the page was asked for.
  if (res.status === 404) return { counted: false }
  if (!res.ok) throw new Error(`Request failed (${res.status})`)
  return (await res.json()) as TagScan
}
