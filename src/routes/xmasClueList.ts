// The player's list of every clue received (openspec/specs/xmas-gifts, "Clue
// list"): solved passwords and grids, and unlocked hunt clues.
import type { IXmasRepository, XmasClue } from '../repositories/interfaces'
import { clueState, everyonePlayers, isWaiting, earliest, easternTime, PLACEHOLDER_TEXT, sharedAt, type ClueWorld, stepAnswers } from '../utils/xmasGame'
import { XMAS_CALENDAR_END } from '../utils/xmasCalendar'
import { xmasDate } from '../utils/xmasDay'
import { isTagPuzzleLaunched, tagMessage } from '../utils/xmasTags'
import { gridNamesFor, standingOf } from './xmasConnections'
import { snowStandingOf } from './xmasSnowflake'
import { wordStandingOf } from './xmasWords'

export interface ReceivedClue {
  /** Which kind of thing it came from, and that thing's ID (a Snowflake's date as YYYYMMDD). */
  source: 'word' | 'connections' | 'snowflake' | 'hunt' | 'tag'
  id: number
  label: string
  receivedAt: string
  /** The question of a step the player solved. */
  prompt: string | null
  /** Only for what the player solved: a clue given to them does not give it away. */
  answer: string | null
  /** A solved step: this player's own typed answers, oldest first. */
  tried?: string[]
  text: string | null
  /** The wrapping paper of a box that may now be opened. */
  openBox: string | null
  /** The page it came from. */
  link: string | null
  used: boolean
  isNew: boolean
}

// '2026-12-13' as 'Dec 13'.
export const day = (date: string) =>
  new Date(`${date}T12:00:00Z`).toLocaleDateString('en-US', { timeZone: 'UTC', month: 'short', day: 'numeric' })

/** Newest first. */
export function receivedClues(xmasRepo: IXmasRepository, world: ClueWorld, userId: number): ReceivedClue[] {
  const list = [...words(xmasRepo, userId), ...grids(xmasRepo, world.started, userId), ...snowflakes(xmasRepo, userId), ...hunt(xmasRepo, world, userId), ...tagClues(xmasRepo, world, userId)]
  return list.sort((a, b) => b.receivedAt.localeCompare(a.receivedAt))
}

function words(xmasRepo: IXmasRepository, userId: number): ReceivedClue[] {
  const guesses = xmasRepo.words.listGuesses()
  const seen = xmasRepo.words.listSeen(userId)
  return xmasRepo.words.listWords().flatMap((word): ReceivedClue[] => {
    const s = wordStandingOf(xmasRepo, word, userId, guesses)
    if (s.early || (!s.solved && s.clue === null)) return []
    return [
      {
        source: 'word',
        id: word.id,
        label: `From the password, ${day(word.date)}`,
        receivedAt: s.receivedAt!,
        prompt: null,
        answer: s.solved ? word.word.toUpperCase() : null,
        text: s.clue,
        openBox: null,
        link: `/words/${word.date}`,
        used: word.used,
        isNew: !word.used && s.clue !== null && !seen.some((m) => m.wordId === word.id && m.kind === 'clue'),
      },
    ]
  })
}

function grids(xmasRepo: IXmasRepository, started: boolean, userId: number): ReceivedClue[] {
  const isStarted = () => started
  const names = gridNamesFor(xmasRepo, isStarted, userId)
  const seen = xmasRepo.connections.listSeen(userId)
  return xmasRepo.connections.listPuzzles().flatMap((puzzle): ReceivedClue[] => {
    const s = standingOf(xmasRepo, isStarted, puzzle, userId)
    const solved = s.solvedAt !== null
    if (s.early || (!solved && s.clue === null)) return []
    const part = names.get(puzzle.id)?.part
    return [
      {
        source: 'connections',
        id: puzzle.id,
        label: `From Connections, ${day(puzzle.releaseDate)}${part ? ` (${part})` : ''}`,
        receivedAt: s.receivedAt!,
        prompt: null,
        answer: solved ? puzzle.groups.map((g) => `${g.name}: ${g.words.join(', ')}`).join('\n') : null,
        text: s.clue,
        openBox: null,
        link: `/connections/${puzzle.id}`,
        used: puzzle.used,
        isNew: !puzzle.used && s.clue !== null && !seen.some((m) => m.puzzleId === puzzle.id && m.kind === 'clue'),
      },
    ]
  })
}

export const snowClueId = (date: string) => Number(date.replaceAll('-', ''))
export const snowClueDate = (id: number) => String(id).replace(/^(\d{4})(\d{2})(\d{2})$/, '$1-$2-$3')

function snowflakes(xmasRepo: IXmasRepository, userId: number): ReceivedClue[] {
  const seen = xmasRepo.snowflakes.listSeen(userId)
  return xmasRepo.snowflakes.listPuzzles().flatMap((puzzle): ReceivedClue[] => {
    const s = snowStandingOf(xmasRepo, puzzle, userId)
    const solved = s.solvedAt !== null
    // With no clue words and no unlock text there would be nothing to show.
    if (s.early || (s.clue === null && !(solved && puzzle.words.length))) return []
    return [
      {
        source: 'snowflake',
        id: snowClueId(puzzle.date),
        label: `From Snowflake, ${day(puzzle.date)}`,
        receivedAt: s.receivedAt!,
        prompt: null,
        answer: solved && puzzle.words.length ? puzzle.words.join(', ').toUpperCase() : null,
        text: s.clue,
        openBox: null,
        link: `/snowflake/${puzzle.date}`,
        used: false,
        isNew: s.clue !== null && !seen.some((m) => m.date === puzzle.date && m.kind === 'clue'),
      },
    ]
  })
}

function hunt(xmasRepo: IXmasRepository, world: ClueWorld, userId: number): ReceivedClue[] {
  const seen = xmasRepo.game.listSeen(userId)
  // The player's own numbering of the gifts they registered, as on My gifts.
  const mine = [...xmasRepo.listScanned(userId)].sort((a, b) => a.firstScannedAt.localeCompare(b.firstScannedAt))
  const gifts = new Map(mine.map((g, i) => [xmasRepo.findScanned(userId, g.ref), { ref: g.ref, number: i + 1 }]))
  const calendarStart = xmasRepo.calendar.getStart()
  const today = xmasDate(world.now)
  const elf = xmasRepo.getSystemSettings().goodAiName

  const source = (clue: XmasClue): { label: string; link: string | null } => {
    if (clue.kind === 'gift') {
      const gift = gifts.get(clue.giftId)
      // An everyone clue names its box: not everyone who has it has scanned it.
      const box = clue.opensAfter?.everyone ? xmasRepo.getGift(clue.giftId!)?.boxId.toUpperCase() : undefined
      if (box) return { label: `From box ${box}`, link: gift ? `/found/${gift.ref}` : null }
      return gift ? { label: `From gift ${gift.number}`, link: `/found/${gift.ref}` } : { label: 'From a gift', link: null }
    }
    if (clue.kind === 'place') return { label: 'From a hidden clue', link: null }
    if (clue.kind === 'step') {
      const typed = world.finds.some((f) => f.clueId === clue.id && f.userId === userId && f.source === 'answer')
      return { label: typed ? 'From an answer you typed' : 'From a puzzle step', link: null }
    }
    const date = clue.releaseAt && xmasDate(new Date(easternTime(clue.releaseAt)))
    const onCalendar = !!date && date >= calendarStart && date <= today && date <= XMAS_CALENDAR_END
    return { label: date ? `From ${elf}, ${day(date)}` : `From ${elf}`, link: onCalendar ? `/day/${date}` : null }
  }

  return world.clues.flatMap((clue): ReceivedClue[] => {
    if (clueState(world, clue, userId) !== 'unlocked') return []
    const finds = world.finds.filter((f) => f.clueId === clue.id)
    const solves =
      clue.kind === 'gift'
        ? (world.presents.find((p) => p.giftId === clue.giftId)?.scans ?? []).map((s) => ({ userId: s.userId, at: s.scannedAt }))
        : finds.filter((f) => f.source !== 'admin').map((f) => ({ userId: f.userId, at: f.createdAt }))
    const releaseAt = clue.releaseAt && easternTime(clue.releaseAt)
    // Their own solve or the family's shared one, but not before the clue's time.
    let got =
      clue.kind === 'timed'
        ? releaseAt
        : earliest(
            ...solves.filter((s) => s.userId === userId).map((s) => s.at),
            sharedAt(solves.filter((s) => world.family.includes(s.userId)).map((s) => s.at), world.settings, world.now)
          )
    if (got && releaseAt && got < releaseAt) got = releaseAt
    // A present's clue scanned before its story puzzle was solved arrives at the solve.
    const solvedAt = clue.kind === 'gift' ? world.mysterySolves.find((s) => s.userId === userId && s.mysteryId === clue.opensAfter?.id)?.solvedAt : undefined
    if (got && solvedAt && got < solvedAt) got = solvedAt
    // An everyone clue arrives at the last player's solve, scanned or not.
    if (clue.opensAfter?.everyone && !isWaiting(world, clue, userId)) {
      const needed = everyonePlayers(world.family)
      got = world.mysterySolves
        .filter((s) => s.mysteryId === clue.opensAfter!.id && needed.includes(s.userId))
        .map((s) => s.solvedAt!)
        .sort()
        .at(-1)!
      if (releaseAt && got < releaseAt) got = releaseAt
    }
    const given = finds.find((f) => f.userId === userId && f.source === 'admin')
    const solvedStep = clue.kind === 'step' && finds.some((f) => f.userId === userId && f.source === 'answer')
    const box = world.presents.find((p) => p.giftId === clue.opensGiftId)
    return [
      {
        source: 'hunt',
        id: clue.id,
        ...source(clue),
        receivedAt: earliest(got, given?.createdAt)!,
        prompt: solvedStep ? clue.prompt : null,
        answer: solvedStep ? (stepAnswers(clue.answer)[0] ?? null) : null,
        ...(solvedStep && { tried: xmasRepo.game.listAttempts().filter((a) => a.clueId === clue.id && a.userId === userId).map((a) => a.answer) }),
        text: clue.texts.find((t) => t.userId === userId)?.text ?? clue.text ?? PLACEHOLDER_TEXT,
        openBox: box?.paper ?? null,
        used: clue.used,
        isNew: !clue.used && !seen.some((s) => s.clueId === clue.id && s.state === 'unlocked'),
      },
    ]
  })
}

// A right clue tag: to the player who opened it, and from the share date to the
// family. A wrong one is never here, however often it was opened.
function tagClues(xmasRepo: IXmasRepository, world: ClueWorld, userId: number): ReceivedClue[] {
  const opens = xmasRepo.tags.listOpens().filter((o) => o.outcome === 'right')
  const seen = xmasRepo.tags.listSeen(userId)
  return xmasRepo.tags.listPuzzles().flatMap((puzzle) =>
    // What a player already has stays theirs, whatever the puzzle waits for now.
    isTagPuzzleLaunched(puzzle, world.now)
      ? puzzle.tags.flatMap((tag): ReceivedClue[] => {
          if (!tag.correct) return []
          const solves = opens.filter((o) => o.publicId === tag.publicId)
          const got = earliest(
            ...solves.filter((o) => o.userId === userId).map((o) => o.openedAt),
            sharedAt(solves.filter((o) => world.family.includes(o.userId)).map((o) => o.openedAt), world.settings, world.now)
          )
          if (!got) return []
          return [
            {
              source: 'tag',
              id: tag.id,
              label: tag.from || 'From a hidden clue',
              receivedAt: got,
              prompt: null,
              answer: null,
              text: tagMessage(tag),
              openBox: null,
              link: puzzle.ordered ? `/order/${puzzle.id}` : null,
              used: tag.used,
              isNew: !tag.used && !seen.includes(tag.id),
            },
          ]
        })
      : []
  )
}
