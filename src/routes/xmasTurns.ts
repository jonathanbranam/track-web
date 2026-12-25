// Whose turn it is in present opening, for the Terminal, the phones and the admin
// (openspec/specs/xmas-gifts, "Whose turn"). Whose a present is, its box ID, paper
// and size, and nothing of what it is. The working out is in ../utils/xmasTurns.
import type { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import type { IXmasRepository, XmasGift } from '../repositories/interfaces'
import type { AppEnv } from '../types'
import { toOpen, XMAS_EVERYONE } from '../utils/xmasStatus'
import { nextTurns, type TurnGift } from '../utils/xmasTurns'

const keyOf = (name: string | null) => name?.toLowerCase() ?? ''

const shown = (g: XmasGift) => ({ name: g.recipient, boxId: g.boxId.toUpperCase(), paper: g.paper, size: g.size })

export interface TurnView {
  /** Whose turn; null for presents with no recipient. */
  name: string | null
  /** They have already opened some in this round. */
  more: boolean
  /** What to open, in order: each one present, or a whole open-together set. */
  items: (ReturnType<typeof shown> & { waitsFor: ReturnType<typeof shown> | null })[][]
}

/** Everyone presents can be for, in the order set; those it lacks after it, as the recipients list has them. */
export function turnOrder(xmasRepo: IXmasRepository, gifts: XmasGift[]): string[] {
  const names = new Map<string, string>()
  for (const name of [...xmasRepo.listRecipients(), ...gifts.filter((g) => !g.retired).map((g) => g.recipient)]) {
    if (name && name !== XMAS_EVERYONE && !names.has(keyOf(name))) names.set(keyOf(name), name)
  }
  const set = xmasRepo.getTurnOrder().map(keyOf).filter((key) => names.has(key))
  return [...new Set([...set, ...names.keys()])].map((key) => names.get(key)!)
}

/**
 * The turns to come, the one now first; none outside present opening. Brings the
 * round kept up to date with what has been opened, however that was done.
 */
export function currentTurns(xmasRepo: IXmasRepository): TurnView[] {
  const kept = xmasRepo.getTurnRound()
  if (xmasRepo.getSystemSettings().phase !== 'opening') {
    if (kept) xmasRepo.saveTurnRound(null)
    return []
  }
  const all = xmasRepo.listGifts()
  const byId = new Map(all.map((g) => [g.id, g]))
  /** Its open-after chain, nearest first; retired ones are passed over. */
  const earlier = (gift: XmasGift) => {
    const seen = new Set([gift.id])
    for (let id = gift.openAfter; id != null && !seen.has(id); id = byId.get(id)?.openAfter ?? null) seen.add(id)
    return [...seen].slice(1).filter((id) => byId.has(id) && !byId.get(id)!.retired)
  }
  const gifts = all
    .filter((g) => !g.retired)
    .map((g): TurnGift => ({
      id: g.id,
      who: keyOf(g.recipient),
      state: g.openedAt ? 'opened' : toOpen(g) ? 'left' : 'waiting',
      earlier: earlier(g),
      openWith: g.openWith,
      paper: g.paper,
      boxId: g.boxId,
    }))
  const chains = new Map(gifts.map((g) => [g.id, g.earlier]))
  const { round, turns } = nextTurns(gifts, turnOrder(xmasRepo, all).map(keyOf), kept)
  if (JSON.stringify(round) !== JSON.stringify(kept)) xmasRepo.saveTurnRound(round)

  return turns.map(({ who, more, units }) => {
    const now = units.flat()
    return {
      name: byId.get(now.find((id) => keyOf(byId.get(id)!.recipient) === who)!)!.recipient,
      more,
      items: units.map((unit) =>
        unit
          .map((id) => {
            const first = chains.get(id)!.find((e) => !byId.get(e)!.openedAt)
            return { ...shown(byId.get(id)!), waitsFor: first === undefined || now.includes(first) ? null : shown(byId.get(first)!) }
          })
          // Whoever's turn it is first, then by person.
          .sort((a, b) => Number(keyOf(a.name) !== who) - Number(keyOf(b.name) !== who) || (a.name ?? '~').localeCompare(b.name ?? '~') || a.boxId.localeCompare(b.boxId))
      ),
    }
  })
}

/**
 * What a player's phone says: whose turn it is, and their own next presents,
 * which may come on another's turn as part of a set. Someone with none left is
 * given Everyone's.
 */
export function turnsFor(xmasRepo: IXmasRepository, who: string | undefined) {
  const turns = currentTurns(xmasRepo)
  if (!turns.length) return null
  const nextOf = (key: string | undefined) => {
    for (const [at, turn] of turns.entries()) {
      const own = keyOf(turn.name) === key
      const items = own ? turn.items : turn.items.filter((unit) => unit.some((p) => keyOf(p.name) === key))
      if (items.length) return { when: at === 0 ? 'now' : at === 1 ? 'next' : 'later', more: own && turn.more, items }
    }
    return null
  }
  return { now: turns[0].name, mine: nextOf(who) ?? nextOf(keyOf(XMAS_EVERYONE)) }
}

const orderSchema = z.object({ names: z.array(z.string().trim().min(1).max(100)).max(100) })

export function addXmasTurnRoutes(router: Hono<AppEnv>, xmasRepo: IXmasRepository) {
  // Every opening and undo is taken in at once, whether or not anyone is looking.
  router.use('*', async (c, next) => {
    await next()
    if (c.req.method !== 'GET') currentTurns(xmasRepo)
  })

  router.put(
    '/admin/opening/order',
    zValidator('json', orderSchema, (result, c) => {
      if (!result.success) return c.json({ error: result.error.flatten() }, 422)
    }),
    (c) => {
      xmasRepo.saveTurnOrder(c.req.valid('json').names)
      return c.json({ order: turnOrder(xmasRepo, xmasRepo.listGifts()) })
    }
  )
}
