import type { Game, GameClue } from './api'

/** The banner for new clues from every source, or null. It only counts clues. */
export function clueNotice(game: { received: { isNew: boolean }[] }): string | null {
  const count = game.received.filter((c) => c.isNew).length
  return count ? `${count} new ${count === 1 ? 'clue' : 'clues'}. Tap to see.` : null
}

/** The home box's line: open clues, then steps to answer and solved puzzles when there are any. */
export function huntSummary(game: { clues: Pick<GameClue, 'state'>[]; received: Pick<Game['received'][number], 'used'>[]; solved: unknown[] }): string {
  const open = game.received.filter((c) => !c.used).length
  const steps = game.clues.filter((c) => c.state === 'answer').length
  const parts = [`${open} open ${open === 1 ? 'clue' : 'clues'}`]
  if (steps) parts.push(`${steps} ${steps === 1 ? 'needs' : 'need'} an answer`)
  if (game.solved.length) parts.push(`${game.solved.length} solved`)
  return parts.join(', ')
}

/** The way to an ordered puzzle begun and not solved: the card on `/hunt` and the banner. */
export function orderCard(order: Game['orders'][number]): { to: string; title: string; detail: string } {
  return {
    to: `/order/${order.id}`,
    title: order.found === order.total ? 'Put them in order' : 'Keep finding them',
    detail: `You have found ${order.found} of ${order.total}.`,
  }
}

/** What the banners need to know of what waits for this player's answer. */
export interface Waiting {
  clues: Pick<GameClue, 'state' | 'answerFrom'>[]
  orders: Game['orders']
}

/**
 * The one rule for what waits for a player's answer: a banner from when they can
 * act on it until they have solved it, whether or not they have seen it. One box
 * for all typed steps, then one for each ordered puzzle. A new kind belongs here.
 * None where the page shown already leads there.
 */
export function answerBanners({ clues, orders }: Waiting, pathname: string): ReturnType<typeof orderCard>[] {
  // `/hunt` has the answer boxes and cards, and a clue's own page has its own button.
  if (pathname === '/hunt' || pathname.startsWith('/c/')) return []
  // A solved step is no longer 'answer'; `answerFrom` is set only while it is too early.
  const steps = clues.filter((c) => c.state === 'answer' && !c.answerFrom).length
  const typed = steps
    ? [{ to: '/hunt', title: steps === 1 ? 'A question needs your answer' : `${steps} questions need your answers`, detail: 'Tap to answer.' }]
    : []
  return [...typed, ...(pathname.startsWith('/order/') ? [] : orders.map(orderCard))]
}
