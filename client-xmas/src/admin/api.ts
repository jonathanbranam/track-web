import type { PresentRef } from '../player/api'
import type { Status } from './logic'

export interface Tag {
  publicId: string
  assigned: boolean
  /** An item of a finale game. */
  game: boolean
  /** On a clue, not a gift. */
  place: boolean
  written: boolean
  retired: boolean
  url: string
}

import type { SystemPage } from '../player/system'

export type { Status }

/** A connected GIFTNET Terminal. ISO 8601 UTC times. */
export interface Terminal {
  id: number
  connectedAt: string
  lastSeenAt: string | null
}

export type Size = 'S' | 'M' | 'L'

export interface Gift {
  id: number
  /** Null while the gift has no tag. */
  publicId: string | null
  boxId: string
  recipient: string | null
  note: string | null
  paper: string | null
  status: Status
  notes: string | null
  retired: boolean
  url: string | null
  /** IDs of the other gifts to open with this one. */
  openWith: number[]
  size: Size | null
  /** ID of the gift to be opened before this one. */
  openAfter: number | null
  openedAt: string | null
  openedBy: number | null
  openedByName: string | null
  /** When it was unlocked for its recipient; null while locked. */
  unlockedAt: string | null
  scans: { userId: number; userName: string; scannedAt: string }[]
}

export interface GiftChanges {
  recipient: string | null
  note: string | null
  paper: string | null
  status: Status
  notes: string | null
  size: Size | null
  openAfter: number | null
  /** Left out: a random one for a new gift, unchanged on an edit. */
  boxId?: string
  /** Save a box ID that is easy to misread as another. */
  allowSimilar?: boolean
}

/** A tag or box ID easily misread for the one typed. */
export interface SimilarId {
  id: string
  what: string
}

/** What may be typed as a box ID, and what saving the one asked about would run into. */
export interface BoxIdCheck {
  allowed: string
  length: number
  similar: SimilarId[]
}

/** What happens to the tag a gift had when it gets another. */
export type OldTag = 'retire' | 'free'

/** The server's "the next tag scanned is for this gift". */
export interface Armed {
  gift: Gift
  oldTag: OldTag
  secondsLeft: number
}

export interface Player {
  name: string
  userId: number
}

/** The 'Branams' group without the admin; groupFound is false when there is no such group. */
export interface Family {
  groupFound: boolean
  players: Player[]
  /** Names a gift can be for. */
  recipients: string[]
}

export type Phase = 'prelaunch' | 'live' | 'opening'

import type { Turn } from '../terminal/api'
import type { Theme } from '../theme'

export interface SystemSettings {
  phase: Phase
  theme: Theme
  decoyNames: string[]
  systemName: string
  goodAiName: string
  stageDates: { failing: string; takeover: string }
  /** Set only by its own switch. */
  restored: boolean
  lines: { 1: string[]; 2: string[]; 3: string[] }
}

export interface WordPlayer {
  userId: number
  name: string
  guesses: number
  solved: boolean
  canPlay: boolean
  hasClue: boolean
}

export interface AdminWord {
  id: number
  date: string
  word: string
  unlock: string | null
  rudyLies: boolean
  used: boolean
  players: WordPlayer[]
}

export interface AdminWords {
  /** The server's xmas date. */
  today: string
  words: AdminWord[]
  customWords: string[]
}

export interface PlayerActivity {
  userId: number
  name: string
  days: { date: string; visits: number; views: number; games: number; guesses: number; solves: number }[]
}

export interface GameSettings {
  startPercent: number
  shareFrom: string
  shareDelayMinutes: number
}

/** What a step waits for; a present's clue takes a story puzzle only. */
export interface ClueRequirement {
  type: 'mystery' | 'word' | 'connections' | 'snowflake'
  id: number
  everyone?: boolean
}

export interface ClueInput {
  kind: 'gift' | 'place' | 'step' | 'timed'
  label: string
  text: string
  prompt: string
  /** Typed steps: every right answer; solvers are shown the first. */
  answers: string[]
  releaseAt: string | null
  /** Typed steps: no answers before this; null is at once. */
  answerFrom: string | null
  needsStart: boolean
  requiresId: number | null
  boxId: string
  tagId: string
  opensBoxId: string
  texts: { userId: number; text: string }[]
  /** Typed steps: left out keeps it, null clears it. */
  opensAfter?: ClueRequirement | null
}

export interface AdminClue {
  id: number
  kind: ClueInput['kind']
  label: string
  text: string | null
  prompt: string | null
  answer: string | null
  answers: string[]
  releaseAt: string | null
  answerFrom: string | null
  needsStart: boolean
  requiresId: number | null
  boxId: string | null
  publicId: string | null
  opensBoxId: string | null
  opensPaper: string | null
  texts: { userId: number; text: string }[]
  used: boolean
  opensAfter: ClueRequirement | null
  /** For a clue that waits for everyone: who has not solved it yet. */
  missing?: { userId: number; name: string }[]
  opensAfterLost: boolean
  opensAfterLabel: string | null
  status: { userId: number; name: string; unlocked: boolean; open: boolean; waiting: boolean; attempts: number }[]
}

export interface AdminGame {
  settings: GameSettings
  progress: { found: number; total: number; percent: number; started: boolean }
  players: Player[]
  clues: AdminClue[]
  opensAfterOptions: (ClueRequirement & { label: string })[]
}

export interface ConnInput {
  releaseDate: string
  needsStart: boolean
  unlock: string
  retryMinutes: number
  groups: { name: string; words: string[] }[]
  brokenWord: string | null
}

export interface AdminConnPuzzle extends Omit<ConnInput, 'unlock'> {
  id: number
  unlock: string | null
  used: boolean
  players: { userId: number; name: string; tries: number; guesses: number; mistakes: number; solved: boolean; canPlay: boolean; hasClue: boolean }[]
}

export interface AdminConnections {
  puzzles: AdminConnPuzzle[]
}

export class ApiError extends Error {
  constructor(public status: number, message: string, public similar?: SimilarId[]) {
    super(message)
  }
}

async function request<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const res = await fetch(`/api/xmas/admin${path}`, {
    method,
    credentials: 'include',
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new ApiError(res.status, typeof data.error === 'string' ? data.error : `Request failed (${res.status})`, data.similar)
  }
  return data as T
}

export interface SkippedGift {
  name: string
  recipient: string | null
}

export interface OpeningPerson {
  /** Null for gifts with no recipient. */
  name: string | null
  remaining: number
  /** Their next in the opening order; null when nothing of theirs is in one. */
  next: (PresentRef & { waitsFor: PresentRef | null }) | null
}

export type EasierPlayers = { players: (Family['players'][number] & { easier: boolean })[] }
export type TypeCodePlayers = { players: (Family['players'][number] & { typeCode: boolean })[] }

export interface AdminSnowflake {
  date: string
  letters: string
  centre: string
  /** The bonus words, clue words among them. */
  words: string[]
  clues: string[]
  /** The score that solves it when there are no bonus words. */
  goal: number | null
  /** What all its words are worth together. */
  points: number
  unlock: string | null
  regularCount: number
  blizzardWords: string[]
  played: boolean
  players: { userId: number; name: string; found: number; regular: number; score: number; solved: boolean; hint: boolean }[]
}

export interface AdminSnowflakes {
  puzzles: AdminSnowflake[]
}

export interface ClueTag {
  publicId: string
  url: string
  written: boolean
  puzzleId: number | null
  puzzleName: string | null
  label: string | null
}

export interface PuzzleTagInput {
  publicId: string
  label: string
  /** What players call it when putting an ordered puzzle in order. */
  name: string
  /** Where a player reads the clue came from; '' for the plain words. */
  from: string
  correct: boolean
  message: string
  used: boolean
}

export interface AdminPuzzleTag extends PuzzleTagInput {
  url: string
  written: boolean
  opens: { userId: number; userName: string; outcome: 'early' | 'right' | 'wrong' | 'found'; openedAt: string }[]
}

export interface TagRequirement {
  type: 'word' | 'connections' | 'snowflake' | 'hunt' | 'tag' | 'mystery'
  id: number
}

export interface TagPuzzleInput {
  opensAfter: TagRequirement | null
  name: string
  /** Eastern 'YYYY-MM-DDTHH:mm'. */
  launchAt: string
  tooEarly: string | null
  /** Players open every tag, then put them in the order listed here. */
  ordered: boolean
  tags: PuzzleTagInput[]
}

export interface TagPuzzle extends Omit<TagPuzzleInput, 'tags'> {
  id: number
  /** The puzzle it waited for was deleted. */
  opensAfterLost: boolean
  opensAfterLabel: string | null
  players: { userId: number; name: string; open: boolean; waiting: boolean }[]
  tags: AdminPuzzleTag[]
}

/** A story puzzle ("mystery" in code; the daily games are the other "puzzles"). */
export type ClueRef = { source: 'word' | 'connections' | 'snowflake' | 'hunt' | 'tag'; id: number }
export type Solution = { type: 'scan' } | { type: 'admin' } | { type: 'tag'; id: number } | { type: 'step'; id: number }

/** When players see "Puzzle N unlocked"; nothing set is never. */
export interface Opening {
  always: boolean
  /** Eastern YYYY-MM-DDTHH:mm. */
  at: string | null
  after: number | null
}

export interface MysteryInput {
  opening: Opening
  name: string
  note: string
  solution: Solution
  clues: ClueRef[]
}

export interface Mystery extends Omit<MysteryInput, 'clues'> {
  id: number
  number: number
  /** The puzzle it opens after was deleted. */
  openingLost: boolean
  /** Null when what solved it has been deleted. */
  solutionLabel: string | null
  clues: (ClueRef & { label: string })[]
  players: { userId: number; name: string; solvedAt: string | null; how: Solution['type'] | null }[]
}

export interface Mysteries {
  puzzles: Mystery[]
  clueOptions: (ClueRef & { label: string })[]
  solutionOptions: { solution: Solution; label: string }[]
}

export interface StepAnswers {
  steps: { id: number; label: string }[]
  players: Player[]
  answers: { clueId: number; step: string; userId: number; name: string; answer: string; at: string; right: boolean }[]
}

export const adminApi = {
  stepAnswers: (query: string) => request<StepAnswers>(`/game/answers${query}`),
  mysteries: () => request<Mysteries>('/mysteries'),
  saveMystery: (id: number | null, puzzle: MysteryInput) =>
    id === null
      ? request<Mysteries & { id: number }>('/mysteries', 'POST', puzzle)
      : request<Mysteries & { id: number }>(`/mysteries/${id}`, 'PUT', puzzle),
  deleteMystery: (id: number) => request<Mysteries>(`/mysteries/${id}`, 'DELETE'),
  markSolved: (id: number, userId: number | 'family') => request<Mysteries>(`/mysteries/${id}/solved`, 'POST', { userId }),
  unmarkSolved: (id: number, userId: number) => request<Mysteries>(`/mysteries/${id}/solved/${userId}`, 'DELETE'),
  clueTags: () => request<{ tags: ClueTag[] }>('/clue-tags'),
  newClueTag: () => request<ClueTag>('/clue-tags', 'POST'),
  createClueTags: (ids: string[]) => request<{ tags: ClueTag[] }>('/clue-tags', 'POST', { ids }),
  clueTagById: (publicId: string) => request<ClueTag>(`/clue-tags/${encodeURIComponent(publicId)}`),
  nextUnwrittenClueTag: () => request<ClueTag>('/clue-tags/next-unwritten', 'POST'),
  markClueTagWritten: (publicId: string) => request<{ ok: boolean }>(`/clue-tags/${encodeURIComponent(publicId)}/written`, 'POST'),
  tagPuzzles: () => request<{ puzzles: TagPuzzle[]; opensAfterOptions: (TagRequirement & { label: string })[] }>('/tag-puzzles'),
  saveTagPuzzle: (id: number | null, puzzle: TagPuzzleInput) =>
    id === null
      ? request<{ puzzles: TagPuzzle[] }>('/tag-puzzles', 'POST', puzzle)
      : request<{ puzzles: TagPuzzle[] }>(`/tag-puzzles/${id}`, 'PUT', puzzle),
  deleteTagPuzzle: (id: number) => request<{ puzzles: TagPuzzle[] }>(`/tag-puzzles/${id}`, 'DELETE'),
  snowflakes: () => request<AdminSnowflakes>('/snowflakes'),
  saveSnowflake: (date: string, body: { letters: string; centre: string; words: string[]; clues: string[]; goal: number | null; unlock: string }) =>
    request<AdminSnowflakes>(`/snowflakes/${date}`, 'PUT', body),
  snowflakePoints: (letters: string, centre: string) =>
    request<{ points: number }>(`/snowflakes/points?${new URLSearchParams({ letters, centre })}`),
  deleteSnowflake: (date: string) => request<AdminSnowflakes>(`/snowflakes/${date}`, 'DELETE'),
  opening: () => request<{ remaining: number; people: OpeningPerson[]; turns: Turn[]; order: string[] }>('/opening'),
  saveTurnOrder: (names: string[]) => request<{ order: string[] }>('/opening/order', 'PUT', { names }),
  connections: () => request<AdminConnections>('/connections'),
  saveConnection: (id: number | null, body: ConnInput) =>
    id === null
      ? request<AdminConnections>('/connections', 'POST', body)
      : request<AdminConnections>(`/connections/${id}`, 'PUT', body),
  deleteConnection: (id: number) => request<AdminConnections>(`/connections/${id}`, 'DELETE'),
  unlockConnection: (id: number, userId: number | 'family', what: 'puzzle' | 'clue') =>
    request<AdminConnections>(`/connections/${id}/unlock`, 'POST', { userId, what }),
  game: () => request<AdminGame>('/game'),
  saveGameSettings: (settings: GameSettings) => request<AdminGame>('/game/settings', 'PUT', settings),
  saveClue: (id: number | null, clue: ClueInput) =>
    id === null ? request<AdminGame>('/game/clues', 'POST', clue) : request<AdminGame>(`/game/clues/${id}`, 'PUT', clue),
  deleteClue: (id: number) => request<AdminGame>(`/game/clues/${id}`, 'DELETE'),
  setClueUsed: (id: number, used: boolean) => request<AdminGame>(`/game/clues/${id}/used`, 'PUT', { used }),
  setWordUsed: (date: string, used: boolean) => request<AdminWords>(`/words/${date}/used`, 'PUT', { used }),
  setConnectionUsed: (id: number, used: boolean) => request<AdminConnections>(`/connections/${id}/used`, 'PUT', { used }),
  unlockClue: (id: number, userId: number | 'family') => request<AdminGame>(`/game/clues/${id}/unlock`, 'POST', { userId }),
  clueTag: (id: number, publicId: string) => request<AdminGame>(`/game/clues/${id}/tag`, 'POST', { publicId }),
  failsafe: (boxId: string) => request<AdminGame & { unlockedClue: string | null }>('/game/failsafe', 'POST', { boxId }),
  words: () => request<AdminWords>('/words'),
  saveWord: (date: string, body: { word: string; unlock: string; rudyLies: boolean }) =>
    request<AdminWords>(`/words/${date}`, 'PUT', body),
  deleteWord: (date: string) => request<AdminWords>(`/words/${date}`, 'DELETE'),
  unlockWord: (date: string, userId: number | 'family', what: 'puzzle' | 'clue') =>
    request<AdminWords>(`/words/${date}/unlock`, 'POST', { userId, what }),
  saveCustomWords: (words: string[]) => request<AdminWords>('/custom-words', 'PUT', { words }),
  activity: () => request<{ players: PlayerActivity[] }>('/activity'),
  // `devToday` comes only from a development server.
  system: () => request<{ settings: SystemSettings; stage: number; devToday?: string | null; devTime?: string }>('/system'),
  setDevToday: (date: string | null, time: string | null = null) =>
    request<{ date: string | null; time: string | null }>('/dev/today', 'PUT', { date, time }),
  saveSystem: (settings: SystemSettings) =>
    request<{ settings: SystemSettings; stage: number }>('/system', 'PUT', settings),
  setPhase: (phase: Phase) => request<{ settings: SystemSettings; stage: number }>('/phase', 'PUT', { phase }),
  terminals: () => request<{ terminals: Terminal[] }>('/terminal'),
  /** Turns this browser into a Terminal and signs it out. */
  connectTerminal: () => request<{ terminals: Terminal[] }>('/terminal', 'POST'),
  /** Lets the screen showing this code be a Terminal. */
  approveTerminal: (code: string) => request<{ approved: true }>('/terminal/approve', 'POST', { code }),
  disconnectTerminal: (id: number) => request<{ terminals: Terminal[] }>(`/terminal/${id}`, 'DELETE'),
  setRestored: (restored: boolean) => request<{ settings: SystemSettings; stage: number }>('/restored', 'PUT', { restored }),
  setTheme: (theme: Theme) => request<{ settings: SystemSettings; stage: number }>('/theme', 'PUT', { theme }),
  previewSystem: (stage: string) => request<SystemPage>(`/system/preview/${encodeURIComponent(stage)}`),
  players: () => request<Family>('/players'),
  typeCode: () => request<TypeCodePlayers>('/type-code'),
  setTypeCode: (userId: number, typeCode: boolean) => request<TypeCodePlayers>(`/type-code/${userId}`, 'PUT', { typeCode }),
  easier: () => request<EasierPlayers>('/easier'),
  setEasier: (userId: number, easier: boolean) => request<EasierPlayers>(`/easier/${userId}`, 'PUT', { easier }),
  calendar: () => request<{ start: string }>('/calendar'),
  saveCalendar: (start: string) => request<{ start: string }>('/calendar', 'PUT', { start }),
  tags: () => request<{ tags: Tag[] }>('/tags'),
  createTags: (count: number) => request<{ tags: Tag[] }>('/tags', 'POST', { count }),
  createChosenTags: (ids: string[]) => request<{ tags: Tag[] }>('/tags', 'POST', { ids }),
  tag: (publicId: string) =>
    request<{ publicId: string; retired: boolean; game?: boolean; gift: Gift | null; place?: { clueId: number; label: string } }>(`/tags/${encodeURIComponent(publicId)}`),
  deleteTag: (publicId: string) =>
    request<{ deleted: boolean }>(`/tags/${encodeURIComponent(publicId)}`, 'DELETE'),
  nextUnwrittenTag: () => request<{ publicId: string; url: string }>('/tags/next-unwritten', 'POST'),
  markWritten: (publicId: string) => request<{ ok: boolean }>(`/tags/${encodeURIComponent(publicId)}/written`, 'POST'),
  deleteBlankTags: () => request<{ deleted: number }>('/tags/delete-blank', 'POST'),
  setRetired: (publicId: string, retired: boolean) =>
    request<{ retired: boolean }>(`/tags/${encodeURIComponent(publicId)}/${retired ? 'retire' : 'unretire'}`, 'POST'),
  gifts: () => request<{ gifts: Gift[] }>('/gifts'),
  papers: () => request<{ papers: string[] }>('/papers'),
  createGift: (publicId: string) => request<{ gift: Gift }>('/gifts', 'POST', { publicId }),
  createUntaggedGift: (changes: GiftChanges) => request<{ gift: Gift }>('/gifts', 'POST', changes),
  gift: (id: number) => request<{ gift: Gift }>(`/gifts/${id}`),
  /** Saves nothing; throws the server's refusal of `typed`. */
  checkBoxId: (typed?: string, giftId?: number) => {
    const query = new URLSearchParams()
    if (typed !== undefined) query.set('boxId', typed)
    if (giftId !== undefined) query.set('giftId', String(giftId))
    return request<BoxIdCheck>(`/box-id?${query}`)
  },
  armed: () => request<{ armed: Armed | null }>('/arm'),
  arm: (id: number, oldTag: OldTag) => request<{ armed: Armed }>(`/gifts/${id}/arm`, 'POST', { oldTag }),
  disarm: () => request<{ armed: null }>('/arm', 'DELETE'),
  linkTag: (id: number, publicId: string, oldTag: OldTag) =>
    request<{ gift: Gift }>(`/gifts/${id}/tag`, 'POST', { publicId, oldTag }),
  setPaper: (id: number, paper: string | null) => request<{ gift: Gift }>(`/gifts/${id}`, 'PATCH', { paper }),
  setStatus: (id: number, status: Status) => request<{ gift: Gift }>(`/gifts/${id}`, 'PATCH', { status }),
  setOpenWith: (id: number, openWith: number[]) => request<{ gift: Gift }>(`/gifts/${id}`, 'PATCH', { openWith }),
  setSize: (id: number, size: Size | null) => request<{ gift: Gift }>(`/gifts/${id}`, 'PATCH', { size }),
  setOpenAfter: (id: number, openAfter: number | null) => request<{ gift: Gift }>(`/gifts/${id}`, 'PATCH', { openAfter }),
  markOpened: (id: number) => request<{ gift: Gift }>(`/gifts/${id}/opened`, 'POST'),
  setUnlocked: (id: number, unlocked: boolean) =>
    request<{ gift: Gift }>(`/gifts/${id}/unlocked`, unlocked ? 'POST' : 'DELETE'),
  clearOpened: (id: number) => request<{ gift: Gift }>(`/gifts/${id}/opened`, 'DELETE'),
  deleteGift: (id: number) => request<{ deleted: boolean }>(`/gifts/${id}`, 'DELETE'),
  importGifts: (gifts: unknown) => request<{ gifts: Gift[]; skipped: SkippedGift[] }>('/gifts/import', 'POST', { gifts }),
  updateGift: (id: number, changes: GiftChanges) =>
    request<{ gift: Gift }>(`/gifts/${id}`, 'PATCH', changes),
  setGiftRetired: (id: number, retired: boolean) =>
    request<{ gift: Gift }>(`/gifts/${id}/${retired ? 'retire' : 'unretire'}`, 'POST'),
}
