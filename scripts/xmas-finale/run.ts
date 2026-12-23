// What load.ts does. The server is reached only through `fetchFn`, so tests run
// it against an app in memory.
import { readFileSync, statSync } from 'fs'
import { extname, join } from 'path'
import { parseArgs } from 'util'
import { parseGameSettings } from '../../src/utils/xmasGameKinds'
import { PICTURE_MAX_BYTES, pictureProblem } from '../../src/utils/xmasPictures'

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
  beforeMemory: [title: string, text: string]
  memory: { text: string; order: string[]; fade?: string[] }
  closing: string
}

interface Game {
  id: number
  kind: 'message' | 'puzzle' | 'scan-order'
  title: string
  status: string
  settings: { items?: { tag: string }[] }
  pictures: Record<string, unknown>
  repairs?: Record<string, unknown>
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

const standIn = (words: string, color: string): PictureFile => ({
  type: 'image/svg+xml',
  width: 100,
  bytes: Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900"><rect width="1600" height="900" fill="#111"/>` +
      `<rect x="20" y="20" width="1560" height="860" fill="none" stroke="${color}" stroke-width="12"/>` +
      `<g fill="${color}" font-family="monospace" font-size="90" text-anchor="middle"><text x="800" y="420">STAND-IN</text><text x="800" y="560">${words}</text></g></svg>`
  ),
})

export async function load(
  argv: string[],
  environment: Record<string, string | undefined>,
  fetchFn: (url: URL, init: RequestInit) => Promise<Response> | Response = fetch,
  log: (line: string) => void = console.log
) {
  const { values } = parseArgs({
    args: argv,
    options: {
      api: { type: 'string', default: 'http://localhost:3100' },
      content: { type: 'string', default: join(__dirname, 'draft.json') },
      production: { type: 'boolean', default: false },
      write: { type: 'boolean', default: false },
      'dry-run': { type: 'boolean', default: false },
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
  // On production the three real pictures beside this script, unless others are given.
  const fileFor = (name: 'power' | 'lamps' | 'test', real: string) => {
    const path = values[`${name}-picture`]
    const width = values[`${name}-width`]
    if (path !== undefined || !production) return pictureFile(name, path, width)
    return pictureFile(name, join(__dirname, real), width ?? '100')
  }
  const files = {
    power: fileFor('power', 'tv-power.svg'),
    lamps: fileFor('lamps', 'tv-lamps.svg'),
    test: fileFor('test', 'tv-pattern.svg'),
  }
  // A repair animation has no stand-in, so every server gets the committed one.
  const repairFor = (name: 'power' | 'lamps') =>
    pictureFile(name, values[`${name}-repair`] ?? join(__dirname, `tv-${name}-fixed.svg`), '100')!
  const repairFiles = { power: repairFor('power'), lamps: repairFor('lamps') }

  const modules = draft.memory.order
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
  const symbolOf = (system: string) => draft.puzzles.find((p) => p.system === system)!.symbol
  const [power, lamps] = [symbolOf('POWER'), symbolOf('LAMPS')]
  const pictures = [
    { key: power, path: `puzzles/${power}/picture`, file: files.power, words: 'SCORE DISPLAY', color: '#fc3' },
    { key: lamps, path: `puzzles/${lamps}/picture`, file: files.lamps, words: 'LAMP BOARD', color: '#f66' },
    { key: 'test-mode', path: 'test-mode/picture', file: files.test, words: 'TEST PATTERN', color: '#3f9' },
  ].map((p) => ({ ...p, kept: !!repairs?.pictures[p.key] }))

  const animations = [
    { key: power, file: repairFiles.power },
    { key: lamps, file: repairFiles.lamps },
  ].map((a) => ({ ...a, kept: !!repairs?.repairs?.[a.key] }))

  const tags = given ?? (find('scan-order', MEMORY_TITLE)?.settings.items ?? []).map((i) => i.tag)
  const newTags = Math.max(0, modules.length - tags.length)

  const selfTest = draft.puzzles.find((p) => p.system === SELF_TEST)!
  const button = (name: string) => name.toLowerCase().split(' ')[0]
  const settingsOf = (kind: Game['kind'], items: string[]) => {
    if (kind === 'message') return {}
    if (kind === 'scan-order') {
      return {
        items: modules.map((label, i) => ({ tag: items[i], label, rudy: draft.memory.fade?.[i] })),
        system: 'MEMORY',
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
      testMode: { sequence: draft.testMode.map(button), solves: selfTest.symbol, text: 'TEST PATTERN' },
    }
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
    // A running message has nothing to change that can't wait.
    if (old?.status === 'running') log(`left alone (running): ${old.id} ${title}`)
    else if (!writing) log(old ? `would update: game ${old.id} (${kind}) ${title}` : `would add: (${kind}) ${title}`)
    else {
      const body = { kind, title, text, settings: settingsOf(kind, tags), restoreSystem: kind === 'scan-order', counts: kind !== 'message' }
      const { game } = await get<{ game: Game }>(old ? 'PUT' : 'POST', old ? `${GAMES}/${old.id}` : GAMES, body)
      log(`${old ? 'updated' : 'added'}: game ${game.id} (${kind}) ${title}`)
      if (kind === 'puzzle') puzzlesId = game.id
    }
  }

  // Production always has a file, so a stand-in never goes there.
  for (const { key, path, file, kept, words, color } of pictures) {
    if (kept) {
      log(`picture kept: ${key}`)
      continue
    }
    const { type, bytes, width } = file ?? standIn(words, color)
    const what = `${file ? '' : 'stand-in '}picture`
    if (writing) await call('PUT', `${GAMES}/${puzzlesId}/${path}?width=${width}`, bytes, type)
    log(writing ? `${what} added: ${key} (width ${width})` : `would add ${what}: ${key} (width ${width})`)
  }

  for (const { key, file, kept } of animations) {
    if (kept) {
      log(`repair animation kept: ${key}`)
      continue
    }
    if (writing) await call('PUT', `${GAMES}/${puzzlesId}/puzzles/${key}/repair?width=${file.width}`, file.bytes, file.type)
    log(writing ? `repair animation added: ${key}` : `would add repair animation: ${key}`)
  }

  log('\nMemory module tags, in the order to scan them:')
  modules.forEach((label, i) => log(`  ${i + 1}. ${label}: ${tags[i] ? `/c/${tags[i]}` : '(a new tag)'}`))

  const after = await switches()
  const onOff = (on: boolean) => (on ? 'on' : 'off')
  for (const key of ['finale', 'restore'] as const) {
    if (after[key] !== before[key]) throw new Error(`The ${key} switch was ${onOff(before[key])} and is now ${onOff(after[key])}: check the Remote`)
  }
  log(`\nSwitches as they were: finale ${onOff(after.finale)}, restore ${onOff(after.restore)}.`)
}
