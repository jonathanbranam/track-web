// The registry of finale game kinds: what each one's settings may hold. A new
// kind is added to XMAS_GAME_KINDS (repositories/interfaces) and here.
import { z } from 'zod'
import type { XmasGameKind, XmasPlayer } from '../repositories/interfaces'
import { normalizeAnswer } from './xmasGame'
import { PUZZLE_SYMBOLS } from './xmasPuzzleStep'
import { TEST_BUTTONS } from './xmasTestMode'

const MAX_QUESTIONS = 100

const choices = z
  .array(z.string().trim().min(1).max(100))
  .min(2, 'needs at least 2 choices')
  .max(10, 'takes at most 10 choices')
  .refine((all) => new Set(all.map((c) => c.toLowerCase())).size === all.length, 'choices must differ')

const prompt = z.string().trim().min(1).max(300)
const timeLimitSeconds = z.number().int().min(5).max(3600).optional()

const questions = <T extends z.ZodTypeAny>(question: T) =>
  z.array(question).min(1, 'needs at least 1 question').max(MAX_QUESTIONS)

const none = z.object({}).strict()

const choiceQuestion = z
  .object({ text: prompt, choices, correct: z.number().int().min(0) })
  .strict()
  .refine((q) => q.correct < q.choices.length, { message: 'is not one of the choices', path: ['correct'] })

// Put in order: `items` are in their right order.
const orderQuestion = z
  .object({
    text: prompt,
    items: z
      .array(z.string().trim().min(1).max(100))
      .min(3, 'needs at least 3 items')
      .max(8, 'takes at most 8 items')
      .refine((all) => new Set(all.map((i) => i.toLowerCase())).size === all.length, 'items must differ'),
  })
  .strict()

// A quiz question is one or the other; `items` says which, so that an error names its field.
const quizQuestion = z.unknown().transform((q, ctx) => {
  const schema = q && typeof q === 'object' && 'items' in q ? orderQuestion : choiceQuestion
  const result = schema.safeParse(q)
  if (result.success) return result.data
  result.error.issues.forEach((issue) => ctx.addIssue(issue))
  return z.NEVER
})

const quiz = z.object({ questions: questions(quizQuestion), timeLimitSeconds }).strict()

const howWell = (family: XmasPlayer[]) =>
  z
    .object({
      questions: questions(
        z
          .object({
            text: prompt,
            choices,
            // One family player's account ID, or each of them in turn.
            subject: z.union([z.literal('everybody'), z.number().int()], {
              errorMap: () => ({ message: 'must be a family player\'s userId or "everybody"' }),
            }),
          })
          .strict()
          .refine((q) => q.subject === 'everybody' || family.some((p) => p.userId === q.subject), {
            message: 'is not a family player (see GET /api/xmas/admin/players)',
            path: ['subject'],
          })
      ),
      timeLimitSeconds,
    })
    .strict()

const tagOf = (knownTag: (publicId: string) => boolean) =>
  z.string().trim().toLowerCase().min(1).max(20).refine(knownTag, 'is not a tag in use')

const scanTogether = (family: XmasPlayer[], knownTag: (publicId: string) => boolean) =>
  z
    .object({
      tag: tagOf(knownTag),
      // 3 minutes unless set.
      timeLimitSeconds,
      // Who must scan it; the whole family unless set.
      players: z
        .array(z.number().int().refine((id) => family.some((p) => p.userId === id), 'is not a family player (see GET /api/xmas/admin/players)'))
        .min(1, 'needs at least 1 player')
        .refine((all) => new Set(all).size === all.length, 'a player can be listed only once')
        .optional(),
    })
    .strict()

const scanOrder = (knownTag: (publicId: string) => boolean) =>
  z
    .object({
      items: z
        .array(
          z
            .object({
              tag: tagOf(knownTag),
              label: z.string().trim().min(1).max(100),
              // Said on the TV as this one's light comes on.
              rudy: z.string().trim().max(500).optional(),
            })
            .strict()
        )
        .min(2, 'needs at least 2 items')
        .max(50)
        .refine((all) => new Set(all.map((i) => i.tag)).size === all.length, 'a tag can be listed only once'),
      // Wrong ones: scanning one is a wrong scan. `rudy` is then what he says.
      decoys: z
        .array(
          z
            .object({ tag: tagOf(knownTag), label: z.string().trim().min(1).max(100), rudy: z.string().trim().max(500).optional() })
            .strict()
        )
        .max(10)
        .optional(),
      // For a memory step (xmasMemory): what a phone says of it before it is
      // repaired, and what a module scanned before its step is told.
      about: z.string().trim().max(300).optional(),
      early: z.string().trim().max(300).optional(),
    })
    .strict()
    .superRefine(({ items, decoys }, ctx) => {
      const tags = new Set(items.map((i) => i.tag))
      decoys?.forEach(({ tag }, i) => {
        if (tags.has(tag)) ctx.addIssue({ code: 'custom', path: ['decoys', i, 'tag'], message: 'a tag can be listed only once' })
        tags.add(tag)
      })
    })

const firstScan = (knownTag: (publicId: string) => boolean) =>
  z
    .object({
      rounds: z
        .array(
          z
            .object({
              clue: z.string().trim().min(1).max(500),
              tag: tagOf(knownTag),
              // Shown one at a time from the Remote.
              hints: z.array(z.string().trim().min(1).max(300)).max(10).optional(),
            })
            .strict()
        )
        .min(1, 'needs at least 1 round')
        .max(50)
        .refine((all) => new Set(all.map((r) => r.tag)).size === all.length, 'a tag can be used only once'),
    })
    .strict()

// The name of a system on the TV's list (xmasSystems).
const system = z.string().trim().min(1).max(30)

// What the settings of any game may hold besides its kind's own.
const extras = z.object({
  /** Shown once the system is restored and this game is solved: the last code. */
  closing: z.string().trim().max(2000).optional(),
  /**
   * A story puzzle that solving this game, when it restores the system, marks
   * solved for the whole family (xmasFinalePresents).
   */
  marksPuzzle: z.number().int().optional(),
})
// A puzzle step names its systems on each puzzle instead.
const gameExtras = extras
  .extend({ system: system.optional(), gives: z.string().trim().max(500).optional() })
  .refine((s) => s.gives === undefined || s.system !== undefined, { message: 'needs a system to show it under', path: ['gives'] })

/** Puzzles that wait on each other, or on nothing in the step, would never open. */
function checkWaits(all: { symbol: string; waitsFor?: string[] }[], ctx: z.RefinementCtx) {
  const open = new Set<string>()
  all.forEach((p, i) => {
    if (p.waitsFor?.some((s) => s === p.symbol || !all.some((other) => other.symbol === s))) {
      ctx.addIssue({ code: 'custom', path: [i, 'waitsFor'], message: 'must name other puzzles of this step' })
    }
  })
  let size = -1
  while (size < open.size) {
    size = open.size
    for (const p of all) if ((p.waitsFor ?? []).every((s) => open.has(s))) open.add(p.symbol)
  }
  if (open.size < new Set(all.map((p) => p.symbol)).size) {
    ctx.addIssue({ code: 'custom', message: 'some puzzles wait on each other and would never open' })
  }
}

const testMode = z
  .object({
    sequence: z.array(z.enum(TEST_BUTTONS)).min(1).max(12),
    seconds: z.number().int().min(10).max(3600).optional(),
    text: z.string().trim().max(500).optional(),
    system: system.optional(),
    solves: z.enum(PUZZLE_SYMBOLS).optional(),
    mocks: z.array(z.string().trim().min(1).max(200)).max(20).optional(),
  })
  .strict()

/** The puzzle the test solves can be solved no other way, and names the system itself. */
function checkSolves(
  { puzzles, testMode }: { puzzles: { symbol: string; answers?: string[]; tag?: string }[]; testMode?: { solves?: string; system?: string } },
  ctx: z.RefinementCtx
) {
  if (!testMode?.solves) return
  const issue = (message: string) => ctx.addIssue({ code: 'custom', path: ['testMode', 'solves'], message })
  const solved = puzzles.find((p) => p.symbol === testMode.solves)
  if (!solved) return issue('must name a puzzle of this step')
  if (solved.answers || solved.tag) issue('must name a puzzle with no answers or tag')
  if (testMode.system) issue('takes solves or system, not both')
}

const puzzle = (knownTag: (publicId: string) => boolean) =>
  z
    .object({
      puzzles: z
        .array(
          z
            .object({
              // Also drawn on the paper or box it belongs to.
              symbol: z.enum(PUZZLE_SYMBOLS),
              clue: z.string().trim().max(500).optional(),
              // A code or word, then other accepted spellings.
              answers: z
                .array(z.string().trim().max(100).refine((a) => normalizeAnswer(a) !== '', 'needs a letter or a number'))
                .min(1)
                .max(10)
                .optional(),
              tag: tagOf(knownTag).optional(),
              // What the family sees once it is solved.
              gives: z.string().trim().max(500).optional(),
              // His reply on the TV's story screen, after what it gives.
              rudy: z.string().trim().max(500).optional(),
              // Shown one at a time from the Remote.
              hints: z.array(z.string().trim().min(1).max(300)).max(10).optional(),
              system: system.optional(),
              // Not open until these are solved.
              waitsFor: z.array(z.enum(PUZZLE_SYMBOLS)).min(1).max(7).optional(),
            })
            .strict()
            .refine((p) => !p.answers || !p.tag, { message: 'takes answers or a tag, not both', path: ['tag'] })
        )
        .min(1, 'needs at least 1 puzzle')
        .max(8, 'takes at most 8 puzzles')
        .refine((all) => new Set(all.map((p) => p.symbol)).size === all.length, 'a symbol can be used only once')
        .refine((all) => new Set(all.flatMap((p) => p.tag ?? [])).size === all.filter((p) => p.tag).length, 'a tag can be used only once')
        .superRefine(checkWaits),
      testMode: testMode.optional(),
    })
    .strict()
    .superRefine(checkSolves)

type Schema = z.ZodType<Record<string, unknown>, z.ZodTypeDef, unknown>

const SCHEMAS: Record<XmasGameKind, (family: XmasPlayer[], knownTag: (publicId: string) => boolean) => Schema> = {
  message: () => none,
  'roll-call': () => none,
  quiz: () => quiz,
  'how-well': howWell,
  'scan-order': (_family, knownTag) => scanOrder(knownTag),
  'scan-together': scanTogether,
  'first-scan': (_family, knownTag) => firstScan(knownTag),
  puzzle: (_family, knownTag) => puzzle(knownTag),
}

/** The settings as they are to be saved, or what is wrong with them. */
export function parseGameSettings(
  kind: XmasGameKind,
  settings: unknown,
  family: XmasPlayer[],
  /** Whether this is a gift or clue tag in use. */
  knownTag: (publicId: string) => boolean
): { ok: true; settings: Record<string, unknown> } | { ok: false; error: string } {
  const schema = kind === 'puzzle' ? extras : gameExtras
  const keys = kind === 'puzzle' ? ['closing', 'marksPuzzle'] : ['closing', 'marksPuzzle', 'system', 'gives']
  const entries = Object.entries(settings as Record<string, unknown>)
  const extra = schema.safeParse(Object.fromEntries(entries.filter(([key]) => keys.includes(key))))
  const own = SCHEMAS[kind](family, knownTag).safeParse(Object.fromEntries(entries.filter(([key]) => !keys.includes(key))))
  if (extra.success && own.success) return { ok: true, settings: { ...own.data, ...extra.data } }
  const error = [own, extra].flatMap((r) => (r.success ? [] : [describeIssues(r.error, 'settings')])).join('; ')
  return { ok: false, error }
}

/** One readable line: `settings.questions.0.choices: needs at least 2 choices; ...` */
export function describeIssues(error: z.ZodError, root?: string): string {
  return error.issues.map((i) => `${[root, ...i.path].filter((p) => p !== undefined).join('.') || 'body'}: ${i.message}`).join('; ')
}

/** How many questions each family player is the subject of ("how-well" only). */
export function subjectCounts(settings: Record<string, unknown>, family: XmasPlayer[]) {
  const asked = (settings as { questions: { subject: number | 'everybody' }[] }).questions
  return family.map(({ userId, name }) => ({
    userId,
    name,
    questions: asked.filter((q) => q.subject === 'everybody' || q.subject === userId).length,
  }))
}
