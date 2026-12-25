import { Hono, type Context } from 'hono'
import { getCookie } from 'hono/cookie'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import { XMAS_SIZES, type IApiTokenRepository, type ISessionRepository, type IXmasRepository, type XmasGift } from '../repositories/interfaces'
import { createRequireAdminOrAdminTokenMiddleware } from '../middleware/auth'
import type { AppEnv } from '../types'
import { hashSessionToken, SESSION_COOKIE } from '../utils/session'
import { parseXmasCode } from '../utils/xmasCode'
import { parseXmasStatus, XMAS_EVERYONE, XMAS_STATUSES } from '../utils/xmasStatus'
import { XMAS_PHASES, XMAS_STAGES, XMAS_THEMES, xmasStage, type XmasStage } from '../utils/xmasSystem'
import { fakeTime, fakeToday, xmasNow } from '../utils/xmasClock'
import { xmasDate } from '../utils/xmasDay'
import { env } from '../env'
import { addXmasDevTodayRoutes } from './xmasDevToday'
import { addXmasWordRoutes } from './xmasWords'
import { createXmasGame } from './xmasGame'
import { counts, hasGift } from '../utils/xmasGame'
import { addXmasConnectionsRoutes } from './xmasConnections'
import { addXmasSnowflakeRoutes } from './xmasSnowflake'
import { addXmasHintRoutes } from './xmasHints'
import { addXmasBoardRoutes } from './xmasBoards'
import { addXmasResetRoutes } from './xmasReset'
import { addXmasDevSolveRoutes } from './xmasDevSolve'
import { addXmasTauntRoutes } from './xmasTaunts'
import { addXmasPresentRoutes } from './xmasPresents'
import { addXmasCalendarRoutes } from './xmasCalendar'
import { addXmasDecoderRoutes } from './xmasDecoder'
import { addXmasTerminalRoutes } from './xmasTerminal'
import { addXmasTagRoutes } from './xmasTags'
import { createChosen } from './xmasChosenIds'
import { checkBoxId, takeBoxId } from './xmasBoxIds'
import { XMAS_ID_ALPHABET, XMAS_ID_LENGTH } from '../utils/xmasIds'
import { addXmasTagOrderRoutes } from './xmasTagOrder'
import { addXmasMysteryRoutes } from './xmasMysteries'
import { addXmasFinaleRoutes } from './xmasFinale'
import { addXmasFinalePlayRoutes, playsFinale } from './xmasFinalePlay'
import { funOnScreen } from '../utils/xmasFinaleKinds'

// Always the production host: these URLs are written onto physical tags.
const TAG_URL_BASE = 'https://xmas.branam.us/g/'
const tagUrl = (publicId: string) => `${TAG_URL_BASE}${publicId}`
const NOT_IN_USE = "This tag isn't in use"
const UNKNOWN_CODE = { error: 'Nothing has that code' }
// A tag only a finale game uses, while it does not count.
const IDLE = { error: 'There is nothing here right now', idle: true }

const recipientSchema = z.string().trim().min(1).max(50).nullable().optional()
const noteSchema = z.string().trim().max(200).nullable().optional()
const paperSchema = z.string().trim().max(100).nullable().optional()

const noGiftToOpenAfter = (id: number) => `No such gift to open after: ${id}`

// Either a number of new IDs (80 if neither is given) or the admin's own.
const createTagsSchema = z
  .object({ count: z.number().int().min(1).max(200).optional(), ids: z.array(z.string()).optional() })
  .refine((body) => body.count === undefined || body.ids === undefined, 'Give count or ids, not both')
const notesSchema = z.string().trim().max(2000).nullable().optional()
const statusSchema = z.enum(XMAS_STATUSES).optional()
const giftFields = {
  recipient: recipientSchema,
  note: noteSchema,
  paper: paperSchema,
  status: statusSchema,
  notes: notesSchema,
  size: z.enum(XMAS_SIZES).nullable().optional(),
  openAfter: z.number().int().nullable().optional(),
}

// Checked by hand (cleanBoxId), so the refusal can say what is wrong.
const boxIdFields = { boxId: z.string().max(100).nullable().optional(), allowSimilar: z.boolean().optional() }

const createGiftSchema = z.object({ publicId: z.string().trim().min(1).max(20).nullish(), ...giftFields, ...boxIdFields })
const openWithSchema = z.array(z.number().int()).max(500).nullable().optional()
const updateGiftSchema = z.object({ ...giftFields, openWith: openWithSchema, ...boxIdFields })
// Strict, so a misspelled key in a hand-made file is reported rather than dropped.
const importSchema = z.object({
  gifts: z
    .array(
      z
        .object({
          name: z.string().trim().min(1).max(200),
          recipient: z.string().trim().max(50).nullish(),
          status: z
            .string()
            .nullish()
            .transform((text, ctx) => {
              if (!text?.trim()) return 'not_purchased' as const
              const status = parseXmasStatus(text)
              if (status) return status
              ctx.addIssue({ code: z.ZodIssueCode.custom, message: `unknown status "${text}"` })
              return z.NEVER
            }),
          notes: z.string().trim().max(2000).nullish(),
        })
        .strict()
    )
    .min(1)
    .max(500),
})
const oldTagSchema = z.enum(['retire', 'free']).default('retire')
const armSchema = z.object({ oldTag: oldTagSchema })
const linkSchema = z.object({ publicId: z.string().trim().min(1).max(20), oldTag: oldTagSchema })
// An opened tag, or the box ID of a present typed by hand that has no tag.
const scanSchema = z.union([
  z.object({ publicId: z.string().trim().min(1).max(20) }),
  z.object({ boxId: z.string().trim().min(1).max(20) }),
])

const phaseSchema = z.object({ phase: z.enum(XMAS_PHASES) })

const themeSchema = z.object({ theme: z.enum(XMAS_THEMES) })

const systemName = z.string().trim().min(1).max(40)
const stageDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/)
const stageLines = z.array(z.string().trim().min(1).max(200)).max(30)
const systemSchema = z.object({
  systemName,
  goodAiName: systemName,
  stageDates: z
    .object({ failing: stageDate, takeover: stageDate })
    .refine((d) => d.failing <= d.takeover, 'Stage dates are out of order'),
  lines: z.object({ 1: stageLines, 2: stageLines, 3: stageLines }),
  decoyNames: z.array(z.string().trim().min(1).max(50)).max(100),
})

const restoredSchema = z.object({ restored: z.boolean() })

const easierSchema = z.object({ easier: z.boolean() })
const typeCodeSchema = z.object({ typeCode: z.boolean() })

// Box IDs are shown in capitals, to be copied by hand.
const adminGift = (gift: XmasGift) => ({
  ...gift,
  boxId: gift.boxId.toUpperCase(),
  url: gift.publicId && tagUrl(gift.publicId),
})

const validate = <T extends z.ZodTypeAny>(schema: T) =>
  zValidator('json', schema, (result, c) => {
    if (!result.success) return c.json({ error: result.error.flatten() }, 422)
  })

/** The player theme, readable signed out: the login screen is themed too. Mount before auth. */
export function createXmasThemeRouter(xmasRepo: IXmasRepository) {
  const router = new Hono<AppEnv>()
  router.get('/theme', (c) => c.json({ theme: xmasRepo.getSystemSettings().theme }))
  // The game day by the server's clock, so an open page knows when it turns.
  router.get('/day', (c) => c.json({ date: xmasDate(xmasNow(xmasRepo)) }))
  return router
}

export function createXmasRouter(
  xmasRepo: IXmasRepository,
  sessionRepo: ISessionRepository,
  tokenRepo: IApiTokenRepository
) {
  const router = new Hono<AppEnv>()
  const game = createXmasGame(xmasRepo)

  // `?viewAs=<userId>` lets the admin see a player's pages. Only user 1 with a
  // session cookie gets it; from anyone else it is ignored. Returns undefined when
  // not viewing as, null when the admin asked for someone who is not a player.
  const viewedPlayer = (c: Context<AppEnv>): number | null | undefined => {
    const viewAs = c.req.query('viewAs')
    if (viewAs === undefined || c.get('userId') !== 1 || c.req.header('Authorization')) return undefined
    const token = getCookie(c, SESSION_COOKIE)
    if (!token || sessionRepo.findByHash(hashSessionToken(token))?.userId !== 1) return undefined
    return xmasRepo.listFamily()?.find((p) => String(p.userId) === viewAs)?.userId ?? null
  }

  // What the broken-system page shows at a stage. It takes no gift, so it cannot
  // depend on one: the names are everyone a gift could be for, plus the decoys.
  const systemPage = (stage: XmasStage) => {
    const { systemName, goodAiName, lines, decoyNames } = xmasRepo.getSystemSettings()
    return {
      stage,
      systemName,
      goodAiName,
      lines: stage === 4 ? [] : lines[stage],
      names: [...new Set([...xmasRepo.listRecipients().filter((n) => n !== XMAS_EVERYONE), ...decoyNames])],
    }
  }
  const todayStage = () => xmasStage(xmasDate(xmasNow(xmasRepo)), xmasRepo.getSystemSettings())

  const isLive = () => xmasRepo.getSystemSettings().phase === 'live'
  // The game and clue pages work in present opening too; all else there keeps to `isLive`.
  const isPlaying = () => xmasRepo.getSystemSettings().phase !== 'prelaunch'

  // Whatever a request changed, any solve it made is recorded. Reading writes none.
  router.use('*', async (c, next) => {
    await next()
    if (c.req.method !== 'GET') xmasRepo.mysteries.sync()
  })

  // ── Player routes: responses carry nothing about any gift (the present routes
  // in ./xmasPresents, for unlocked presents, are the exception) ──

  // Before launch players
  // (and the admin viewing as one) are refused every game and clue route. Must be registered before those routes.
  for (const path of ['/words/*', '/connections/*', '/snowflakes/*', '/game/*', '/calendar/*', '/boards/*', '/solved/*', '/decoder/*', '/hints/*']) {
    router.use(path, async (c, next) => {
      const asPlayer = c.get('userId') !== 1 || viewedPlayer(c) !== undefined
      if (asPlayer && !isPlaying()) return c.json({ error: 'Not open yet' }, 403)
      await next()
    })
  }

  // What the admin set, for the System screen's control.
  const devSetting = () => {
    const fake = xmasRepo.devToday.get()
    return { devToday: fake?.date ?? null, ...(fake?.time && { devTime: fake.time }) }
  }

  router.get('/phase', (c) => {
    // For the banner on every screen; the field is absent without a fake date.
    const devToday = fakeToday(xmasRepo)
    const devTime = fakeTime(xmasRepo)
    return c.json({
      live: isLive(),
      playing: isPlaying(),
      opening: xmasRepo.getSystemSettings().phase === 'opening',
      ...(devToday && { devToday }),
      ...(devTime && { devTime }),
      // Absent unless the finale is on and the caller plays in it.
      ...(playsFinale(xmasRepo, c.get('userId')) && { finale: true, ...(funOnScreen(xmasRepo.finale) && { funGame: true }) }),
      // Only one's own (or the viewed player's): nobody is told who else has it.
      ...(xmasRepo.canTypeCode(viewedPlayer(c) ?? c.get('userId')) && { typeCode: true }),
    })
  })

  addXmasFinalePlayRoutes(router, xmasRepo)

  // The present a typed box code means: only for someone with Typing codes on.
  const typedGift = (boxId: string, userId: number | null) => {
    if (userId === null || !xmasRepo.canTypeCode(userId)) return null
    const gift = xmasRepo.getGiftByBoxId(boxId)
    return gift && !gift.retired ? gift : null
  }

  // Which page a typed code opens. It records nothing: the page it leads to does
  // what opening it on a phone does. A present's box code leads to its tag's page,
  // or with no tag to the box's own, which registers it the same way.
  router.get('/codes', (c) => {
    const viewed = viewedPlayer(c)
    const userId = viewed === undefined ? c.get('userId') : viewed
    const code = parseXmasCode(c.req.query('code') ?? '')
    if (code) {
      if (xmasRepo.tags.getTag(code)) return c.json({ kind: 'clue' as const, publicId: code })
      if (xmasRepo.getTag(code)) return c.json({ kind: 'gift' as const, publicId: code })
      const gift = typedGift(code, userId)
      if (gift?.publicId) return c.json({ kind: 'gift' as const, publicId: gift.publicId })
      if (gift) return c.json({ kind: 'box' as const, boxId: gift.boxId })
    }
    return c.json(UNKNOWN_CODE, 404)
  })

  router.get('/system', (c) => c.json(systemPage(todayStage())))

  router.get('/scans', (c) => {
    const viewed = viewedPlayer(c)
    if (viewed === null) return c.json({ error: 'No such player' }, 404)
    const userId = viewed ?? c.get('userId')
    // Opened presents the player never scanned: no row, but they count for every family member.
    const openedOthers = xmasRepo.listFamily()?.some((p) => p.userId === userId)
      ? xmasRepo.game.listPresents().filter((p) => counts(p) && hasGift(p, userId) && !p.scans.some((s) => s.userId === userId)).length
      : 0
    return c.json({ gifts: xmasRepo.listScanned(userId), openedOthers })
  })

  // Opening a gift from My gifts: only one on the caller's list, and nothing is recorded.
  router.get('/scans/:ref', (c) => {
    const viewed = viewedPlayer(c)
    if (viewed === null) return c.json({ error: 'No such player' }, 404)
    const userId = viewed ?? c.get('userId')
    const giftId = xmasRepo.findScanned(userId, Number(c.req.param('ref')))
    if (giftId === null) return c.json({ error: 'No such gift' }, 404)
    return c.json(isLive() && game.giftUnlocked(giftId, userId) ? { unlocked: true } : {})
  })

  const noGift = (c: Context<AppEnv>, publicId: string) =>
    c.json(xmasRepo.finale.usesTag(publicId) ? IDLE : { error: 'No such gift' }, 404)

  // What a scan says about a gift's open clue: its text too, unless the scan leads
  // to the present page instead. `record` marks this one clue seen.
  const scannedClue = (gift: XmasGift, userId: number, record: boolean) => {
    if (!isLive() || !game.giftUnlocked(gift.id, userId)) return {}
    const clue = presents.showsPresent(gift, userId) ? null : game.giftClue(gift.id, userId, record)
    return { unlocked: true, ...(clue && { clue }) }
  }

  router.post('/scans', validate(scanSchema), (c) => {
    const body = c.req.valid('json')
    const viewed = viewedPlayer(c)
    if (viewed === null) return c.json({ error: 'No such player' }, 400)
    const userId = viewed ?? c.get('userId')
    const publicId = 'publicId' in body ? body.publicId : null
    if (publicId && xmasRepo.getTag(publicId)?.retired) return c.json({ error: NOT_IN_USE }, 410)
    const gift = 'boxId' in body ? typedGift(body.boxId, userId) : xmasRepo.getGiftByPublicId(body.publicId)
    // Viewing as a player answers like a scan but records nothing.
    if (viewed !== undefined) {
      if (gift) return c.json({ recorded: false, ...scannedClue(gift, userId, false) })
      if (!publicId) return c.json(UNKNOWN_CODE, 404)
      // A hidden tag is like any blank one until the games are on.
      const place = isLive() ? game.scanPlace(publicId, userId, false) : null
      return place ? c.json({ recorded: false, place: true, ...place }) : noGift(c, publicId)
    }
    const scanned = gift && xmasRepo.recordScan(publicId ?? gift.boxId, userId, publicId ? 'tag' : 'box')
    if (scanned) return c.json({ gift: scanned, ...scannedClue(gift, userId, true) }, 201)
    if (!publicId) return c.json(UNKNOWN_CODE, 404)
    // Not on a gift: it may be a tag hidden somewhere.
    const place = isLive() ? game.scanPlace(publicId, userId, true) : null
    return place ? c.json({ place: true, ...place }, 201) : noGift(c, publicId)
  })

  // ── Admin routes (user 1: session cookie, or an API token for the gift-managing agent) ──

  router.use('/admin/*', createRequireAdminOrAdminTokenMiddleware(tokenRepo, sessionRepo))

  addXmasWordRoutes(router, xmasRepo, viewedPlayer)
  game.addRoutes(router, viewedPlayer)
  addXmasConnectionsRoutes(router, xmasRepo, viewedPlayer, game.isStarted)
  addXmasSnowflakeRoutes(router, xmasRepo, viewedPlayer)
  addXmasHintRoutes(router, xmasRepo, viewedPlayer, game.isStarted)
  addXmasBoardRoutes(router, xmasRepo, viewedPlayer, game.isStarted)
  addXmasResetRoutes(router, xmasRepo)
  addXmasDevSolveRoutes(router, xmasRepo, game.isStarted)
  addXmasTauntRoutes(router, xmasRepo)
  addXmasDevTodayRoutes(router, xmasRepo)
  const presents = addXmasPresentRoutes(router, xmasRepo, viewedPlayer)
  addXmasCalendarRoutes(router, xmasRepo, viewedPlayer, game.isStarted)
  addXmasDecoderRoutes(router, xmasRepo, viewedPlayer, game.isStarted)
  addXmasTerminalRoutes(router, xmasRepo, sessionRepo, game)
  addXmasTagRoutes(router, xmasRepo, viewedPlayer, game.world)
  addXmasTagOrderRoutes(router, xmasRepo, viewedPlayer, game.world)
  addXmasFinaleRoutes(router, xmasRepo)
  addXmasMysteryRoutes(router, xmasRepo, viewedPlayer, game.world, presents.puzzlePresents)

  router.get('/admin/system', (c) =>
    // `devToday` is there (null or a date) only in development: the page shows its control by it.
    c.json({ settings: xmasRepo.getSystemSettings(), stage: todayStage(), ...(env.isDev && devSetting()) })
  )

  router.put('/admin/system', validate(systemSchema), (c) => {
    // The phase, theme and restore have their own switches; saving the form leaves them alone.
    const { phase, theme, restored } = xmasRepo.getSystemSettings()
    xmasRepo.saveSystemSettings({ ...c.req.valid('json'), phase, theme, restored })
    return c.json({ settings: xmasRepo.getSystemSettings(), stage: todayStage() })
  })

  router.put('/admin/phase', validate(phaseSchema), (c) => {
    xmasRepo.saveSystemSettings({ ...xmasRepo.getSystemSettings(), ...c.req.valid('json') })
    return c.json({ settings: xmasRepo.getSystemSettings(), stage: todayStage() })
  })

  router.put('/admin/restored', validate(restoredSchema), (c) => {
    // Switched by hand, it is the human's: starting the finale over leaves it.
    xmasRepo.finale.setRestoredByFinale(false)
    xmasRepo.saveSystemSettings({ ...xmasRepo.getSystemSettings(), ...c.req.valid('json') })
    return c.json({ settings: xmasRepo.getSystemSettings(), stage: todayStage() })
  })

  router.put('/admin/theme', validate(themeSchema), (c) => {
    xmasRepo.saveSystemSettings({ ...xmasRepo.getSystemSettings(), ...c.req.valid('json') })
    return c.json({ settings: xmasRepo.getSystemSettings(), stage: todayStage() })
  })

  // Any stage as players would see it, whatever the date or the switch.
  router.get('/admin/system/preview/:stage', (c) => {
    const stage = XMAS_STAGES.find((s) => String(s) === c.req.param('stage'))
    return stage ? c.json(systemPage(stage)) : c.json({ error: 'No such stage' }, 404)
  })

  router.get('/admin/players', (c) => {
    const family = xmasRepo.listFamily()
    return c.json({ groupFound: family !== null, players: family ?? [], recipients: xmasRepo.listRecipients() })
  })

  // Easier mode per family member. Only the admin sees the whole list.
  const easierPlayers = () => ({
    players: (xmasRepo.listFamily() ?? []).map((p) => ({ ...p, easier: xmasRepo.isEasier(p.userId) })),
  })

  router.get('/admin/easier', (c) => c.json(easierPlayers()))

  router.put('/admin/easier/:userId', validate(easierSchema), (c) => {
    const player = xmasRepo.listFamily()?.find((p) => String(p.userId) === c.req.param('userId'))
    if (!player) return c.json({ error: 'No such player' }, 404)
    xmasRepo.setEasier(player.userId, c.req.valid('json').easier)
    return c.json(easierPlayers())
  })

  // Who may type a code, per family member.
  const typeCodePlayers = () => ({
    players: (xmasRepo.listFamily() ?? []).map((p) => ({ ...p, typeCode: xmasRepo.canTypeCode(p.userId) })),
  })

  router.get('/admin/type-code', (c) => c.json(typeCodePlayers()))

  router.put('/admin/type-code/:userId', validate(typeCodeSchema), (c) => {
    const player = xmasRepo.listFamily()?.find((p) => String(p.userId) === c.req.param('userId'))
    if (!player) return c.json({ error: 'No such player' }, 404)
    xmasRepo.setTypeCode(player.userId, c.req.valid('json').typeCode)
    return c.json(typeCodePlayers())
  })

  router.get('/admin/tags', (c) =>
    c.json({ tags: xmasRepo.listTags().map((t) => ({ ...t, url: tagUrl(t.publicId) })) })
  )

  router.post('/admin/tags', validate(createTagsSchema), (c) => {
    const { count = 80, ids } = c.req.valid('json')
    let created: string[]
    if (ids) {
      const chosen = createChosen(c, xmasRepo, 'gift', ids)
      if (chosen instanceof Response) return chosen
      created = chosen
    } else {
      created = xmasRepo.createTags(count)
    }
    return c.json({ tags: created.map((publicId) => ({ publicId, assigned: false, place: false, written: false, retired: false, game: false, url: tagUrl(publicId) })) }, 201)
  })

  // For the Write tags page: stays the same tag until it is marked written.
  router.post('/admin/tags/next-unwritten', (c) => {
    const publicId = xmasRepo.nextUnwrittenTag()
    return c.json({ publicId, url: tagUrl(publicId) })
  })

  // The Written button, and the admin scanning a tag (it opened, so it is written).
  router.post('/admin/tags/:publicId/written', (c) =>
    xmasRepo.markWritten(c.req.param('publicId'))
      ? c.json({ ok: true })
      : c.json({ error: 'No such tag' }, 404)
  )

  // What did the admin just scan? A blank tag has a null gift. Not a player scan.
  router.get('/admin/tags/:publicId', (c) => {
    const tag = xmasRepo.getTag(c.req.param('publicId'))
    if (!tag) return c.json({ error: 'No such tag' }, 404)
    const gift = xmasRepo.getGiftByPublicId(tag.publicId)
    const clue = tag.place ? xmasRepo.game.listClues().find((q) => q.publicId === tag.publicId) : undefined
    return c.json({
      publicId: tag.publicId,
      retired: tag.retired,
      ...(tag.game && { game: true }),
      gift: gift && adminGift(gift),
      ...(clue && { place: { clueId: clue.id, label: clue.label } }),
    })
  })

  router.post('/admin/tags/delete-blank', (c) => c.json({ deleted: xmasRepo.deleteBlankTags() }))

  // Deletes any tag, with its gift and the gift's scans.
  router.delete('/admin/tags/:publicId', (c) =>
    xmasRepo.deleteTag(c.req.param('publicId'))
      ? c.json({ deleted: true })
      : c.json({ error: 'No such tag' }, 404)
  )

  const setRetired = (c: Context<AppEnv>, retired: boolean) => {
    const result = xmasRepo.setRetired(c.req.param('publicId')!, retired)
    if (result.ok) return c.json({ retired })
    return result.error === 'unknown-tag'
      ? c.json({ error: 'No such tag' }, 404)
      : c.json({ error: 'Tag has a gift' }, 409)
  }
  router.post('/admin/tags/:publicId/retire', (c) => setRetired(c, true))
  router.post('/admin/tags/:publicId/unretire', (c) => setRetired(c, false))

  router.get('/admin/gifts', (c) => c.json({ gifts: xmasRepo.listGifts().map(adminGift) }))

  router.get('/admin/papers', (c) => c.json({ papers: xmasRepo.listPapers() }))

  router.post('/admin/gifts', validate(createGiftSchema), (c) => {
    const { publicId, recipient, note, paper, status, notes, size, openAfter, boxId, allowSimilar } = c.req.valid('json')
    if (openAfter != null && !xmasRepo.getGift(openAfter)) return c.json({ error: noGiftToOpenAfter(openAfter) }, 422)
    // Blank asks for a random one.
    const chosen = boxId?.trim() ? takeBoxId(c, xmasRepo, boxId, allowSimilar) : undefined
    if (chosen instanceof Response) return chosen
    const result = xmasRepo.createGift(publicId ?? null, recipient ?? null, note || null, paper || null, {
      status,
      notes: notes || null,
      size,
      openAfter,
      boxId: chosen,
    })
    if (!result.ok) {
      return result.error === 'unknown-tag'
        ? c.json({ error: 'No such tag' }, 404)
        : c.json({ error: result.error === 'tag-retired' ? NOT_IN_USE : 'Tag already assigned' }, 409)
    }
    return c.json({ gift: adminGift(result.gift) }, 201)
  })

  router.post(
    '/admin/gifts/import',
    zValidator('json', importSchema, (result, c) => {
      if (result.success) return
      // "gift 3, status: ..." (counting from 1), so the file can be fixed.
      const issue = result.error.issues[0]
      const [, index, ...rest] = issue.path
      const where = typeof index === 'number' ? `gift ${index + 1}${rest.length ? `, ${rest.join('.')}` : ''}: ` : ''
      return c.json({ error: `${where}${issue.message}` }, 422)
    }),
    (c) => {
      // A recipient typed in another case takes the known spelling. "Mom", "Dad"
      // and the names they stand for are read back as Mom and Dad.
      const known = xmasRepo.listRecipients()
      const spelled = (name: string) => known.find((k) => k.toLowerCase() === name.toLowerCase()) ?? name
      const { added, skipped } = xmasRepo.splitImport(
        c.req.valid('json').gifts.map((g) => ({
          note: g.name,
          recipient: g.recipient ? spelled(g.recipient) : null,
          status: g.status,
          notes: g.notes || null,
        }))
      )
      return c.json(
        { gifts: xmasRepo.importGifts(added).map(adminGift), skipped: skipped.map((g) => ({ name: g.note, recipient: g.recipient })) },
        201
      )
    }
  )

  const giftId = (c: Context<AppEnv>) => {
    const id = Number(c.req.param('id'))
    return Number.isInteger(id) ? id : null
  }

  router.post('/admin/gifts/:id/tag', validate(linkSchema), (c) => {
    const id = giftId(c)
    if (id === null) return c.json({ error: 'Invalid gift ID' }, 422)
    const { publicId, oldTag } = c.req.valid('json')
    const result = xmasRepo.linkTag(id, publicId, oldTag)
    if (result.ok) return c.json({ gift: adminGift(result.gift) })
    if (result.error === 'unknown-gift') return c.json({ error: 'No such gift' }, 404)
    if (result.error === 'unknown-tag') return c.json({ error: 'No such tag' }, 404)
    const reason = {
      'gift-retired': 'This present is retired',
      'tag-retired': NOT_IN_USE,
      'tag-assigned': 'Tag already assigned',
    }[result.error]
    return c.json({ error: reason }, 409)
  })

  // "Scan tag now": kept on the server, as the scan opens in another tab.
  const armed = () => {
    const record = xmasRepo.getArmed()
    const gift = record && xmasRepo.getGift(record.giftId)
    if (!record || !gift) return null
    return {
      gift: adminGift(gift),
      oldTag: record.oldTag,
      // Counted here, so a phone with a wrong clock still counts down right.
      secondsLeft: Math.ceil((Date.parse(record.expiresAt) - Date.now()) / 1000),
    }
  }
  router.get('/admin/arm', (c) => c.json({ armed: armed() }))
  router.delete('/admin/arm', (c) => {
    xmasRepo.disarm()
    return c.json({ armed: null })
  })
  router.post('/admin/gifts/:id/arm', validate(armSchema), (c) => {
    const id = giftId(c)
    if (id === null) return c.json({ error: 'Invalid gift ID' }, 422)
    const gift = xmasRepo.getGift(id)
    if (!gift) return c.json({ error: 'No such gift' }, 404)
    if (gift.retired) return c.json({ error: 'This present is retired' }, 409)
    xmasRepo.arm(id, c.req.valid('json').oldTag)
    return c.json({ armed: armed() })
  })

  // For the site's Box ID field: what may be typed and, given `boxId`, what saving
  // it (on gift `giftId`, else a new one) would run into. Changes nothing.
  router.get('/admin/box-id', (c) => {
    const typed = c.req.query('boxId')
    const rules = { allowed: XMAS_ID_ALPHABET.toUpperCase(), length: XMAS_ID_LENGTH }
    if (typed === undefined) return c.json({ ...rules, similar: [] })
    if (!typed.trim()) return c.json({ error: 'A present always has a box ID' }, 422)
    const giftId = c.req.query('giftId')
    const checked = checkBoxId(c, xmasRepo, typed, giftId === undefined ? undefined : Number(giftId))
    return checked instanceof Response ? checked : c.json({ ...rules, similar: checked.similar })
  })

  router.get('/admin/gifts/:id', (c) => {
    const id = giftId(c)
    if (id === null) return c.json({ error: 'Invalid gift ID' }, 422)
    const gift = xmasRepo.getGift(id)
    if (!gift) return c.json({ error: 'No such gift' }, 404)
    return c.json({ gift: adminGift(gift) })
  })

  router.delete('/admin/gifts/:id', (c) => {
    const id = giftId(c)
    if (id === null) return c.json({ error: 'Invalid gift ID' }, 422)
    return xmasRepo.deleteGift(id) ? c.json({ deleted: true }) : c.json({ error: 'No such gift' }, 404)
  })

  router.get('/admin/gifts/box/:boxId', (c) => {
    const gift = xmasRepo.getGiftByBoxId(c.req.param('boxId'))
    if (!gift) return c.json({ error: 'No such gift' }, 404)
    return c.json({ gift: adminGift(gift) })
  })

  const setGiftRetired = (c: Context<AppEnv>, retired: boolean) => {
    const id = Number(c.req.param('id'))
    if (!Number.isInteger(id)) return c.json({ error: 'Invalid gift ID' }, 422)
    const gift = xmasRepo.setGiftRetired(id, retired)
    if (!gift) return c.json({ error: 'No such gift' }, 404)
    return c.json({ gift: adminGift(gift) })
  }
  router.post('/admin/gifts/:id/retire', (c) => setGiftRetired(c, true))
  router.post('/admin/gifts/:id/unretire', (c) => setGiftRetired(c, false))

  router.patch('/admin/gifts/:id', validate(updateGiftSchema), (c) => {
    const id = Number(c.req.param('id'))
    if (!Number.isInteger(id)) return c.json({ error: 'Invalid gift ID' }, 422)
    const { recipient, note, paper, status, notes, openWith, size, openAfter, boxId, allowSimilar } = c.req.valid('json')
    if (openAfter != null) {
      if (openAfter === id) return c.json({ error: 'A gift cannot be opened after itself' }, 422)
      if (!xmasRepo.getGift(openAfter)) return c.json({ error: noGiftToOpenAfter(openAfter) }, 422)
      if (xmasRepo.openAfterLoops(id, openAfter)) {
        return c.json({ error: 'That would loop: that gift is already opened after this one' }, 422)
      }
    }
    if (openWith?.length) {
      if (openWith.includes(id)) return c.json({ error: 'A gift cannot be opened together with itself' }, 422)
      const unknown = openWith.filter((other) => !xmasRepo.getGift(other))
      if (unknown.length) return c.json({ error: `No such gift to open together with: ${unknown.join(', ')}` }, 422)
    }
    let chosen: string | undefined
    if (boxId !== undefined) {
      if (!boxId?.trim()) return c.json({ error: 'A present always has a box ID' }, 422)
      if (!xmasRepo.getGift(id)) return c.json({ error: 'No such gift' }, 404)
      const taken = takeBoxId(c, xmasRepo, boxId, allowSimilar, id)
      if (taken instanceof Response) return taken
      chosen = taken
    }
    const gift = xmasRepo.updateGift(id, {
      boxId: chosen,
      openWith: openWith === null ? [] : openWith,
      size,
      openAfter,
      recipient,
      status,
      notes: notes === '' ? null : notes,
      note: note === '' ? null : note,
      paper: paper === '' ? null : paper,
    })
    if (!gift) return c.json({ error: 'No such gift' }, 404)
    return c.json({ gift: adminGift(gift) })
  })

  // The admin's own "Mark opened": a present already opened keeps its mark.
  router.post('/admin/gifts/:id/opened', (c) => {
    const id = giftId(c)
    if (id === null) return c.json({ error: 'Invalid gift ID' }, 422)
    // An admin's edit time: the real clock.
    xmasRepo.markOpened([id], c.get('userId'), new Date().toISOString())
    const gift = xmasRepo.getGift(id)
    if (!gift) return c.json({ error: 'No such gift' }, 404)
    return c.json({ gift: adminGift(gift) })
  })

  // Unlock a present for its recipient ahead of present opening, or lock it again.
  const setUnlocked = (c: Context<AppEnv>, unlocked: boolean) => {
    const id = giftId(c)
    if (id === null) return c.json({ error: 'Invalid gift ID' }, 422)
    const gift = xmasRepo.setUnlocked(id, unlocked)
    if (!gift) return c.json({ error: 'No such gift' }, 404)
    return c.json({ gift: adminGift(gift) })
  }
  router.post('/admin/gifts/:id/unlocked', (c) => setUnlocked(c, true))
  router.delete('/admin/gifts/:id/unlocked', (c) => setUnlocked(c, false))

  // Undo of "opened".
  router.delete('/admin/gifts/:id/opened', (c) => {
    const id = giftId(c)
    if (id === null) return c.json({ error: 'Invalid gift ID' }, 422)
    const gift = xmasRepo.clearOpened(id)
    if (!gift) return c.json({ error: 'No such gift' }, 404)
    return c.json({ gift: adminGift(gift) })
  })

  return router
}
