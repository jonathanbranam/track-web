import type { Context } from 'hono'
import type { IXmasRepository, XmasIdHolder } from '../repositories/interfaces'
import type { AppEnv } from '../types'
import { cleanBoxId } from '../utils/xmasIds'

const HOLDER: Record<XmasIdHolder, string> = {
  'a gift tag': 'a gift tag',
  'a clue tag': 'a clue tag',
  'a box ID': "another present's box ID",
}

/**
 * Whether a present (`giftId`; none for a new one) may take the typed box ID: the
 * ID to store and the look-alikes to warn of, or the refusal. Its own ID is fine.
 */
export function checkBoxId(
  c: Context<AppEnv>,
  xmasRepo: IXmasRepository,
  typed: string,
  giftId?: number
): { id: string; similar: { id: string; what: XmasIdHolder }[] } | Response {
  const clean = cleanBoxId(typed)
  if ('error' in clean) return c.json({ error: clean.error }, 422)
  const { id } = clean
  if (giftId !== undefined && xmasRepo.getGift(giftId)?.boxId === id) return { id, similar: [] }
  const holder = xmasRepo.idHolder(id, giftId)
  if (holder) return c.json({ error: `${id.toUpperCase()} is taken: it is ${HOLDER[holder]}` }, 409)
  // In capitals, as they are written by hand.
  return { id, similar: xmasRepo.similarIds(id, giftId).map((s) => ({ id: s.id.toUpperCase(), what: s.what })) }
}

/** As checkBoxId, but look-alikes refuse too unless allowed: the ID to store, or the refusal. */
export function takeBoxId(
  c: Context<AppEnv>,
  xmasRepo: IXmasRepository,
  typed: string,
  allowSimilar: boolean | undefined,
  giftId?: number
): string | Response {
  const checked = checkBoxId(c, xmasRepo, typed, giftId)
  if (checked instanceof Response) return checked
  const { id, similar } = checked
  if (similar.length && !allowSimilar) {
    const names = similar.map((s) => `${s.id} (${s.what})`).join(' and ')
    return c.json({ error: `${id.toUpperCase()} is easy to misread as ${names}`, similar }, 409)
  }
  return id
}
