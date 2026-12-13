// Present opening (openspec/specs/xmas-gifts): look a present up by tag or box ID
// and mark it opened. The only player routes that say anything about a gift, and
// only for a present unlocked for the viewer.
import type { Context, Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import type { IXmasRepository, XmasGift } from '../repositories/interfaces'
import type { AppEnv } from '../types'

const openSchema = z.object({ wholeSet: z.boolean().default(false) })

export function addXmasPresentRoutes(
  router: Hono<AppEnv>,
  xmasRepo: IXmasRepository,
  viewedPlayer: (c: Context<AppEnv>) => number | null | undefined
) {
  // Whether this viewer may see and open this present. Today: in the opening phase,
  // every present. tw-pw8m (per-gift unlock, recipient Everyone) changes only this.
  const presentUnlocked = (_gift: XmasGift, _userId: number): boolean =>
    xmasRepo.getSystemSettings().phase === 'opening'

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

  const waiting = (gift: XmasGift | null) => !!gift && !gift.retired && !gift.openedAt

  /** The gifts of its open-together set still to be opened, without itself. */
  const mates = (gift: XmasGift) => gift.openWith.map((id) => xmasRepo.getGift(id)!).filter(waiting)

  /** The nearest earlier gift of the chain still to be opened; retired ones are passed over. */
  const before = (gift: XmasGift): XmasGift | null => {
    const seen = new Set([gift.id])
    for (let id = gift.openAfter; id != null && !seen.has(id); ) {
      seen.add(id)
      const earlier = xmasRepo.getGift(id)
      if (waiting(earlier)) return earlier
      id = earlier?.openAfter ?? null
    }
    return null
  }

  const present = (gift: XmasGift) => {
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
      openFirst: [...openFirst.values()].map(label),
      openWith: openWith.map(label),
    }
  }

  const noPresent = (c: Context<AppEnv>) => c.json({ error: 'No such present' }, 404)

  router.get('/presents/tag/:publicId', (c) => {
    const who = viewer(c)
    if (who.refused) return who.refused
    const publicId = c.req.param('publicId')
    // As on a scan, a tag marked Not using says so.
    if (xmasRepo.getTag(publicId)?.retired) return c.json({ error: "This tag isn't in use" }, 410)
    const gift = unlockedPresent(xmasRepo.getGiftByPublicId(publicId), who.userId)
    return gift ? c.json({ present: present(gift) }) : noPresent(c)
  })

  router.get('/presents/box/:boxId', (c) => {
    const who = viewer(c)
    if (who.refused) return who.refused
    const gift = unlockedPresent(xmasRepo.getGiftByBoxId(c.req.param('boxId')), who.userId)
    return gift ? c.json({ present: present(gift) }) : noPresent(c)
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
      if (who.viewingAs) return c.json({ present: present(gift), recorded: false })
      const set = c.req.valid('json').wholeSet ? mates(gift).filter((g) => presentUnlocked(g, who.userId)) : []
      xmasRepo.markOpened([gift, ...set].map((g) => g.id), who.userId)
      return c.json({ present: present(xmasRepo.getGift(gift.id)!), recorded: true })
    }
  )
}
