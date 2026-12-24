// What load.ts does. The server is reached only through `fetchFn`, so tests run
// it against an app in memory.
import { existsSync, readFileSync, statSync } from 'fs'
import { extname, join } from 'path'
import { isDeepStrictEqual, parseArgs } from 'util'
import { parseGameSettings } from '../../src/utils/xmasGameKinds'
import { PICTURE_MAX_BYTES, makePicture, pictureProblem } from '../../src/utils/xmasPictures'

interface Draft {
  opening: [title: string, text: string][]
  puzzles: {
    symbol: string
    system: string
    waitsFor?: string[]
    clue: string
    gives: string
    rudy?: string
    hints: string[]
    answers?: string[]
  }[]
  testMode: string[]
  /** Rudy's lines after NO RESPONSE. */
  mocks?: string[]
  beforeMemory: [title: string, text: string]
  memory: { text: string; order: string[]; fade?: string[]; decoys?: { label: string; rudy?: string }[]; about?: string; early?: string }
  closing: string
}

interface Game {
  id: number
  kind: 'message' | 'puzzle' | 'scan-order'
  title: string
  status: string
  text: string
  restoreSystem: boolean
  counts: boolean
  settings: { items?: { tag: string }[]; decoys?: { tag: string }[]; marksPuzzle?: number } & Record<string, unknown>
  pictures: Record<string, StoredPicture>
  repairs?: Record<string, StoredPicture>
}

/** A picture as the admin API lists it. */
interface StoredPicture {
  type: string
  width: number
  v: string
}

interface PictureFile {
  type: 'image/png' | 'image/svg+xml'
  bytes: Buffer
  width: number
}

const PUZZLES_TITLE = 'Repair the GIFTNET'
const MEMORY_TITLE = 'Memory modules'
/** The puzzle that running the test mode solves. */
const SELF_TEST = 'SELF-TEST'
const GAMES = '/api/xmas/admin/finale/games'

/** A puzzle's picture or repair animation beside this script, named by its system: tv-power.svg, tv-selftest-fixed.svg. */
export const artFile = (system: string, repair = false) => `tv-${system.toLowerCase().replace(/[^a-z0-9]/g, '')}${repair ? '-fixed' : ''}.svg`

/** Why this server may not be loaded, or null if it may. */
export function targetProblem(api: URL, production: boolean): string | null {
  const live = /(^|\.)branam\.us$/.test(api.hostname.replace(/\.+$/, ''))
  if (!production) return live ? `${api.hostname} is production: it is loaded only with --production` : null
  if (!live) return `--production is only for *.branam.us, not ${api.hostname}: give --api https://xmas.branam.us`
  return api.protocol === 'https:' ? null : '--production needs an https address'
}

function pictureFile(name: string, path: string | undefined, width: string | undefined): PictureFile | undefined {
  if (path === undefined) {
    if (width !== undefined) throw new Error(`--${name}-width was given without --${name}-picture`)
    return
  }
  const percent = Number(width)
  if (!Number.isInteger(percent) || percent < 10 || percent > 100) {
    throw new Error(`Give --${name}-width with --${name}-picture: a whole percent from 10 to 100`)
  }
  const type = ({ '.svg': 'image/svg+xml', '.png': 'image/png' } as const)[extname(path).toLowerCase() as '.svg' | '.png']
  if (!type) throw new Error(`${path}: a picture is a .svg or a .png`)
  if (statSync(path).size > PICTURE_MAX_BYTES) throw new Error(`${path}: a picture is at most ${PICTURE_MAX_BYTES} bytes`)
  const bytes = readFileSync(path)
  const problem = pictureProblem(type, bytes)
  if (problem) throw new Error(`${path}: ${problem}`)
  return { type, bytes, width: percent }
}

export async function load(
  argv: string[],
  environment: Record<string, string | undefined>,
  fetchFn: (url: URL, init: RequestInit) => Promise<Response> | Response = fetch,
  log: (line: string) => void = console.log,
  /** Where the pictures and repair animations are. */
  dir = __dirname
) {
  const { values } = parseArgs({
    args: argv,
    options: {
      api: { type: 'string', default: 'http://localhost:3100' },
      content: { type: 'string', default: join(__dirname, 'draft.json') },
      production: { type: 'boolean', default: false },
      write: { type: 'boolean', default: false },
      'dry-run': { type: 'boolean', default: false },
      replace: { type: 'boolean', default: false },
      tags: { type: 'string' },
      'power-picture': { type: 'string' },
      'power-width': { type: 'string' },
      'lamps-picture': { type: 'string' },
      'lamps-width': { type: 'string' },
      'test-picture': { type: 'string' },
      'test-width': { type: 'string' },
      'power-repair': { type: 'string' },
      'lamps-repair': { type: 'string' },
    },
  })
  const api = new URL(values.api!)
  const production = values.production!
  const refused = targetProblem(api, production)
  if (refused) throw new Error(refused)
  if (values.write && !production) throw new Error('--write goes with --production: without it, the script always writes')
  if (values.write && values['dry-run']) throw new Error('--write and --dry-run are opposites: give one')
  const writing = !values['dry-run'] && (!production || values.write!)
  const draft = JSON.parse(readFileSync(values.content!, 'utf8')) as Draft
  // Each comes from its file beside this script, unless the options give another.
  const options = values as Record<string, string | boolean | undefined>
  const beside = (name: string, width?: string) => {
    const path = join(dir, name)
    return existsSync(path) ? pictureFile(name, path, width ?? '100') : undefined
  }
  const pictureFor = (option: string, name: string) => {
    const path = options[`${option}-picture`] as string | undefined
    const width = options[`${option}-width`] as string | undefined
    return path !== undefined ? pictureFile(option, path, width) : beside(name, width)
  }
  const repairFor = (option: string, name: string) => {
    const path = options[`${option}-repair`] as string | undefined
    return path !== undefined ? pictureFile(option, path, '100') : beside(name)
  }
  const art = draft.puzzles.map(({ symbol, system }) => ({
    key: symbol,
    picture: { name: artFile(system), file: pictureFor(system.toLowerCase(), artFile(system)) },
    repair: { name: artFile(system, true), file: repairFor(system.toLowerCase(), artFile(system, true)) },
  }))
  const testPattern = { name: 'tv-pattern.svg', file: pictureFor('test', 'tv-pattern.svg') }

  // Those to scan, in order, then the wrong ones: --tags follows this list.
  const { order, decoys = [] } = draft.memory
  const modules = [...order, ...decoys.map((d) => d.label)]
  const given = values.tags?.split(',').map((t) => t.trim().toLowerCase())
  if (production && !given) throw new Error(`--production needs --tags: the written clue tags of ${modules.join(', ')}, in that order`)
  if (given && (given.length !== modules.length || given.some((t) => !t))) {
    throw new Error(`--tags takes ${modules.length} tags, of ${modules.join(', ')}, in that order`)
  }
  const twice = given?.find((t, i) => given.indexOf(t) !== i)
  if (twice) throw new Error(`--tags: ${twice} is listed twice`)

  const auth: Record<string, string> = {}
  async function call(method: string, path: string, body?: unknown, type = 'application/json') {
    const res = await fetchFn(new URL(path, api), {
      method,
      headers: { ...auth, ...(body !== undefined && { 'Content-Type': type }) },
      body: body === undefined ? undefined : type === 'application/json' ? JSON.stringify(body) : (body as BodyInit),
    })
    if (!res.ok) throw new Error(`${method} ${path}: ${res.status} ${await res.text()}`)
    return res
  }
  const get = async <T,>(method: string, path: string, body?: unknown) => (await (await call(method, path, body)).json()) as T

  if (environment.TOKEN) auth.Authorization = `Bearer ${environment.TOKEN}`
  else {
    const { EMAIL: email, PASSWORD: password } = environment
    if (!email || !password) throw new Error('Set TOKEN, or EMAIL and PASSWORD, of the admin')
    const res = await call('POST', '/api/auth/login', { email, password })
    auth.Cookie = res.headers.get('set-cookie')!.split(';')[0]
  }

  const switches = async () => ({
    finale: (await get<{ on: boolean }>('GET', '/api/xmas/admin/finale')).on,
    restore: (await get<{ settings: { restored: boolean } }>('GET', '/api/xmas/admin/system')).settings.restored,
  })
  const before = await switches()

  // Everything from here to the first write only reads.
  const { games } = await get<{ games: Game[] }>('GET', GAMES)
  const find = (kind: string, title: string) => games.find((g) => g.kind === kind && g.title === title)

  const wanted: { kind: Game['kind']; title: string; text: string }[] = [
    ...draft.opening.map(([title, text]) => ({ kind: 'message' as const, title, text })),
    { kind: 'puzzle', title: PUZZLES_TITLE, text: '' },
    { kind: 'message', title: draft.beforeMemory[0], text: draft.beforeMemory[1] },
    { kind: 'scan-order', title: MEMORY_TITLE, text: draft.memory.text },
  ]
  if (values.replace) {
    const played = games.filter((g) => g.status !== 'not-played')
    if (played.length) {
      const which = played.map((g) => `${g.title} (${g.status})`).join(', ')
      throw new Error(`--replace works only while nothing has been played. Played: ${which}. Press "Start everything over" on the Remote first.`)
    }
  }
  const running = wanted.flatMap((w) => find(w.kind, w.title) ?? []).filter((g) => g.status === 'running')
  const puzzleRunning = running.filter((g) => g.kind !== 'message')
  if (puzzleRunning.length) throw new Error(`Running, so it can't be changed: ${puzzleRunning.map((g) => g.title).join(', ')}. Press "Start everything over" on the Remote first.`)

  if (given) {
    const { tags: existing } = await get<{ tags: { publicId: string; puzzleName: string | null }[] }>('GET', '/api/xmas/admin/clue-tags')
    for (const tag of given) {
      const found = existing.find((t) => t.publicId === tag)
      if (!found) throw new Error(`--tags: there is no clue tag ${tag}`)
      if (found.puzzleName !== null) throw new Error(`--tags: ${tag} is in the tag puzzle "${found.puzzleName}"`)
    }
  }

  const repairs = find('puzzle', PUZZLES_TITLE)
  // One already there is kept, unless --replace and the file here differs from it.
  const compare = (old: StoredPicture | undefined, file: PictureFile | undefined) => {
    let changed = false
    if (values.replace && old && file) {
      const { type, width, v } = makePicture(file.type, file.bytes, file.width)
      changed = !isDeepStrictEqual([old.type, old.width, old.v], [type, width, v])
    }
    return { kept: !!old && !changed, replaces: changed }
  }
  const pictures = [
    ...art.map((a) => ({ key: a.key, path: `puzzles/${a.key}/picture`, ...a.picture })),
    { key: 'test-mode', path: 'test-mode/picture', ...testPattern },
  ].map((p) => ({ ...p, ...compare(repairs?.pictures[p.key], p.file) }))

  const animations = art.map((a) => ({ key: a.key, ...a.repair, ...compare(repairs?.repairs?.[a.key], a.repair.file) }))

  const saved = find('scan-order', MEMORY_TITLE)?.settings
  const tags = given ?? [...(saved?.items ?? []), ...(saved?.decoys ?? [])].map((i) => i.tag)
  const newTags = Math.max(0, modules.length - tags.length)

  const selfTest = draft.puzzles.find((p) => p.system === SELF_TEST)!
  const button = (name: string) => name.toLowerCase().split(' ')[0]
  const settingsOf = (kind: Game['kind'], items: string[]) => {
    if (kind === 'message') return {}
    if (kind === 'scan-order') {
      return {
        items: order.map((label, i) => ({ tag: items[i], label, rudy: draft.memory.fade?.[i] })),
        ...(decoys.length && { decoys: decoys.map((d, i) => ({ tag: items[order.length + i], ...d })) }),
        system: 'MEMORY',
        about: draft.memory.about,
        early: draft.memory.early,
        closing: draft.closing,
      }
    }
    return {
      puzzles: draft.puzzles.map(({ symbol, system, waitsFor, clue, gives, rudy, hints, answers }) => ({
        symbol,
        system,
        clue,
        gives,
        rudy,
        hints,
        ...(waitsFor?.length && { waitsFor }),
        ...(answers && { answers }),
      })),
      testMode: { sequence: draft.testMode.map(button), solves: selfTest.symbol, text: 'TEST PATTERN', mocks: draft.mocks },
    }
  }
  /** For --replace: what of this game a load would change. */
  const differences = (old: Game, text: string, settings: Record<string, unknown>) => {
    const parsed = parseGameSettings(old.kind, JSON.parse(JSON.stringify(settings)), [], () => true)
    const next = parsed.ok ? parsed.settings : settings
    const keys = [...new Set([...Object.keys(old.settings), ...Object.keys(next)])]
    return [
      ...(old.text !== text.trim() ? ['text'] : []),
      ...(old.restoreSystem !== (old.kind === 'scan-order') ? ['restoreSystem'] : []),
      ...(old.counts !== (old.kind !== 'message') ? ['counts'] : []),
      ...keys.filter((k) => !isDeepStrictEqual(old.settings[k], next[k])).map((k) => `settings.${k}`),
    ]
  }

  // The server's own rules, so that a bad draft is found before anything is written.
  const placeholders = [...tags, ...Array.from({ length: newTags }, (_, i) => `new${i}`)]
  for (const { kind, title } of wanted) {
    const parsed = parseGameSettings(kind, JSON.parse(JSON.stringify(settingsOf(kind, placeholders))), [], () => true)
    if (!parsed.ok) throw new Error(`${title}: ${parsed.error}`)
  }

  if (!writing) log(`DRY RUN: nothing is written. ${production ? 'Add --write' : 'Leave out --dry-run'} to do this:`)
  for (let i = 0; writing && i < newTags; i++) tags.push((await get<{ publicId: string }>('POST', '/api/xmas/admin/clue-tags')).publicId)

  let puzzlesId: number | undefined
  for (const { kind, title, text } of wanted) {
    const old = find(kind, title)
    if (kind === 'puzzle') puzzlesId = old?.id
    // Set by hand, for the presents at the end: a reload keeps it.
    const marksPuzzle = old?.settings.marksPuzzle
    const settingsNow = () => ({ ...settingsOf(kind, writing ? tags : placeholders), ...(marksPuzzle !== undefined && { marksPuzzle }) })
    const changed = values.replace && old ? differences(old, text, settingsNow()) : undefined
    const what = changed ? ` (replaces ${changed.join(', ')})` : ''
    // A running message has nothing to change that can't wait.
    if (old?.status === 'running') log(`left alone (running): ${old.id} ${title}`)
    else if (changed && !changed.length) log(`same: game ${old!.id} (${kind}) ${title}`)
    else if (!writing) log(old ? `would update: game ${old.id} (${kind}) ${title}${what}` : `would add: (${kind}) ${title}`)
    else {
      const body = { kind, title, text, settings: settingsNow(), restoreSystem: kind === 'scan-order', counts: kind !== 'message' }
      const { game } = await get<{ game: Game }>(old ? 'PUT' : 'POST', old ? `${GAMES}/${old.id}` : GAMES, body)
      log(`${old ? 'updated' : 'added'}: game ${game.id} (${kind}) ${title}${what}`)
      if (kind === 'puzzle') puzzlesId = game.id
    }
  }

  for (const { key, path, name, file, kept, replaces } of pictures) {
    if (kept) log(`picture ${values.replace && file ? 'same' : 'kept'}: ${key}`)
    else if (!file) log(`picture missing: ${key} (no ${name} beside the script)`)
    else {
      if (writing) await call('PUT', `${GAMES}/${puzzlesId}/${path}?width=${file.width}`, file.bytes, file.type)
      const done = replaces ? 'picture replaced' : 'picture added'
      log(`${writing ? done : `would ${replaces ? 'replace' : 'add'} picture`}: ${key} (width ${file.width})`)
    }
  }

  for (const { key, name, file, kept, replaces } of animations) {
    if (kept) log(`repair animation ${values.replace && file ? 'same' : 'kept'}: ${key}`)
    else if (!file) log(`repair animation missing: ${key} (no ${name} beside the script)`)
    else {
      if (writing) await call('PUT', `${GAMES}/${puzzlesId}/puzzles/${key}/repair?width=${file.width}`, file.bytes, file.type)
      const done = replaces ? 'repair animation replaced' : 'repair animation added'
      log(writing ? `${done}: ${key}` : `would ${replaces ? 'replace' : 'add'} repair animation: ${key}`)
    }
  }

  log('\nMemory module tags, in the order to scan them:')
  modules.forEach((label, i) => {
    if (i === order.length) log('Wrong modules, never to be scanned:')
    log(`  ${i + 1}. ${label}${i < order.length ? '' : ' (WRONG)'}: ${tags[i] ? `/c/${tags[i]}` : '(a new tag)'}`)
  })

  const after = await switches()
  const onOff = (on: boolean) => (on ? 'on' : 'off')
  for (const key of ['finale', 'restore'] as const) {
    if (after[key] !== before[key]) throw new Error(`The ${key} switch was ${onOff(before[key])} and is now ${onOff(after[key])}: check the Remote`)
  }
  log(`\nSwitches as they were: finale ${onOff(after.finale)}, restore ${onOff(after.restore)}.`)
}
