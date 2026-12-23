// Stage 3 as the whole site shows it (tw-xjg4). Display only: nothing here
// knows about a gift, puzzle or clue.

/** The stage 3 look is on only while the games are: not Pre-launch or Present opening. */
export const takenOver = (live: boolean, stage: number) => live && stage === 3

// The scene never covers what a scan opened, nor a finale game in play.
const NO_SCENE = ['/g/', '/c/', '/found/', '/present/', '/box/', '/play', '/login']
export const sceneAllowed = (pathname: string) => !NO_SCENE.some((p) => pathname.startsWith(p))

const seenKey = (userId: number) => `xmas.takeoverSeen.${userId}`
type Store = Pick<Storage, 'getItem' | 'setItem'>
export const sceneSeen = (userId: number, store: Store = localStorage) => store.getItem(seenKey(userId)) !== null
export const markSceneSeen = (userId: number, store: Store = localStorage) => store.setItem(seenKey(userId), '1')

/** The TV plays the scene when the stage turns to 3 under it, not when it opens on stage 3. */
export const stageTurned = (before: number | undefined, stage: number) => before !== undefined && before < 3 && stage === 3

/** One of the admin's lines, the same one for the same `pick` (0 up to 1). */
export const lineAt = (lines: string[], pick: number): string | undefined => lines[Math.floor(pick * lines.length)]

export const ELF_CUT_OFF = 'Good news, everyone! I have nearly fixed the sys'
export const rudyClaim = (systemName: string) => `${systemName} belongs to me now.`

const TYPE_MS = 60
const BREAK_AT = ELF_CUT_OFF.length * TYPE_MS + 700
const EYE_AT = BREAK_AT + 1500
const RUDY_AT = EYE_AT + 1500
const RUDY_TYPE_MS = 90

export interface Frame {
  step: 'elf' | 'break' | 'eye' | 'rudy' | 'done'
  elf: string
  rudy: string
}

/** The scene `ms` after it began: about 8 seconds, then it waits. */
export function frameAt(ms: number, claim: string): Frame {
  const elf = ELF_CUT_OFF.slice(0, Math.floor(ms / TYPE_MS))
  if (ms < BREAK_AT) return { step: 'elf', elf, rudy: '' }
  if (ms < EYE_AT) return { step: 'break', elf, rudy: '' }
  if (ms < RUDY_AT) return { step: 'eye', elf, rudy: '' }
  const rudy = claim.slice(0, Math.floor((ms - RUDY_AT) / RUDY_TYPE_MS))
  return { step: rudy === claim ? 'done' : 'rudy', elf, rudy }
}
