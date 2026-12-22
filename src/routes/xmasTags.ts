// Clue tags (`/c/<id>`) and tag puzzles (openspec/specs/xmas-gifts). Mounted on
// the xmas router, whose admin middleware covers the /admin routes here. A
// player's answer is about the one ID they opened: never another tag, the
// puzzle, or which one is right.
import type { Context, Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import type { IXmasRepository, XmasTagPuzzle } from '../repositories/interfaces'
import type { AppEnv } from '../types'
import { xmasNow } from '../utils/xmasClock'
import { clueState, everyonePlayers, type ClueWorld } from '../utils/xmasGame'
import { isTagPuzzleOpen, tagMessage, TOO_EARLY } from '../utils/xmasTags'
import { createChosen } from './xmasChosenIds'
import { receivedClues } from './xmasClueList'
import { makesLoop, requirementOptions, solvedCheck } from './xmasOpensAfter'
import { foundIds, isOrderSolved, solvedMessage } from './xmasTagOrder'

// Always the production host: these URLs are written onto physical tags.
const clueUrl = (publicId: string) => `https://xmas.branam.us/c/${publicId}`
const NOTHING_HERE = 'Nothing here'

const puzzleSchema = z.object({
  name: z.string().trim().min(1).max(100),
  launchAt: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])T([01]\d|2[0-3]):[0-5]\d$/, 'Use YYYY-MM-DDTHH:mm, Eastern'),
  tooEarly: z.string().trim().max(500).nullish(),
  // Open every tag, then put them in order. Left out, it stays as it is.
  ordered: z.boolean().optional(),
  // Left out, it stays as it is; null clears it.
  opensAfter: z
    .object({ type: z.enum(['word', 'connections', 'snowflake', 'hunt', 'tag', 'mystery']), id: z.number().int() })
    .strict()
    .nullish(),
  tags: z
    .array(
      z
        .object({
          publicId: z.string().trim().toLowerCase().min(1).max(20),
          label: z.string().trim().max(100).default(''),
          // What players call it on the screen where they put them in order.
          name: z.string().trim().max(40).default(''),
          // What a player reads as where the clue came from. `label` is never shown to one.
          from: z.string().trim().max(100).default(''),
          correct: z.boolean(),
          message: z.string().trim().max(1000).default(''),
          used: z.boolean().default(false),
        })
        .strict()
    )
    .max(50)
    .default([]),
})

// Strict, so that a `count` sent along is refused.
const chosenClueSchema = z.object({ ids: z.array(z.string()).optional() }).strict()

type PuzzleBody = z.infer<typeof puzzleSchema>

const validatePuzzle = zValidator('json', puzzleSchema, (result, c) => {
  if (!result.success) return c.json({ error: result.error.flatten() }, 422)
})

export function addXmasTagRoutes(
  router: Hono<AppEnv>,
  xmasRepo: IXmasRepository,
  viewedPlayer: (c: Context<AppEnv>) => number | null | undefined,
  world: () => ClueWorld
) {
  const tags = xmasRepo.tags

  // ── Player ──

  /**
   * For a tag that solves a story puzzle some present's clue needs everyone to
   * solve: who has and has not, and once all have, those clues. A clue shown here
   * is marked seen if `record`. Undefined for any other tag.
   */
  const everyoneView = (puzzleId: number, userId: number, record: boolean) => {
    const mysteries = new Set(
      xmasRepo.mysteries.list().flatMap((m) => (m.solution.type === 'tag' && m.solution.id === puzzleId ? [m.id] : []))
    )
    const waiting = xmasRepo.game
      .listClues()
      .filter((c) => c.kind === 'gift' && c.opensAfter?.everyone && mysteries.has(c.opensAfter.id))
    if (!waiting.length) return undefined
    // The solve just made must count.
    xmasRepo.mysteries.sync()
    const state = world()
    const family = xmasRepo.listFamily() ?? []
    const needed = everyonePlayers(state.family)
    // Earliest first; with several such puzzles, a player counts once all are solved.
    const solvedAt = new Map(
      needed.flatMap((id): [number, string][] => {
        const times = waiting.map((c) => state.mysterySolves.find((s) => s.userId === id && s.mysteryId === c.opensAfter!.id)?.solvedAt)
        return times.every((t) => t !== undefined) ? [[id, times.sort().at(-1)!]] : []
      })
    )
    const name = (id: number) => family.find((p) => p.userId === id)!.name
    const received = receivedClues(xmasRepo, state, userId)
    const clues = waiting.flatMap((c) => {
      // Also waits for a date or the start, as any clue may.
      if (clueState(state, c, userId) !== 'unlocked') return []
      const clue = received.find((r) => r.source === 'hunt' && r.id === c.id)!
      if (record) xmasRepo.game.markSeen(userId, [{ clueId: c.id, state: 'unlocked' }])
      return [{ boxId: xmasRepo.getGift(c.giftId!)!.boxId.toUpperCase(), clue: { ...clue, isNew: false, link: null } }]
    })
    return {
      scanned: [...solvedAt].sort((a, b) => a[1].localeCompare(b[1])).map(([id]) => name(id)),
      waiting: needed.filter((id) => !solvedAt.has(id)).map(name),
      clues,
    }
  }

  // Opening a clue tag. The admin, and View As, get the answer with nothing recorded.
  router.post('/clue-tags/:publicId', (c) => {
    const viewed = viewedPlayer(c)
    if (viewed === null) return c.json({ error: 'No such player' }, 400)
    const tag = tags.getTag(c.req.param('publicId'))
    if (!tag) return c.json({ error: NOTHING_HERE }, 404)
    const userId = viewed ?? c.get('userId')
    const record = viewed === undefined && userId !== 1
    const settings = xmasRepo.getSystemSettings()
    const puzzle = tags.listPuzzles().find((p) => p.tags.some((t) => t.publicId === tag.publicId))
    const entry = puzzle?.tags.find((t) => t.publicId === tag.publicId)

    // Not in a puzzle, the games off, or not yet open for them: all the same to a player.
    if (!entry || settings.phase !== 'live' || !isTagPuzzleOpen(puzzle!, userId, xmasNow(xmasRepo), solvedCheck(xmasRepo, world()))) {
      if (record) tags.recordOpen(tag.publicId, userId, 'early')
      // A tag only a finale game uses says so, rather than that it is too early.
      const idle = !entry && xmasRepo.finale.usesTag(tag.publicId)
      return c.json({ result: 'early' as const, message: idle ? 'There is nothing here right now.' : puzzle?.tooEarly || TOO_EARLY })
    }
    if (puzzle!.ordered) {
      if (isOrderSolved(xmasRepo, puzzle!, userId)) {
        const everyone = everyoneView(puzzle!.id, userId, record)
        return c.json({ result: 'right' as const, speaker: settings.goodAiName, message: solvedMessage(puzzle!), everyone })
      }
      if (record) tags.recordOpen(tag.publicId, userId, 'found')
      const found = foundIds(xmasRepo, puzzle!, userId)
      return c.json({
        result: 'found' as const,
        message: `You found ${entry.name}.`,
        order: { id: puzzle!.id, found: found.size, total: puzzle!.tags.length },
      })
    }
    const result = entry.correct ? ('right' as const) : ('wrong' as const)
    if (record) tags.recordOpen(tag.publicId, userId, result)
    const everyone = entry.correct ? everyoneView(puzzle!.id, userId, record) : undefined
    // The line is read right here, so it is not news afterwards.
    if (everyone && record) tags.markSeen(entry.id, userId)
    return c.json({ result, speaker: entry.correct ? settings.goodAiName : 'RUDY', message: tagMessage(entry), everyone })
  })

  // The open page asking again who has scanned: nothing is recorded as an open.
  router.post('/clue-tags/:publicId/everyone', (c) => {
    const viewed = viewedPlayer(c)
    if (viewed === null) return c.json({ error: 'No such player' }, 400)
    const userId = viewed ?? c.get('userId')
    const publicId = c.req.param('publicId').toLowerCase()
    const puzzle = tags.listPuzzles().find((p) => p.tags.some((t) => t.publicId === publicId && t.correct))
    const open =
      !!puzzle &&
      xmasRepo.getSystemSettings().phase === 'live' &&
      isTagPuzzleOpen(puzzle, userId, xmasNow(xmasRepo), solvedCheck(xmasRepo, world()))
    const everyone = open ? everyoneView(puzzle.id, userId, viewed === undefined && userId !== 1) : undefined
    return everyone ? c.json(everyone) : c.json({ error: NOTHING_HERE }, 404)
  })

  // ── Admin ──

  const adminPuzzles = () => {
    const opens = tags.listOpens()
    const written = new Map(tags.listTags().map((t) => [t.publicId, t.written]))
    const options = requirementOptions(xmasRepo)
    const state = world()
    const hasSolved = solvedCheck(xmasRepo, state)
    const family = xmasRepo.listFamily() ?? []
    return {
      opensAfterOptions: options,
      puzzles: xmasRepo.tags.listPuzzles().map((puzzle) => ({
        ...puzzle,
        opensAfterLabel: options.find((o) => o.type === puzzle.opensAfter?.type && o.id === puzzle.opensAfter?.id)?.label ?? null,
        players: family.map(({ userId, name }) => ({
          userId,
          name,
          open: isTagPuzzleOpen(puzzle, userId, state.now, hasSolved),
          waiting: !!puzzle.opensAfter && !hasSolved(puzzle.opensAfter, userId),
        })),
        tags: puzzle.tags.map(({ id: _, ...tag }) => ({
          ...tag,
          url: clueUrl(tag.publicId),
          written: written.get(tag.publicId) ?? false,
          opens: opens.filter((o) => o.publicId === tag.publicId).map(({ publicId: __, ...o }) => o),
        })),
      })),
    }
  }

  // A clue tag with where it is, for the lists and for an admin who opened one.
  const describe = (tag: { publicId: string; written: boolean }, puzzles: XmasTagPuzzle[]) => {
    const puzzle = puzzles.find((p) => p.tags.some((t) => t.publicId === tag.publicId))
    return {
      ...tag,
      url: clueUrl(tag.publicId),
      puzzleId: puzzle?.id ?? null,
      puzzleName: puzzle?.name ?? null,
      label: puzzle?.tags.find((t) => t.publicId === tag.publicId)!.label ?? null,
    }
  }
  const oneTag = (publicId: string) => describe(tags.getTag(publicId)!, tags.listPuzzles())

  router.get('/admin/clue-tags', (c) => {
    const puzzles = tags.listPuzzles()
    return c.json({ tags: tags.listTags().map((t) => describe(t, puzzles)) })
  })

  // With no body, one new ID. With `ids`, tags with the admin's own.
  router.post('/admin/clue-tags', async (c) => {
    const text = await c.req.text()
    let body: unknown
    try {
      body = text.trim() ? JSON.parse(text) : {}
    } catch {
      return c.json({ error: 'Invalid JSON' }, 422)
    }
    const parsed = chosenClueSchema.safeParse(body)
    if (!parsed.success) return c.json({ error: 'Send { "ids": [...] } or no body' }, 422)
    if (!parsed.data.ids) return c.json(oneTag(xmasRepo.createClueTag()), 201)
    const made = createChosen(c, xmasRepo, 'clue', parsed.data.ids)
    if (made instanceof Response) return made
    const puzzles = tags.listPuzzles()
    return c.json({ tags: made.map((id) => describe(tags.getTag(id)!, puzzles)) }, 201)
  })

  router.post('/admin/clue-tags/next-unwritten', (c) => c.json(oneTag(xmasRepo.nextUnwrittenClueTag())))

  router.get('/admin/clue-tags/:publicId', (c) => {
    const tag = tags.getTag(c.req.param('publicId'))
    return tag ? c.json(describe(tag, tags.listPuzzles())) : c.json({ error: 'No such clue tag' }, 404)
  })

  router.post('/admin/clue-tags/:publicId/written', (c) =>
    tags.markWritten(c.req.param('publicId')) ? c.json({ ok: true }) : c.json({ error: 'No such clue tag' }, 404)
  )

  router.get('/admin/tag-puzzles', (c) => c.json(adminPuzzles()))

  const save = (c: Context<AppEnv>, id: number | null, body: PuzzleBody) => {
    const others = tags.listPuzzles().filter((p) => p.id !== id)
    const seen = new Set<string>()
    for (const { publicId } of body.tags) {
      if (!tags.getTag(publicId)) return c.json({ error: `No such clue tag: ${publicId}` }, 422)
      if (seen.has(publicId)) return c.json({ error: `Listed twice: ${publicId}` }, 422)
      const other = others.find((p) => p.tags.some((t) => t.publicId === publicId))
      if (other) return c.json({ error: `${publicId} is already in "${other.name}"` }, 409)
      seen.add(publicId)
    }
    const required = body.opensAfter
    if (required && !requirementOptions(xmasRepo).some((o) => o.type === required.type && o.id === required.id)) {
      return c.json({ error: 'No such puzzle to open after' }, 422)
    }
    if (required && id !== null && makesLoop(xmasRepo, { type: 'tag', id }, [required])) {
      return c.json({ error: 'That would be a loop: it already waits for this puzzle' }, 422)
    }
    const before = tags.listPuzzles().find((p) => p.id === id)
    const ordered = body.ordered ?? before?.ordered ?? false
    if (ordered) {
      const names = body.tags.map((t) => t.name.toLowerCase())
      if (body.tags.length < 2 || names.includes('') || new Set(names).size !== names.length) {
        return c.json({ error: 'To put in order it needs two or more tags, each with its own name' }, 422)
      }
      if (body.tags.filter((t) => t.correct).length !== 1) {
        return c.json({ error: 'Mark exactly one tag as right: its message is what solving gives' }, 422)
      }
    }
    const saved = tags.savePuzzle(id, {
      ...body,
      ordered,
      tooEarly: body.tooEarly || null,
      opensAfter: required === undefined ? (before?.opensAfter ?? null) : required,
      opensAfterLost: required === undefined && !!before?.opensAfterLost,
    })
    return c.json({ id: saved, ...adminPuzzles() }, id === null ? 201 : 200)
  }

  const existing = (c: Context<AppEnv>) => tags.listPuzzles().find((p) => String(p.id) === c.req.param('id'))?.id
  const noPuzzle = (c: Context<AppEnv>) => c.json({ error: 'No such puzzle' }, 404)

  router.post('/admin/tag-puzzles', validatePuzzle, (c) => save(c, null, c.req.valid('json')))

  router.put('/admin/tag-puzzles/:id', validatePuzzle, (c) => {
    const id = existing(c)
    return id === undefined ? noPuzzle(c) : save(c, id, c.req.valid('json'))
  })

  router.delete('/admin/tag-puzzles/:id', (c) => {
    const id = existing(c)
    if (id === undefined) return noPuzzle(c)
    tags.deletePuzzle(id)
    return c.json(adminPuzzles())
  })
}
