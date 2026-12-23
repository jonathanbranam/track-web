// Story puzzles (openspec/specs/xmas-gifts, "Story puzzles"); "mystery" in code,
// where "puzzle" means a daily game. Mounted on the xmas router, whose admin
// middleware covers the /admin routes here. A player's answer says nothing of a
// puzzle they have not solved, nor which puzzle an open clue is for.
import type { Context, Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import type { IXmasRepository, XmasMystery, XmasOpening, XmasPlayer, XmasSolution } from '../repositories/interfaces'
import type { AppEnv } from '../types'
import { easternTime, type ClueWorld } from '../utils/xmasGame'
import { clueKey, clueSorting, openedPresentClues } from '../utils/xmasMysteries'
import { receivedClues, type ReceivedClue } from './xmasClueList'
import { makesLoop, requirementOptions } from './xmasOpensAfter'

/** The player's clues still among the open ones. */
export function openClues(xmasRepo: IXmasRepository, userId: number, received: ReceivedClue[]): ReceivedClue[] {
  const { linked, moved, shelved } = clueSorting(xmasRepo, userId)
  return received.flatMap((c) => {
    const key = clueKey(c)
    // An opened present's clue with no solved page to be read on goes to the used ones.
    if (shelved.has(key)) return [{ ...c, used: true, isNew: false }]
    if (moved.has(key)) return []
    // The family-wide used mark is for clues of no puzzle.
    return [linked.has(key) ? { ...c, used: false } : c]
  })
}

/** The other family members who have solved it, earliest first. */
function solvedByOthers(xmasRepo: IXmasRepository, mysteryId: number, userId: number): string[] {
  const names = new Map((xmasRepo.listFamily() ?? []).map((p) => [p.userId, p.name]))
  return xmasRepo.mysteries
    .listSolves()
    .filter((s) => s.mysteryId === mysteryId && s.userId !== userId && names.has(s.userId))
    .sort((a, b) => a.solvedAt.localeCompare(b.solvedAt) || a.userId - b.userId)
    .map((s) => names.get(s.userId)!)
}

/**
 * The story puzzles that are open to this player and unsolved: a number and who
 * else has solved each, nothing more. Only the date and an earlier puzzle open one.
 */
export function openPuzzles(xmasRepo: IXmasRepository, userId: number, now: Date) {
  const mysteries = xmasRepo.mysteries.list()
  const solves = xmasRepo.mysteries.listSolves()
  const solved = (id: number) => solves.some((s) => s.mysteryId === id && s.userId === userId)
  const isOpen = ({ always, at, after }: XmasOpening) => {
    if (always) return true
    if (at === null && after === null) return false
    if (at !== null && now.toISOString() < easternTime(at)) return false
    return after === null || (mysteries.some((m) => m.id === after) && solved(after))
  }
  // Numbered by place in the admin's list.
  return mysteries.flatMap((m, i) =>
    !solved(m.id) && isOpen(m.opening) ? [{ number: i + 1, solvedBy: solvedByOthers(xmasRepo, m.id, userId) }] : []
  )
}

/**
 * For the TV, in plain view: the numbers of the story puzzles open to or solved
 * by anyone in the family, and which of them each has solved. Numbers only.
 */
export function unlockedPuzzles(xmasRepo: IXmasRepository, people: XmasPlayer[], now: Date) {
  const mysteries = xmasRepo.mysteries.list()
  const solves = xmasRepo.mysteries.listSolves()
  const unlocked = new Set<number>()
  const players = people.map(({ userId, name }) => {
    const solved = mysteries.flatMap((m, i) => (solves.some((s) => s.mysteryId === m.id && s.userId === userId) ? [i + 1] : []))
    for (const number of [...solved, ...openPuzzles(xmasRepo, userId, now).map((p) => p.number)]) unlocked.add(number)
    return { name, solved }
  })
  return { numbers: [...unlocked].sort((a, b) => a - b), players }
}

/** The puzzles this player has solved, newest first. */
export function solvedList(xmasRepo: IXmasRepository, userId: number) {
  const names = new Map(xmasRepo.mysteries.list().map((m) => [m.id, m.name]))
  return xmasRepo.mysteries
    .listSolves()
    .filter((s) => s.userId === userId)
    .sort((a, b) => b.solvedAt.localeCompare(a.solvedAt) || b.mysteryId - a.mysteryId)
    .map((s) => ({
      id: s.mysteryId,
      name: names.get(s.mysteryId)!,
      solvedAt: s.solvedAt,
      alsoSolvedBy: solvedByOthers(xmasRepo, s.mysteryId, userId),
    }))
}

// The clues that are the reward for the solution: the right tag's line, or the step's clue.
function rewardKeys(xmasRepo: IXmasRepository, { solution }: XmasMystery): Set<string> {
  if (solution.type === 'step') return new Set([clueKey({ source: 'hunt', id: solution.id })])
  if (solution.type !== 'tag') return new Set()
  const tags = xmasRepo.tags.listPuzzles().find((p) => p.id === solution.id)?.tags ?? []
  return new Set(tags.filter((t) => t.correct).map((t) => clueKey({ source: 'tag', id: t.id })))
}

const solutionSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('scan') }).strict(),
  z.object({ type: z.literal('admin') }).strict(),
  z.object({ type: z.literal('tag'), id: z.number().int() }).strict(),
  z.object({ type: z.literal('step'), id: z.number().int() }).strict(),
])
const openingSchema = z
  .object({
    always: z.boolean().default(false),
    at: z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/).nullable().default(null),
    after: z.number().int().nullable().default(null),
  })
  .strict()
const NEVER: XmasOpening = { always: false, at: null, after: null }

// Strict, so a misspelled "clues" is reported rather than linking nothing.
const mysterySchema = z
  .object({
    name: z.string().trim().min(1).max(100),
    // Left out of a change, these stay as they are.
    note: z.string().trim().max(2000).optional(),
    solution: solutionSchema.optional(),
    clues: z
      .array(z.object({ source: z.enum(['word', 'connections', 'snowflake', 'hunt', 'tag']), id: z.number().int() }).strict())
      .max(200)
      .optional(),
    opening: openingSchema.nullable().optional(),
  })
  .strict()
const markSchema = z.object({ userId: z.union([z.number().int(), z.literal('family')]) }).strict()

const validate = <T extends z.ZodTypeAny>(schema: T) =>
  zValidator('json', schema, (result, c) => {
    if (!result.success) return c.json({ error: result.error.flatten() }, 422)
  })

export function addXmasMysteryRoutes(
  router: Hono<AppEnv>,
  xmasRepo: IXmasRepository,
  viewedPlayer: (c: Context<AppEnv>) => number | null | undefined,
  world: () => ClueWorld,
  puzzlePresents: (mysteryId: number, userId: number) => unknown[]
) {
  const repo = xmasRepo.mysteries
  const noPuzzle = (c: Context<AppEnv>) => c.json({ error: 'No such puzzle' }, 404)
  const find = (c: Context<AppEnv>) => repo.list().find((m) => String(m.id) === c.req.param('id'))

  // ── Player ──

  // A puzzle the player has not solved answers as one that does not exist.
  router.get('/solved/:id', (c) => {
    const viewed = viewedPlayer(c)
    if (viewed === null) return c.json({ error: 'No such player' }, 404)
    const userId = viewed ?? c.get('userId')
    const mystery = find(c)
    const solve = mystery && repo.listSolves().find((s) => s.mysteryId === mystery.id && s.userId === userId)
    if (!mystery || !solve) return noPuzzle(c)
    const received = receivedClues(xmasRepo, world(), userId).map((r) => ({ ...r, used: false, isNew: false }))
    const reward = rewardKeys(xmasRepo, mystery)
    const linked = new Set(mystery.clues.map(clueKey))
    // An opened present's clue is read on the page of the puzzle it opens after.
    for (const clue of openedPresentClues(xmasRepo)) {
      if (clue.opensAfter?.id === mystery.id) linked.add(clueKey({ source: 'hunt', id: clue.id }))
    }
    return c.json({
      name: mystery.name,
      solvedAt: solve.solvedAt,
      alsoSolvedBy: solvedByOthers(xmasRepo, mystery.id, userId),
      reward: received.filter((r) => reward.has(clueKey(r))),
      clues: received.filter((r) => linked.has(clueKey(r)) && !reward.has(clueKey(r))),
      presents: puzzlePresents(mystery.id, userId),
    })
  })

  // ── Admin ──

  // Everything that can be a puzzle's clue, with the admin's name for each.
  const clueOptions = () => [
    ...requirementOptions(xmasRepo).flatMap((o) => (o.type === 'tag' || o.type === 'mystery' ? [] : [{ source: o.type, id: o.id, label: o.label }])),
    ...xmasRepo.tags.listPuzzles().flatMap((p) =>
      p.tags
        .filter((t) => t.correct)
        .map((t) => ({ source: 'tag' as const, id: t.id, label: `Right tag: ${p.name}${t.label ? `, ${t.label}` : ''}` }))
    ),
  ]

  const solutionOptions = (): { solution: XmasSolution; label: string }[] => [
    { solution: { type: 'admin' }, label: 'Only when you mark it' },
    { solution: { type: 'scan' }, label: 'Registering a first present' },
    ...xmasRepo.tags.listPuzzles().map((p) => ({ solution: { type: 'tag' as const, id: p.id }, label: `Right ${p.ordered ? 'order' : 'tag'} in: ${p.name}` })),
    ...xmasRepo.game
      .listClues()
      .filter((q) => q.kind === 'step')
      .map((q) => ({ solution: { type: 'step' as const, id: q.id }, label: `Solved step: ${q.label}` })),
  ]

  const same = (a: XmasSolution, b: XmasSolution) => a.type === b.type && ('id' in a ? a.id : 0) === ('id' in b ? b.id : 0)

  const adminView = () => {
    const clues = clueOptions()
    const solutions = solutionOptions()
    const solves = repo.listSolves()
    const family = xmasRepo.listFamily() ?? []
    return {
      clueOptions: clues,
      solutionOptions: solutions,
      puzzles: repo.list().map((mystery, i, all) => ({
        ...mystery,
        number: i + 1,
        // The puzzle it opens after was deleted: it stays closed.
        openingLost: mystery.opening.after !== null && !all.some((m) => m.id === mystery.opening.after),
        // Null when what solved it has been deleted.
        solutionLabel: solutions.find((o) => same(o.solution, mystery.solution))?.label ?? null,
        // A deleted clue drops out.
        clues: mystery.clues.flatMap((ref) => clues.find((o) => clueKey(o) === clueKey(ref)) ?? []),
        players: family.map(({ userId, name }) => {
          const solve = solves.find((s) => s.mysteryId === mystery.id && s.userId === userId)
          return { userId, name, solvedAt: solve?.solvedAt ?? null, how: solve?.how ?? null }
        }),
      })),
    }
  }

  const save = (c: Context<AppEnv>, before: XmasMystery | null, body: z.infer<typeof mysterySchema>) => {
    const solution = body.solution ?? before?.solution ?? { type: 'admin' as const }
    if (body.solution && !solutionOptions().some((o) => same(o.solution, body.solution!))) {
      return c.json({ error: 'No such solution' }, 422)
    }
    // A step or tag puzzle that waits for this puzzle can't also solve it.
    if (before && (solution.type === 'step' || solution.type === 'tag')) {
      const node = { type: solution.type === 'step' ? ('hunt' as const) : ('tag' as const), id: solution.id }
      if (body.solution && makesLoop(xmasRepo, { type: 'mystery', id: before.id }, [node])) {
        return c.json({ error: 'That would be a loop: the solution waits for this puzzle' }, 422)
      }
    }
    const options = new Set(clueOptions().map(clueKey))
    const unknown = body.clues?.find((ref) => !options.has(clueKey(ref)))
    if (unknown) return c.json({ error: `No such clue: ${clueKey(unknown)}` }, 422)
    let opening = before?.opening ?? NEVER
    if (body.opening !== undefined) {
      opening = !body.opening ? NEVER : body.opening.always ? { ...NEVER, always: true } : body.opening
    }
    const { after } = opening
    // Earlier ones only, so there can be no loop. A deleted one already set may stay.
    if (after !== null && after !== before?.opening.after && !repo.list().some((m) => m.id === after && (!before || m.id < before.id))) {
      return c.json({ error: 'It can only open after an earlier story puzzle' }, 422)
    }
    const id = repo.save(before?.id ?? null, {
      opening,
      name: body.name,
      note: body.note ?? before?.note ?? '',
      solution,
      clues: body.clues ?? before?.clues ?? [],
    })
    // Solves from before now are filled in.
    repo.sync()
    return c.json({ id, ...adminView() }, before ? 200 : 201)
  }

  router.get('/admin/mysteries', (c) => c.json(adminView()))

  router.post('/admin/mysteries', validate(mysterySchema), (c) => save(c, null, c.req.valid('json')))

  router.put('/admin/mysteries/:id', validate(mysterySchema), (c) => {
    const mystery = find(c)
    return mystery ? save(c, mystery, c.req.valid('json')) : noPuzzle(c)
  })

  router.delete('/admin/mysteries/:id', (c) => {
    const mystery = find(c)
    if (!mystery) return noPuzzle(c)
    repo.delete(mystery.id)
    return c.json(adminView())
  })

  const players = (userId: number | 'family') =>
    (xmasRepo.listFamily() ?? []).map((p) => p.userId).filter((id) => userId === 'family' || id === userId)

  router.post('/admin/mysteries/:id/solved', validate(markSchema), (c) => {
    const mystery = find(c)
    if (!mystery) return noPuzzle(c)
    const ids = players(c.req.valid('json').userId)
    if (!ids.length) return c.json({ error: 'No such player' }, 404)
    repo.mark(mystery.id, ids, world().now.toISOString())
    return c.json(adminView())
  })

  // Takes back the admin's mark; a solve the player made stays.
  router.delete('/admin/mysteries/:id/solved/:userId', (c) => {
    const mystery = find(c)
    if (!mystery) return noPuzzle(c)
    const who = c.req.param('userId')
    const ids = players(who === 'family' ? who : Number(who))
    if (!ids.length) return c.json({ error: 'No such player' }, 404)
    repo.unmark(mystery.id, ids)
    repo.sync()
    return c.json(adminView())
  })
}
