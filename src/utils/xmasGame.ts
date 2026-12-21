// Rules of the game engine: when a clue is unlocked, and for whom.
import { formatInTimeZone, fromZonedTime } from 'date-fns-tz'
import type { XmasClue, XmasFind, XmasGameSettings, XmasPresent } from '../repositories/interfaces'
import { xmasDayStart } from './xmasDay'

const ZONE = 'America/New_York'

export const XMAS_GAME_DEFAULTS: XmasGameSettings = {
  startPercent: 80,
  shareFrom: '2026-12-23',
  shareDelayMinutes: 7,
}

/** Shown where the admin has not entered a text yet. */
export const PLACEHOLDER_TEXT = '[Clue to come]'

/** Case, spaces and punctuation don't count; '#' does, for note letters. */
export const normalizeAnswer = (answer: string) => answer.toLowerCase().replace(/[^\p{L}\p{N}#]/gu, '')

/** A step's right answers, stored one per line. The first is the one solvers are shown. */
export const stepAnswers = (stored: string | null): string[] => stored?.split('\n') ?? []

// The wait after wrong answers to a step's question: the first is after the
// FREE_ANSWERS'th wrong one, and the last repeats.
const FREE_ANSWERS = 3
const ANSWER_WAIT_SECONDS = [15, 30, 30, 60]
/** This long after the player's last answer the count starts over. */
const ANSWER_RESET_SECONDS = 5 * 60

/**
 * When a player's wait on a step ends, or null when they may answer. `attempts`
 * are that player's stored answers to that step, oldest first. A wrong answer
 * given before counts once, and one stamped after `now` (a dev clock set back) not at all.
 */
export function answerWaitEnds(attempts: { answer: string; createdAt: string }[], stored: string | null, now: Date): string | null {
  const right = new Set(stepAnswers(stored).map(normalizeAnswer))
  const wrong = new Set<string>()
  let last = -Infinity
  let until = 0
  for (const attempt of attempts) {
    const at = Date.parse(attempt.createdAt)
    if (at > now.getTime()) continue
    if (at - last >= ANSWER_RESET_SECONDS * 1000) wrong.clear()
    last = at
    const given = normalizeAnswer(attempt.answer)
    if (!given || right.has(given) || wrong.has(given)) continue
    wrong.add(given)
    const over = wrong.size - FREE_ANSWERS
    if (over >= 0) until = at + ANSWER_WAIT_SECONDS[Math.min(over, ANSWER_WAIT_SECONDS.length - 1)] * 1000
  }
  return until > now.getTime() ? new Date(until).toISOString() : null
}

export function isReleased(releaseAt: string | null, now: Date): boolean {
  return releaseAt === null || releaseAt <= formatInTimeZone(now, ZONE, "yyyy-MM-dd'T'HH:mm")
}

/**
 * Whether something solved at these times is by now shared with the whole family:
 * from the share date on, a delay after the solve (or after the date began).
 */
export function isShared(solvedAt: string[], settings: XmasGameSettings, now: Date): boolean {
  return sharedAt(solvedAt, settings, now) !== null
}

/** When the first of these solves became the whole family's, or null if none has yet. */
export function sharedAt(solvedAt: string[], settings: XmasGameSettings, now: Date): string | null {
  const from = xmasDayStart(settings.shareFrom)
  const delay = settings.shareDelayMinutes * 60_000
  const times = solvedAt.map((at) => Math.max(Date.parse(at), Date.parse(from)) + delay).filter((t) => t <= now.getTime())
  return times.length ? new Date(Math.min(...times)).toISOString() : null
}

/** The earliest of some ISO times, ignoring missing ones. */
export const earliest = (...times: (string | null | undefined)[]): string | null =>
  times.filter((t): t is string => !!t).sort()[0] ?? null

/** An Eastern 'YYYY-MM-DDTHH:mm' as ISO 8601 UTC. */
export const easternTime = (local: string): string => fromZonedTime(local, ZONE).toISOString()

/** A gift that counts: under the tree. */
export const counts = (p: XmasPresent): boolean => p.underTree

/** Whether this player has registered the gift: scanned it, or it is opened, which counts for everyone. */
export const hasGift = (p: XmasPresent, userId: number): boolean => p.opened || p.scans.some((s) => s.userId === userId)

/** The share of the gifts under the tree the family has registered. No other gift is counted. */
export function progress(presents: XmasPresent[], family: number[]) {
  const found = (p: XmasPresent) => p.failsafe || family.some((id) => hasGift(p, id))
  const counted = presents.filter(counts)
  const count = counted.filter(found).length
  return { found: count, total: counted.length, percent: counted.length ? Math.floor((100 * count) / counted.length) : 0 }
}

/**
 * How many gifts under the tree this player has (see hasGift). A box ID unlock
 * for the family is no one's scan.
 */
export const scannedCount = (presents: XmasPresent[], userId: number): number =>
  presents.filter((p) => counts(p) && hasGift(p, userId)).length

export interface ClueWorld {
  clues: XmasClue[]
  finds: XmasFind[]
  presents: XmasPresent[]
  settings: XmasGameSettings
  family: number[]
  started: boolean
  now: Date
  /** Who has solved which story puzzle. */
  mysterySolves: { mysteryId: number; userId: number; solvedAt?: string }[]
}

/** Who "everyone" is: the family players, never the admin. */
export const everyonePlayers = (family: number[]) => family.filter((id) => id !== 1)

/** Whether a step or a present's clue is still closed to this player, for want of a story puzzle. */
export function isWaiting(world: ClueWorld, clue: XmasClue, userId: number): boolean {
  if (clue.opensAfterLost) return true
  const after = clue.opensAfter
  if (!after) return false
  const needed = after.everyone ? everyonePlayers(world.family) : [userId]
  return !needed.length || !needed.every((id) => world.mysterySolves.some((s) => s.mysteryId === after.id && s.userId === id))
}

/** 'unlocked': the player sees it. 'answer': a step open to answer. null: nothing to show. */
export function clueState(world: ClueWorld, clue: XmasClue, userId: number): 'unlocked' | 'answer' | null {
  // A present's clue with texts for some players only has nothing for the rest.
  if (clue.kind === 'gift' && !clue.text && clue.texts.length && !clue.texts.some((t) => t.userId === userId)) return null
  const finds = world.finds.filter((f) => f.clueId === clue.id)
  // The admin's unlock beats every lock.
  if (finds.some((f) => f.userId === userId && f.source === 'admin')) return 'unlocked'
  if (!isReleased(clue.releaseAt, world.now)) return null
  if (clue.needsStart && !world.started) return null
  if (clue.kind === 'timed') return 'unlocked'

  const solves =
    clue.kind === 'gift'
      ? (world.presents.find((p) => p.giftId === clue.giftId)?.scans ?? []).map((s) => ({ userId: s.userId, at: s.scannedAt }))
      : finds.filter((f) => f.source !== 'admin').map((f) => ({ userId: f.userId, at: f.createdAt }))
  const family = solves.filter((s) => world.family.includes(s.userId))
  // A present's clue waits for the story puzzle even for who scanned it.
  if (clue.kind === 'gift' && isWaiting(world, clue, userId)) return null
  // Once every player has solved it, it is everyone's: no scan of the box needed.
  if (clue.kind === 'gift' && clue.opensAfter?.everyone) return 'unlocked'
  if (solves.some((s) => s.userId === userId)) return 'unlocked'
  // Before their own story puzzle solve, not even the family's share shows it.
  if (isWaiting(world, clue, userId)) return null
  if (isShared(family.map((s) => s.at), world.settings, world.now)) return 'unlocked'
  if (clue.kind !== 'step') return null
  const required = world.clues.find((c) => c.id === clue.requiresId)
  // Requirements can't loop: saving refuses one.
  return !required || clueState(world, required, userId) === 'unlocked' ? 'answer' : null
}
