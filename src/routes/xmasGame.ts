// The game engine (openspec/specs/xmas-gifts): shared progress, clues, place
// tags, typed steps, time locks and the leaderboard. Mounted on the xmas router,
// whose admin middleware covers the /admin routes here.
import type { Context, Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import type { IXmasRepository, XmasClue, XmasClueInput, XmasPlayer } from '../repositories/interfaces'
import type { AppEnv } from '../types'
import { answerWaitEnds, clueState, counts, easternTime, everyonePlayers, isWaiting, normalizeAnswer, PLACEHOLDER_TEXT, progress, scannedCount, stepAnswers, type ClueWorld } from '../utils/xmasGame'
import { waitTimes } from '../utils/xmasWait'
import { xmasNow } from '../utils/xmasClock'
import { receivedClues, snowClueDate, type ReceivedClue } from './xmasClueList'
import { openClues, openPuzzles, solvedList } from './xmasMysteries'
import { openOrders } from './xmasTagOrder'
import { makesLoop, requirementOptions, solvedCheck } from './xmasOpensAfter'
import { clueSorting, openedPresentClues } from '../utils/xmasMysteries'

const optional = (max: number) => z.string().trim().max(max).nullish()
const localTime = z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/).nullish()
const clueSchema = z.object({
  kind: z.enum(['gift', 'place', 'step', 'timed']),
  label: z.string().trim().min(1).max(100),
  text: optional(1000),
  prompt: optional(500),
  answer: optional(100),
  // Steps only: every right answer, the one to show solvers first. Blank ones are dropped.
  answers: z.array(z.string().trim().max(100).transform((a) => a.replace(/[\r\n]+/g, ' '))).max(20).nullish(),
  releaseAt: localTime,
  // Steps only: shown, but takes no answer before this. Left out, it stays as it is.
  answerFrom: localTime,
  needsStart: z.boolean().default(false),
  requiresId: z.number().int().nullish(),
  boxId: optional(10),
  tagId: optional(100),
  opensBoxId: optional(10),
  // Steps and presents. Left out, it stays as it is; null clears it.
  // A daily game is for steps only. `everyone` (presents only): not until every
  // player has solved it.
  opensAfter: z.object({ type: z.enum(['mystery', 'word', 'connections', 'snowflake']), id: z.number().int(), everyone: z.boolean().optional() }).strict().nullish(),
  texts: z.array(z.object({ userId: z.number().int(), text: z.string().trim().max(1000) })).max(50).default([]),
})
const settingsSchema = z.object({
  startPercent: z.number().int().min(0).max(100),
  shareFrom: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  shareDelayMinutes: z.number().int().min(0).max(1440),
})
const unlockSchema = z.object({ userId: z.union([z.number().int(), z.literal('family')]) })
const failsafeSchema = z.object({ boxId: z.string().trim().min(1).max(10) })
const answerSchema = z.object({ answer: z.string().trim().min(1).max(100) })
const tagSchema = z.object({ publicId: z.string().trim().min(1).max(20) })
const usedSchema = z.object({ used: z.boolean() })

const validate = <T extends z.ZodTypeAny>(schema: T) =>
  zValidator('json', schema, (result, c) => {
    if (!result.success) {
      const issue = result.error.issues[0]
      return c.json({ error: `${issue.path.join('.')}: ${issue.message}` }, 422)
    }
  })

// The instant a step starts taking answers, while that is still to come.
const answersLockedUntil = (clue: XmasClue, now: Date): string | null => {
  const from = clue.answerFrom && easternTime(clue.answerFrom)
  return from && now.toISOString() < from ? from : null
}

export function createXmasGame(xmasRepo: IXmasRepository) {
  const repo = xmasRepo.game
  const family = (): XmasPlayer[] => xmasRepo.listFamily() ?? []

  const world = (): ClueWorld => {
    const presents = repo.listPresents()
    const settings = repo.getSettings()
    const ids = family().map((p) => p.userId)
    let started = repo.isStarted()
    const so = progress(presents, ids)
    if (!started && (settings.startPercent === 0 || (so.found > 0 && so.percent >= settings.startPercent))) {
      repo.markStarted()
      started = true
    }
    const mysterySolves = xmasRepo.mysteries.listSolves()
    const w: ClueWorld = {
      clues: repo.listClues(), finds: repo.listFinds(), presents, settings, family: ids, started, now: xmasNow(xmasRepo), mysterySolves,
      solved: (required, userId) => solvedCheck(xmasRepo, w)(required, userId),
    }
    return w
  }

  // The player's wait on a step after wrong answers.
  const waitFor = (clue: XmasClue, userId: number, now: Date) => {
    const mine = repo.listAttempts().filter((a) => a.clueId === clue.id && a.userId === userId)
    const retryAt = answerWaitEnds(mine, clue.answer, waitTimes(xmasRepo.isEasier(userId)), now)
    if (!retryAt) return null
    return { retryAt, retryIn: Math.ceil((Date.parse(retryAt) - now.getTime()) / 1000) }
  }

  const unlockedFor = (clue: XmasClue | undefined, userId: number) =>
    !!clue && clueState(world(), clue, userId) === 'unlocked'

  return {
    /** The clues, finds, presents and settings as they stand now. */
    world,

    /** Whether enough presents have been found. */
    isStarted: (): boolean => world().started,

    /** Whether the player now has the clue of a gift they scanned. */
    giftUnlocked(giftId: number, userId: number): boolean {
      return unlockedFor(repo.listClues().find((c) => c.giftId === giftId), userId)
    },

    /** An open gift clue as the clue list has it, marked seen (that one only) if `record`. */
    giftClue(giftId: number, userId: number, record: boolean): ReceivedClue | null {
      const id = repo.listClues().find((c) => c.giftId === giftId)?.id
      const clue = receivedClues(xmasRepo, world(), userId).find((c) => c.source === 'hunt' && c.id === id)
      if (!clue) return null
      if (record) repo.markSeen(userId, [{ clueId: clue.id, state: 'unlocked' }])
      return clue
    },

    /** A scan of a place tag (recorded unless `record` is false). Null when the tag is not one. */
    scanPlace(publicId: string, userId: number, record: boolean): { unlocked: boolean } | null {
      const clue = repo.listClues().find((c) => c.publicId === publicId.toLowerCase())
      if (!clue) return null
      if (record) repo.addFinds(clue.id, [userId], 'scan')
      return { unlocked: unlockedFor(clue, userId) }
    },

    addRoutes(router: Hono<AppEnv>, viewedPlayer: (c: Context<AppEnv>) => number | null | undefined) {
      // The player a request is about; only the family plays.
      const player = (c: Context<AppEnv>) => {
        const viewed = viewedPlayer(c)
        const userId = viewed === undefined ? c.get('userId') : viewed
        if (!family().some((p) => p.userId === userId)) return null
        return { userId: userId as number, viewing: viewed !== undefined }
      }
      const notPlayer = (c: Context<AppEnv>) => c.json({ error: 'Only the family can play' }, 403)

      // Everything a player sees. No gift IDs, contents or recipients; a paper
      // only in the notice that a box may be opened.
      const gameFor = (userId: number) => {
        const w = world()
        const seen = repo.listSeen(userId)
        const { moved } = clueSorting(xmasRepo, userId)
        const attempts = repo.listAttempts()
        const clues = w.clues.flatMap((clue) => {
          const state = clueState(w, clue, userId)
          if (!state) return []
          const open = state === 'unlocked'
          const box = open ? w.presents.find((p) => p.giftId === clue.opensGiftId) : undefined
          const wait = state === 'answer' ? waitFor(clue, userId, w.now) : null
          return {
            id: clue.id,
            kind: clue.kind,
            state,
            answerFrom: state === 'answer' ? answersLockedUntil(clue, w.now) : null,
            retryAt: wait?.retryAt ?? null,
            retryIn: wait?.retryIn ?? null,
            prompt: clue.kind === 'step' ? (clue.prompt ?? PLACEHOLDER_TEXT) : null,
            // This player's own typed answers, oldest first; never anyone else's.
            tried: clue.kind === 'step' ? attempts.filter((a) => a.clueId === clue.id && a.userId === userId).map((a) => a.answer) : [],
            text: open ? (clue.texts.find((t) => t.userId === userId)?.text ?? clue.text ?? PLACEHOLDER_TEXT) : null,
            openBox: box?.paper ?? null,
            isNew:
              !clue.used && !(open && moved.has(`hunt:${clue.id}`)) && !seen.some((s) => s.clueId === clue.id && s.state === state),
          }
        })

        // Gifts under the tree, in the order the family first found them.
        const people = family()
        const found = w.presents
          .filter(counts)
          .flatMap((p) => {
            const first = p.scans.find((s) => w.family.includes(s.userId))
            return first ? [{ present: p, first }] : []
          })
          .sort((a, b) => a.first.scannedAt.localeCompare(b.first.scannedAt))
        const players = people
          .map(({ userId: id, name }) => ({
            name,
            scans: scannedCount(w.presents, id),
            firsts: found.filter((f) => f.first.userId === id).length,
          }))
          .sort((a, b) => b.scans - a.scans || b.firsts - a.firsts || a.name.localeCompare(b.name))
        return {
          progress: {
            ...progress(w.presents, w.family),
            yours: scannedCount(w.presents, userId),
            startPercent: w.settings.startPercent,
            started: w.started,
          },
          clues,
          received: openClues(xmasRepo, userId, receivedClues(xmasRepo, w, userId)),
          openPuzzles: openPuzzles(xmasRepo, userId, w.now),
          orders: openOrders(xmasRepo, w, userId),
          solved: solvedList(xmasRepo, userId),
          leaderboard: {
            players,
            familyScans: players.reduce((sum, p) => sum + p.scans, 0),
            firsts: found.map((f, i) => ({
              number: i + 1,
              name: people.find((p) => p.userId === f.first.userId)!.name,
              at: f.first.scannedAt,
            })),
          },
        }
      }

      // Open in every phase: scan counts only, nothing about any present.
      router.get('/leaderboard', (c) => {
        const who = player(c)
        if (!who) return notPlayer(c)
        const presents = repo.listPresents()
        const players = family()
          .map(({ userId, name }) => ({ name, scans: scannedCount(presents, userId) }))
          .sort((a, b) => b.scans - a.scans || a.name.localeCompare(b.name))
        return c.json({ players })
      })

      router.get('/game', (c) => {
        const who = player(c)
        return who ? c.json(gameFor(who.userId)) : notPlayer(c)
      })

      router.post('/game/seen', (c) => {
        const who = player(c)
        if (!who) return notPlayer(c)
        if (!who.viewing) {
          const game = gameFor(who.userId)
          // Not an opened present's clue: not looked at, it is new again if the mark is cleared.
          const opened = new Set(openedPresentClues(xmasRepo).map((q) => q.id))
          repo.markSeen(who.userId, game.clues.filter((q) => !opened.has(q.id)).map((q) => ({ clueId: q.id, state: q.state })))
          // The clue list shows the puzzles' clues in full, so they are read too.
          for (const { source, id } of game.received) {
            if (source === 'word') xmasRepo.words.markSeen(id, who.userId, 'clue')
            if (source === 'connections') xmasRepo.connections.markSeen(id, who.userId, 'clue')
            if (source === 'snowflake') xmasRepo.snowflakes.markSeen(snowClueDate(id), who.userId, 'clue')
            if (source === 'tag') xmasRepo.tags.markSeen(id, who.userId)
          }
        }
        return c.json({ ok: true })
      })

      router.post('/game/clues/:id/answer', validate(answerSchema), (c) => {
        const who = player(c)
        if (!who) return notPlayer(c)
        if (who.viewing) return c.json({ error: 'Viewing as a player: answers are not recorded' }, 403)
        const w = world()
        const clue = w.clues.find((q) => String(q.id) === c.req.param('id'))
        if (!clue || clue.kind !== 'step' || !clueState(w, clue, who.userId)) return c.json({ error: 'No such step' }, 404)
        if (clueState(w, clue, who.userId) === 'unlocked') return c.json({ correct: true, game: gameFor(who.userId) })
        // Not stored or judged, so it says nothing and counts for nothing.
        if (answersLockedUntil(clue, w.now)) return c.json({ error: "You can't answer this yet" }, 403)
        // Likewise: not stored or judged, so it doesn't lengthen the wait.
        const wait = waitFor(clue, who.userId, w.now)
        if (wait) return c.json({ error: 'Wait a moment before answering again', retryAt: wait.retryAt, game: gameFor(who.userId) }, 429)
        const { answer } = c.req.valid('json')
        repo.addAttempt(clue.id, who.userId, answer)
        const given = normalizeAnswer(answer)
        const correct = stepAnswers(clue.answer).some((a) => normalizeAnswer(a) === given)
        if (correct) {
          repo.addFinds(clue.id, [who.userId], 'answer')
          // Before the answer is built, so a solved puzzle shows in it.
          xmasRepo.mysteries.sync()
        }
        return c.json({ correct, game: gameFor(who.userId) })
      })

      // ── Admin ──

      const boxOf = (giftId: number | null) => (giftId === null ? null : (xmasRepo.getGift(giftId)?.boxId.toUpperCase() ?? null))

      const adminGame = () => {
        const w = world()
        const attempts = repo.listAttempts()
        const options = requirementOptions(xmasRepo).filter((o) => o.type !== 'hunt' && o.type !== 'tag')
        return {
          opensAfterOptions: options,
          settings: w.settings,
          progress: { ...progress(w.presents, w.family), started: w.started },
          players: family(),
          clues: w.clues.map((clue) => {
            const opens = w.presents.find((p) => p.giftId === clue.opensGiftId)
            const after = clue.opensAfter
            const needed = everyonePlayers(w.family)
            return {
              ...clue,
              // Who a clue for everyone still waits on.
              ...(after?.everyone && { missing: family().filter((p) => needed.includes(p.userId) && !w.solved(after, p.userId)) }),
              answer: stepAnswers(clue.answer)[0] ?? null,
              answers: stepAnswers(clue.answer),
              opensAfterLabel: options.find((o) => o.type === after?.type && o.id === after?.id)?.label ?? null,
              boxId: boxOf(clue.giftId),
              opensBoxId: boxOf(clue.opensGiftId),
              // The notice names the box by its paper, so it needs one.
              opensPaper: opens?.paper ?? null,
              status: family().map((p) => ({
                ...p,
                unlocked: clueState(w, clue, p.userId) === 'unlocked',
                // Sees it, to answer or solved; and whether what it opens after holds it back.
                open: clueState(w, clue, p.userId) !== null,
                waiting: isWaiting(w, clue, p.userId),
                attempts: attempts.filter((a) => a.clueId === clue.id && a.userId === p.userId).length,
              })),
            }
          }),
        }
      }

      router.get('/admin/game', (c) => c.json(adminGame()))

      // Every typed answer to the steps, newest first, marked right or wrong as
      // the step judges it now. Optional filters: ?clueId= and ?userId=.
      router.get('/admin/game/answers', (c) => {
        const clueId = Number(c.req.query('clueId')) || null
        const userId = Number(c.req.query('userId')) || null
        const clues = repo.listClues().filter((q) => q.kind === 'step')
        const names = new Map(family().map((p) => [p.userId, p.name]))
        const answers = repo
          .listAttempts()
          .filter((a) => (!clueId || a.clueId === clueId) && (!userId || a.userId === userId))
          .flatMap((a) => {
            const clue = clues.find((q) => q.id === a.clueId)
            if (!clue) return []
            const given = normalizeAnswer(a.answer)
            return [{
              clueId: clue.id,
              step: clue.label,
              userId: a.userId,
              name: names.get(a.userId) ?? `User ${a.userId}`,
              answer: a.answer,
              at: a.createdAt,
              right: stepAnswers(clue.answer).some((r) => normalizeAnswer(r) === given),
            }]
          })
          .reverse()
        return c.json({ steps: clues.map((q) => ({ id: q.id, label: q.label })), players: family(), answers })
      })

      router.put('/admin/game/settings', validate(settingsSchema), (c) => {
        repo.saveSettings(c.req.valid('json'))
        return c.json(adminGame())
      })

      // The input as stored, or why it can't be.
      const toClue = (input: z.infer<typeof clueSchema>, id: number | null): XmasClueInput | string => {
        const { kind } = input
        let giftId: number | null = null
        if (kind === 'gift') {
          const gift = input.boxId ? xmasRepo.getGiftByBoxId(input.boxId) : null
          if (!gift) return 'No present with that box ID'
          giftId = gift.id
        }
        let opensGiftId: number | null = null
        if (input.opensBoxId) {
          const gift = xmasRepo.getGiftByBoxId(input.opensBoxId)
          if (!gift) return 'No box with that ID to open'
          opensGiftId = gift.id
        }
        let publicId: string | null = null
        if (kind === 'place' && input.tagId) {
          // The whole tag URL may be pasted.
          const tag = xmasRepo.getTag(input.tagId.replace(/\/+$/, '').split('/').pop()!)
          if (!tag) return 'No such tag'
          if (tag.retired) return "This tag isn't in use"
          const current = id === null ? null : repo.getClue(id)?.publicId
          if (tag.assigned && tag.publicId !== current) return 'Tag already assigned'
          publicId = tag.publicId
        }
        const requiresId = kind === 'step' ? (input.requiresId ?? null) : null
        for (let next = requiresId; next !== null; next = repo.getClue(next)!.requiresId) {
          if (next === id) return 'Steps can not require each other'
          if (!repo.getClue(next)) return 'No such required clue'
        }
        const before = id === null ? null : repo.getClue(id)
        const step = kind === 'step'
        const takesAfter = step || kind === 'gift'
        if (step && input.opensAfter?.everyone) return "Only a present's clue can wait for everyone"
        const after = !takesAfter ? null : input.opensAfter === undefined ? (before?.opensAfter ?? null) : input.opensAfter
        if (!step && after && after.type !== 'mystery') return "A present's clue can only wait for a story puzzle"
        const opensAfter = after && { type: after.type, id: after.id, ...(!step && after.everyone && { everyone: true }) }
        const opensAfterLost = takesAfter && input.opensAfter === undefined && !!before?.opensAfterLost
        if (input.opensAfter && takesAfter && !requirementOptions(xmasRepo).some((o) => o.type === input.opensAfter!.type && o.id === input.opensAfter!.id)) {
          return input.opensAfter.type === 'mystery' ? 'No such story puzzle' : 'No such daily game'
        }
        const waits = [requiresId === null ? null : { type: 'hunt' as const, id: requiresId }, opensAfter].filter((r) => r !== null)
        if (id !== null && makesLoop(xmasRepo, { type: 'hunt', id }, waits)) {
          return 'That would be a loop: the story puzzle waits for this step'
        }
        const answers = (input.answers ?? [input.answer ?? '']).filter((a) => a)
        if (step && !(answers.length && answers.every((a) => normalizeAnswer(a)))) return 'A step needs an answer'
        // Both sent and disagreeing: one of the two edits would be silently lost.
        if (step && input.answers && input.answer && input.answer !== answers[0]) return 'answer must be the first of answers'
        if (kind === 'timed' && !input.releaseAt) return 'A timed unlock needs a time'
        const answerFrom = !step ? null : input.answerFrom === undefined ? (before?.answerFrom ?? null) : input.answerFrom
        return {
          kind,
          answerFrom,
          label: input.label,
          text: input.text || null,
          prompt: kind === 'step' ? input.prompt || null : null,
          answer: step ? answers.join('\n') : null,
          releaseAt: input.releaseAt ?? null,
          needsStart: input.needsStart,
          requiresId,
          giftId,
          publicId,
          opensGiftId,
          opensAfter,
          opensAfterLost,
          texts: input.texts.filter((t) => t.text && family().some((p) => p.userId === t.userId)),
        }
      }

      const save = (c: Context<AppEnv>, id: number | null, input: z.infer<typeof clueSchema>) => {
        // Refused, not dropped: the clue would otherwise wait for nothing.
        if (input.kind === 'gift' && input.requiresId != null) {
          return c.json({ error: "A present's clue can't take requiresId: use opensAfter, a story puzzle" }, 400)
        }
        const clue = toClue(input, id)
        if (typeof clue === 'string') return c.json({ error: clue }, 422)
        if (repo.saveClue(id, clue) === false) return c.json({ error: 'That present or tag already has a clue' }, 409)
        // A tag on a clue has been, or is about to be, written and hidden.
        if (clue.publicId) xmasRepo.markWritten(clue.publicId)
        return c.json(adminGame())
      }
      const noClue = (c: Context<AppEnv>) => c.json({ error: 'No such clue' }, 404)
      const found = (c: Context<AppEnv>) => repo.getClue(Number(c.req.param('id')))

      router.post('/admin/game/clues', validate(clueSchema), (c) => save(c, null, c.req.valid('json')))
      router.put('/admin/game/clues/:id', validate(clueSchema), (c) => {
        const clue = found(c)
        return clue ? save(c, clue.id, c.req.valid('json')) : noClue(c)
      })
      router.delete('/admin/game/clues/:id', (c) =>
        repo.deleteClue(Number(c.req.param('id'))) ? c.json(adminGame()) : noClue(c)
      )

      router.put('/admin/game/clues/:id/used', validate(usedSchema), (c) =>
        repo.setUsed(Number(c.req.param('id')), c.req.valid('json').used) ? c.json(adminGame()) : noClue(c)
      )

      // Hide a scanned blank tag for a place clue.
      router.post('/admin/game/clues/:id/tag', validate(tagSchema), (c) => {
        const clue = found(c)
        if (!clue || clue.kind !== 'place') return noClue(c)
        const tag = xmasRepo.getTag(c.req.valid('json').publicId)
        if (!tag) return c.json({ error: 'No such tag' }, 404)
        if (tag.retired || tag.assigned || tag.game) return c.json({ error: 'Tag already used' }, 409)
        repo.saveClue(clue.id, { ...clue, publicId: tag.publicId })
        xmasRepo.markWritten(tag.publicId)
        return c.json(adminGame())
      })

      router.post('/admin/game/clues/:id/unlock', validate(unlockSchema), (c) => {
        const clue = found(c)
        if (!clue) return noClue(c)
        const { userId } = c.req.valid('json')
        const ids = family().map((p) => p.userId).filter((id) => userId === 'family' || id === userId)
        if (ids.length === 0) return c.json({ error: 'No such player' }, 404)
        repo.addFinds(clue.id, ids, 'admin')
        return c.json(adminGame())
      })

      // A tag that will not scan: the present counts as found, and its clue is everyone's.
      router.post('/admin/game/failsafe', validate(failsafeSchema), (c) => {
        const gift = xmasRepo.getGiftByBoxId(c.req.valid('json').boxId)
        if (!gift || gift.retired) return c.json({ error: 'No present with that box ID' }, 404)
        repo.addFailsafe(gift.id)
        const clue = repo.listClues().find((q) => q.giftId === gift.id)
        if (clue) repo.addFinds(clue.id, family().map((p) => p.userId), 'admin')
        return c.json({ ...adminGame(), unlockedClue: clue?.label ?? null })
      })
    },
  }
}
