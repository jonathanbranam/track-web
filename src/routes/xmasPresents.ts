// Present opening (openspec/specs/xmas-gifts): look a present up by tag or box ID,
// mark it opened, list one's own and count what is left. The only player routes
// that say anything about a gift, and only for a present unlocked for the viewer:
// in the opening phase every present, earlier one the admin unlocked for them.
import type { Context, Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import type { IXmasRepository, XmasGift } from '../repositories/interfaces'
import type { AppEnv } from '../types'
import { isWaiting } from '../utils/xmasGame'
import { openTogether } from '../utils/xmasOpenTogether'
import { XMAS_EVERYONE, xmasRecipientLabel } from '../utils/xmasStatus'
import { addXmasOpenTogetherRoutes } from './xmasOpenTogether'

const openSchema = z.object({ wholeSet: z.boolean().default(false) })

const waiting = (gift: XmasGift | null) => !!gift && !gift.retired && !gift.openedAt

// What the lists and counts call a present still to open: wrapped up, so that
// ideas not yet bought or wrapped don't inflate them, or unlocked on purpose.
export const toOpen = (gift: XmasGift) =>
  waiting(gift) && (gift.status === 'wrapped' || gift.status === 'under_tree' || gift.unlockedAt !== null)

// All a player is ever told about a present.
const label = ({ boxId, paper, size, recipient }: XmasGift) => ({ boxId: boxId.toUpperCase(), paper, size, recipient })

/** The earlier gifts of its open-after chain, nearest first; retired ones are passed over. */
function openingChain(xmasRepo: IXmasRepository, gift: XmasGift): XmasGift[] {
  const seen = new Set([gift.id])
  const earlier: XmasGift[] = []
  for (let id = gift.openAfter; id != null && !seen.has(id); ) {
    seen.add(id)
    const found = xmasRepo.getGift(id)
    if (found && !found.retired) earlier.push(found)
    id = found?.openAfter ?? null
  }
  return earlier
}

/** The nearest earlier gift of the chain still to be opened. */
const openFirstOf = (xmasRepo: IXmasRepository, gift: XmasGift): XmasGift | null => openingChain(xmasRepo, gift).find(waiting) ?? null

/** Every recipient's name by its lowercase form, those of these gifts too; '' is no recipient. */
function recipientNames(xmasRepo: IXmasRepository, gifts: XmasGift[]) {
  const names = new Map<string, string | null>(xmasRepo.listRecipients().map((n) => [n.toLowerCase(), n]))
  for (const { recipient } of gifts) {
    const key = recipient?.toLowerCase() ?? ''
    if (!names.has(key)) names.set(key, recipient)
  }
  return names
}

// Remaining per person, dogs included, each with their next in the opening order.
export function perPerson(xmasRepo: IXmasRepository) {
  const gifts = xmasRepo.listGifts().filter((g) => !g.retired)
  const chains = new Map(gifts.map((g) => [g.id, openingChain(xmasRepo, g)]))
  // In an order: something comes before it, or it comes before something.
  const ordered = new Set(
    gifts.flatMap((g) => (chains.get(g.id)!.length ? [g.id, ...chains.get(g.id)!.map((e) => e.id)] : []))
  )
  const left = gifts.filter(toOpen)

  const people = [...recipientNames(xmasRepo, left)].map(([key, name]) => {
    const theirs = left.filter((g) => (g.recipient?.toLowerCase() ?? '') === key)
    const [next] = theirs
      .filter((g) => ordered.has(g.id))
      .map((gift) => ({ gift, waitsFor: openFirstOf(xmasRepo, gift), place: chains.get(gift.id)!.length }))
      // One that can be opened now comes first, then the earliest of its chain.
      .sort((x, y) => Number(!!x.waitsFor) - Number(!!y.waitsFor) || x.place - y.place || x.gift.id - y.gift.id)
    return {
      name,
      remaining: theirs.length,
      next: next ? { ...label(next.gift), waitsFor: next.waitsFor && label(next.waitsFor) } : null,
    }
  })
  return { remaining: left.length, people }
}

/** How many of the last opened the Terminal names. */
const JUST_OPENED = 6

/**
 * The Terminal's screens in Present opening, for the whole family to see: whose a
 * present is, its box ID, paper and size, and nothing of what it is.
 */
export function terminalOpening(xmasRepo: IXmasRepository) {
  const gifts = xmasRepo.listGifts().filter((g) => !g.retired)
  const { people } = perPerson(xmasRepo)
  const byId = new Map(gifts.map((g) => [g.id, g]))

  // Each open-together set with more than one still to open, once.
  const seen = new Set<number>()
  const together = gifts.filter(toOpen).flatMap((gift) => {
    if (seen.has(gift.id)) return []
    const set = [gift, ...gift.openWith.flatMap((id) => byId.get(id) ?? []).filter(toOpen)]
    set.forEach((g) => seen.add(g.id))
    if (set.length < 2) return []
    const counts = new Map<string | null, number>()
    for (const { recipient } of set) counts.set(recipient, (counts.get(recipient) ?? 0) + 1)
    return [[...counts].map(([name, count]) => ({ name, count })).sort((x, y) => y.count - x.count || (x.name ?? '').localeCompare(y.name ?? ''))]
  })

  const opened = gifts.filter((g) => g.openedAt !== null)
  const shown = ({ boxId, paper, size, recipient }: XmasGift) => ({ name: recipient, boxId: boxId.toUpperCase(), paper, size })
  return {
    opened: opened.length,
    people: people.map(({ name, remaining }) => ({ name, left: remaining })),
    next: people.flatMap(({ next }) =>
      next
        ? [{ name: next.recipient, boxId: next.boxId, paper: next.paper, size: next.size, waitsFor: next.waitsFor && { boxId: next.waitsFor.boxId, name: next.waitsFor.recipient } }]
        : []
    ),
    together,
    latest: opened
      .sort((x, y) => y.openedAt!.localeCompare(x.openedAt!) || y.id - x.id)
      .slice(0, JUST_OPENED)
      .map(shown),
  }
}

export function addXmasPresentRoutes(
  router: Hono<AppEnv>,
  xmasRepo: IXmasRepository,
  viewedPlayer: (c: Context<AppEnv>) => number | null | undefined
) {
  const isOpening = () => xmasRepo.getSystemSettings().phase === 'opening'

  /** The name a family member's presents are under, in lowercase. */
  const recipientName = (userId: number) => {
    const name = userId === 1 ? 'Dad' : xmasRepo.listFamily()?.find((p) => p.userId === userId)?.name
    return name ? xmasRecipientLabel(name, null).toLowerCase() : undefined
  }

  /** Whether a gift is for this family member: recipients are kept as names, and Everyone is for all. */
  const isFor = (userId: number) => {
    const mine = recipientName(userId)
    return (gift: XmasGift) =>
      gift.recipient === XMAS_EVERYONE || (!!gift.recipient && gift.recipient.toLowerCase() === mine)
  }

  /**
   * The gifts whose present's clue opens after a story puzzle this player has
   * solved (all the players, for a clue that waits for everyone), by gift ID,
   * with that puzzle's ID. Computed from the solves, so nothing is stored.
   */
  const solvedGifts = (userId: number): Map<number, number> => {
    const solves = xmasRepo.mysteries.listSolves()
    const world = {
      family: (xmasRepo.listFamily() ?? []).map((p) => p.userId),
      solved: ({ id }: { id: number }, player: number) => solves.some((s) => s.mysteryId === id && s.userId === player),
    }
    return new Map(
      xmasRepo.game.listClues().flatMap((clue) =>
        clue.kind === 'gift' && clue.giftId !== null && clue.opensAfter?.type === 'mystery' && !isWaiting(world, clue, userId)
          ? [[clue.giftId, clue.opensAfter.id] as const]
          : []
      )
    )
  }

  /** Whether this present was unlocked for this viewer before Present opening: by the admin, or by their solve. */
  const unlockedEarly = (gift: XmasGift, userId: number): boolean =>
    isFor(userId)(gift) && (gift.unlockedAt !== null || solvedGifts(userId).has(gift.id))

  // The one place that decides whether this viewer may see and open this present.
  const presentUnlocked = (gift: XmasGift, userId: number): boolean => isOpening() || unlockedEarly(gift, userId)

  // A retired gift is not a present. A missing and a locked one answer alike.
  const unlockedPresent = (gift: XmasGift | null, userId: number) =>
    gift && !gift.retired && presentUnlocked(gift, userId) ? gift : null

  /** The family member a request is about (the admin too); else the refusal. */
  const viewer = (c: Context<AppEnv>) => {
    const viewed = viewedPlayer(c)
    if (viewed === null) return { refused: c.json({ error: 'No such player' }, 404) }
    const userId = viewed ?? c.get('userId')
    if (userId !== 1 && !xmasRepo.listFamily()?.some((p) => p.userId === userId)) {
      return { refused: c.json({ error: 'Only the family can open presents' }, 403) }
    }
    return { userId, viewingAs: viewed !== undefined }
  }

  addXmasOpenTogetherRoutes(router, xmasRepo, viewer)

  /** The gifts of its open-together set still to be opened, without itself. */
  const mates = (gift: XmasGift) => gift.openWith.map((id) => xmasRepo.getGift(id)!).filter(waiting)

  const chain = (gift: XmasGift) => openingChain(xmasRepo, gift)
  const before = (gift: XmasGift) => openFirstOf(xmasRepo, gift)

  /** A warning's presents: those locked for this viewer are one unnamed "another present" (null). */
  const warn = (gifts: XmasGift[], userId: number) => {
    const shown = gifts.filter((g) => presentUnlocked(g, userId))
    return shown.length < gifts.length ? [...shown.map(label), null] : shown.map(label)
  }

  const present = (gift: XmasGift, userId: number) => {
    const openWith = gift.openedAt ? [] : mates(gift)
    // The set may be opened in one go, so what any of it waits for is warned of.
    const set = gift.openedAt ? [] : [gift, ...openWith]
    const openFirst = new Map<number, XmasGift>()
    for (const member of set) {
      const earlier = before(member)
      if (earlier && !set.some((g) => g.id === earlier.id)) openFirst.set(earlier.id, earlier)
    }
    return {
      ...label(gift),
      opened: gift.openedAt !== null,
      openFirst: warn([...openFirst.values()], userId),
      openWith: warn(openWith, userId),
      ...(openTogether(xmasRepo).offered(gift) && { canBegin: true }),
    }
  }

  /** The first gift of its open-after chain, retired or not: what names the chain as a whole. */
  const chainStart = (gift: XmasGift): XmasGift => {
    const seen = new Set([gift.id])
    let start = gift
    for (let id = gift.openAfter; id != null && !seen.has(id); ) {
      seen.add(id)
      const found = xmasRepo.getGift(id)
      if (!found) break
      start = found
      id = found.openAfter
    }
    return start
  }

  const byBox = (x: XmasGift, y: XmasGift) =>
    (x.paper ?? '').localeCompare(y.paper ?? '') || x.boxId.toUpperCase().localeCompare(y.boxId.toUpperCase())

  /** How many of this present's open-together set are unopened, by person; null once it is alone or any is locked. */
  const together = (gift: XmasGift, userId: number) => {
    const set = [gift, ...mates(gift)]
    if (set.length < 2 || !set.every((g) => presentUnlocked(g, userId))) return null
    const counts = new Map<string, number>()
    for (const { recipient } of set) {
      const name = recipient ?? 'No name'
      counts.set(name, (counts.get(name) ?? 0) + 1)
    }
    return [...counts].map(([name, count]) => ({ name, count })).sort((x, y) => y.count - x.count || x.name.localeCompare(y.name))
  }

  /**
   * The viewer's list: presents in an opening order first, each chain together and
   * lowest number first, then the rest by paper and box ID. A chain holding a
   * present locked for the viewer says nothing of its order.
   */
  const listed = (mine: XmasGift[], all: XmasGift[], userId: number) => {
    const gifts = all.filter((g) => !g.retired)
    const chains = new Map(gifts.map((g) => [g.id, chain(g)]))
    const followed = new Set([...chains.values()].flat().map((g) => g.id))
    const starts = new Map(gifts.map((g) => [g.id, chainStart(g)]))
    const locked = new Set(gifts.filter((g) => !presentUnlocked(g, userId)).map((g) => starts.get(g.id)!.id))
    const inOrder = (g: XmasGift) => (chains.get(g.id)!.length > 0 || followed.has(g.id)) && !locked.has(starts.get(g.id)!.id)
    const number = (g: XmasGift) => chains.get(g.id)!.length + 1

    const sorted = [...mine].sort(byBox)
    const ordered = sorted.filter(inOrder).sort((x, y) => {
      const [a, b] = [starts.get(x.id)!, starts.get(y.id)!]
      // By the chain's first gift, so the groups keep their places as presents are opened.
      return byBox(a, b) || a.id - b.id || number(x) - number(y)
    })
    const groups = [...new Set(ordered.map((g) => starts.get(g.id)!.id))]
    return [...ordered, ...sorted.filter((g) => !inOrder(g))].map((g) => {
      const set = together(g, userId)
      return {
        ...label(g),
        ...(inOrder(g) && { order: { group: groups.indexOf(starts.get(g.id)!.id) + 1, number: number(g) } }),
        ...(set && { together: set }),
      }
    })
  }

  /**
   * Everyone else's presents to open, for someone sorting them: present opening
   * only. By recipient, so Everyone's are under Everyone alone, and each person's
   * include what their own solve unlocked, as their own list does.
   */
  const othersLists = (all: XmasGift[], userId: number) => {
    const members = new Set([1, ...(xmasRepo.listFamily() ?? []).map((p) => p.userId)])
    const theirSolves = new Map([...members].map((id) => [recipientName(id), solvedGifts(id)]))
    const left = all.filter(
      (g) => toOpen(g) || (waiting(g) && !!theirSolves.get(g.recipient?.toLowerCase())?.has(g.id))
    )
    const me = recipientName(userId)
    return [...recipientNames(xmasRepo, left)]
      .filter(([key]) => key !== me)
      .sort(([x], [y]) => Number(!x) - Number(!y))
      .flatMap(([key, name]) => {
        const theirs = left.filter((g) => (g.recipient?.toLowerCase() ?? '') === key)
        return theirs.length ? [{ name, presents: listed(theirs, all, userId) }] : []
      })
  }

  // The viewer's own unopened presents and how many the family has left; in present opening everyone else's too.
  router.get('/presents', (c) => {
    const who = viewer(c)
    if (who.refused) return who.refused
    const all = xmasRepo.listGifts()
    const solved = solvedGifts(who.userId)
    // One a solve unlocked is to open whatever its status, as an admin-unlocked one is.
    const mine = all
      .filter((g) => toOpen(g) || (waiting(g) && solved.has(g.id)))
      .filter(isFor(who.userId))
      .filter((g) => presentUnlocked(g, who.userId))
    const own = listed(mine, all, who.userId)
    if (!isOpening()) return c.json({ mine: own, remaining: null })
    return c.json({ mine: own, remaining: all.filter(toOpen).length, others: othersLists(all, who.userId) })
  })

  router.get('/admin/opening', (c) => c.json(perPerson(xmasRepo)))

  const noPresent = (c: Context<AppEnv>) => c.json({ error: 'No such present' }, 404)

  router.get('/presents/tag/:publicId', (c) => {
    const who = viewer(c)
    if (who.refused) return who.refused
    const publicId = c.req.param('publicId')
    // As on a scan, a tag marked Not using says so.
    if (xmasRepo.getTag(publicId)?.retired) return c.json({ error: "This present isn't in use" }, 410)
    const gift = unlockedPresent(xmasRepo.getGiftByPublicId(publicId), who.userId)
    if (gift) return c.json({ present: present(gift, who.userId) })
    const onlyInGame = !xmasRepo.getGiftByPublicId(publicId) && xmasRepo.finale.usesTag(publicId)
    return onlyInGame ? c.json({ error: 'There is nothing here right now', idle: true }, 404) : noPresent(c)
  })

  // A gift on the viewer's My gifts list, by its reference there.
  router.get('/presents/scan/:ref', (c) => {
    const who = viewer(c)
    if (who.refused) return who.refused
    const giftId = xmasRepo.findScanned(who.userId, Number(c.req.param('ref')))
    const gift = giftId === null ? null : unlockedPresent(xmasRepo.getGift(giftId), who.userId)
    return gift ? c.json({ present: present(gift, who.userId) }) : noPresent(c)
  })

  router.get('/presents/box/:boxId', (c) => {
    const who = viewer(c)
    if (who.refused) return who.refused
    const gift = unlockedPresent(xmasRepo.getGiftByBoxId(c.req.param('boxId')), who.userId)
    return gift ? c.json({ present: present(gift, who.userId) }) : noPresent(c)
  })

  router.post(
    '/presents/box/:boxId/open',
    zValidator('json', openSchema, (result, c) => {
      if (!result.success) return c.json({ error: result.error.flatten() }, 422)
    }),
    (c) => {
      const who = viewer(c)
      if (who.refused) return who.refused
      const gift = unlockedPresent(xmasRepo.getGiftByBoxId(c.req.param('boxId')), who.userId)
      if (!gift) return noPresent(c)
      // Viewing as a player answers but records nothing, like a scan.
      if (who.viewingAs) return c.json({ present: present(gift, who.userId), recorded: false })
      const set = c.req.valid('json').wholeSet ? mates(gift).filter((g) => presentUnlocked(g, who.userId)) : []
      xmasRepo.markOpened([gift, ...set].map((g) => g.id), who.userId)
      return c.json({ present: present(xmasRepo.getGift(gift.id)!, who.userId), recorded: true })
    }
  )

  // Puts back a mark made by mistake: this present only, whoever made it.
  router.delete('/presents/box/:boxId/open', (c) => {
    const who = viewer(c)
    if (who.refused) return who.refused
    const gift = unlockedPresent(xmasRepo.getGiftByBoxId(c.req.param('boxId')), who.userId)
    if (!gift) return noPresent(c)
    // Viewing as a player records nothing, as for opening.
    if (who.viewingAs) return c.json({ present: present(gift, who.userId), recorded: false })
    if (gift.openedAt) xmasRepo.clearOpened(gift.id)
    return c.json({ present: present(xmasRepo.getGift(gift.id)!, who.userId), recorded: true })
  })

  return {
    /**
     * Whether a scan of this present leads this viewer to its present page rather than
     * to its clue's message. One a solve unlocked still shows the message.
     */
    showsPresent(scanned: XmasGift, userId: number): boolean {
      const gift = unlockedPresent(scanned, userId)
      return !!gift && (isOpening() || gift.unlockedAt !== null)
    },
    /** The presents this player's solve of a story puzzle gave them, opened ones too, as their pages show them. */
    puzzlePresents(mysteryId: number, userId: number) {
      const solved = solvedGifts(userId)
      return xmasRepo
        .listGifts()
        .filter((g) => !g.retired && solved.get(g.id) === mysteryId && isFor(userId)(g))
        .map((g) => present(g, userId))
    },
  }
}
