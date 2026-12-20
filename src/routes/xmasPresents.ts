// Present opening (openspec/specs/xmas-gifts): look a present up by tag or box ID,
// mark it opened, list one's own and count what is left. The only player routes
// that say anything about a gift, and only for a present unlocked for the viewer:
// in the opening phase every present, earlier one the admin unlocked for them.
import type { Context, Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import type { IXmasRepository, XmasGift } from '../repositories/interfaces'
import type { AppEnv } from '../types'
import { XMAS_EVERYONE, xmasRecipientLabel } from '../utils/xmasStatus'

const openSchema = z.object({ wholeSet: z.boolean().default(false) })

const waiting = (gift: XmasGift | null) => !!gift && !gift.retired && !gift.openedAt

// What the lists and counts call a present still to open: wrapped up, so that
// ideas not yet bought or wrapped don't inflate them, or unlocked on purpose.
export const toOpen = (gift: XmasGift) =>
  waiting(gift) && (gift.status === 'wrapped' || gift.status === 'under_tree' || gift.unlockedAt !== null)

export function addXmasPresentRoutes(
  router: Hono<AppEnv>,
  xmasRepo: IXmasRepository,
  viewedPlayer: (c: Context<AppEnv>) => number | null | undefined
) {
  const isOpening = () => xmasRepo.getSystemSettings().phase === 'opening'

  /** Whether a gift is for this family member: recipients are kept as names, and Everyone is for all. */
  const isFor = (userId: number) => {
    const name = userId === 1 ? 'Dad' : xmasRepo.listFamily()?.find((p) => p.userId === userId)?.name
    const mine = name && xmasRecipientLabel(name, null).toLowerCase()
    return (gift: XmasGift) =>
      gift.recipient === XMAS_EVERYONE || (!!gift.recipient && gift.recipient.toLowerCase() === mine)
  }

  // The one place that decides whether this viewer may see and open this present.
  const presentUnlocked = (gift: XmasGift, userId: number): boolean =>
    isOpening() || (gift.unlockedAt !== null && isFor(userId)(gift))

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

  // All a player is ever told about a present.
  const label = ({ boxId, paper, size, recipient }: XmasGift) => ({ boxId: boxId.toUpperCase(), paper, size, recipient })

  /** The gifts of its open-together set still to be opened, without itself. */
  const mates = (gift: XmasGift) => gift.openWith.map((id) => xmasRepo.getGift(id)!).filter(waiting)

  /** The earlier gifts of its open-after chain, nearest first; retired ones are passed over. */
  const chain = (gift: XmasGift): XmasGift[] => {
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
  const before = (gift: XmasGift): XmasGift | null => chain(gift).find(waiting) ?? null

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
    }
  }

  // Remaining per person, dogs included, each with their next in the opening order.
  const perPerson = () => {
    const gifts = xmasRepo.listGifts().filter((g) => !g.retired)
    const chains = new Map(gifts.map((g) => [g.id, chain(g)]))
    // In an order: something comes before it, or it comes before something.
    const ordered = new Set(
      gifts.flatMap((g) => (chains.get(g.id)!.length ? [g.id, ...chains.get(g.id)!.map((e) => e.id)] : []))
    )
    const left = gifts.filter(toOpen)

    const names = new Map<string, string | null>(xmasRepo.listRecipients().map((n) => [n.toLowerCase(), n]))
    for (const { recipient } of left) {
      const key = recipient?.toLowerCase() ?? ''
      if (!names.has(key)) names.set(key, recipient)
    }
    const people = [...names].map(([key, name]) => {
      const theirs = left.filter((g) => (g.recipient?.toLowerCase() ?? '') === key)
      const [next] = theirs
        .filter((g) => ordered.has(g.id))
        .map((gift) => ({ gift, waitsFor: before(gift), place: chains.get(gift.id)!.length }))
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

  // The viewer's own unopened presents, and how many the family has left.
  router.get('/presents', (c) => {
    const who = viewer(c)
    if (who.refused) return who.refused
    const gifts = xmasRepo.listGifts().filter(toOpen)
    const mine = gifts
      .filter(isFor(who.userId))
      .filter((g) => presentUnlocked(g, who.userId))
      .map(label)
      .sort((x, y) => (x.paper ?? '').localeCompare(y.paper ?? '') || x.boxId.localeCompare(y.boxId))
    return c.json({ mine, remaining: isOpening() ? gifts.length : null })
  })

  router.get('/admin/opening', (c) => c.json(perPerson()))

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

  return {
    /** Whether a scan of this tag leads this viewer to its present page. */
    showsPresent: (publicId: string, userId: number): boolean => !!unlockedPresent(xmasRepo.getGiftByPublicId(publicId), userId),
  }
}
