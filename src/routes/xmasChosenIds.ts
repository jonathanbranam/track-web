import type { Context } from 'hono'
import type { IXmasRepository } from '../repositories/interfaces'
import type { AppEnv } from '../types'
import { cleanChosenIds } from '../utils/xmasIds'

/** Makes the tags with the admin's own IDs, all or none: the IDs made, or the refusal. */
export function createChosen(
  c: Context<AppEnv>,
  xmasRepo: IXmasRepository,
  kind: 'gift' | 'clue',
  typed: string[]
): string[] | Response {
  const clean = cleanChosenIds(typed)
  if ('error' in clean) return c.json({ error: clean.error }, 422)
  const taken = xmasRepo.createChosenTags(kind, clean.ids)
  if (taken.length) {
    return c.json({ error: `Nothing made. Taken: ${taken.map((t) => `${t.id} is ${t.heldBy}`).join(', ')}` }, 409)
  }
  return clean.ids
}
