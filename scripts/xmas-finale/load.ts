// Loads the finale story in draft.json into a running server through the admin
// API (docs/xmas/finale-placeholder.md). Run again after editing the text: it
// updates the same games, found by title, and never makes a second set, never
// overwrites a picture, and never touches another game or a switch.
//
//   EMAIL=... PASSWORD=... npx tsx scripts/xmas-finale/load.ts [--api http://localhost:3100]
//
// TOKEN=<admin API token> may be used instead of EMAIL and PASSWORD.
import { readFileSync } from 'fs'
import { join } from 'path'
import { parseArgs } from 'util'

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

const PUZZLES_TITLE = 'Repair the GIFTNET'
const MEMORY_TITLE = 'Memory modules'
/** The puzzle that running the test mode solves. */
const SELF_TEST = 'SELF-TEST'

async function main() {
  const { values } = parseArgs({
    options: {
      api: { type: 'string', default: 'http://localhost:3100' },
      content: { type: 'string', default: join(__dirname, 'draft.json') },
    },
  })
  const api = new URL(values.api!)
  // Never production: that needs the human's go.
  if (/(^|\.)branam\.us$/.test(api.hostname)) throw new Error('This loads placeholders: not for production')
  const draft = JSON.parse(readFileSync(values.content!, 'utf8')) as Draft

  const auth: Record<string, string> = {}
  async function call(method: string, path: string, body?: unknown, type = 'application/json') {
    const res = await fetch(new URL(path, api), {
      method,
      headers: { ...auth, ...(body !== undefined && { 'Content-Type': type }) },
      body: body === undefined ? undefined : type === 'application/json' ? JSON.stringify(body) : (body as string),
    })
    if (!res.ok) throw new Error(`${method} ${path}: ${res.status} ${await res.text()}`)
    return res
  }
  const get = async <T,>(method: string, path: string, body?: unknown) => (await (await call(method, path, body)).json()) as T

  if (process.env.TOKEN) auth.Authorization = `Bearer ${process.env.TOKEN}`
  else {
    const { EMAIL: email, PASSWORD: password } = process.env
    if (!email || !password) throw new Error('Set TOKEN, or EMAIL and PASSWORD, of the admin')
    const res = await call('POST', '/api/auth/login', { email, password })
    auth.Cookie = res.headers.get('set-cookie')!.split(';')[0]
  }

  interface Game {
    id: number
    kind: string
    title: string
    status: string
    settings: { items?: { tag: string }[] }
    pictures: Record<string, unknown>
  }
  const GAMES = '/api/xmas/admin/finale/games'
  const { games } = await get<{ games: Game[] }>('GET', GAMES)
  const find = (kind: string, title: string) => games.find((g) => g.kind === kind && g.title === title)

  const wanted = [
    ...draft.opening.map(([title, text]) => ({ kind: 'message', title, text })),
    { kind: 'puzzle', title: PUZZLES_TITLE, text: '' },
    { kind: 'message', title: draft.beforeMemory[0], text: draft.beforeMemory[1] },
    { kind: 'scan-order', title: MEMORY_TITLE, text: draft.memory.text },
  ]
  // Checked before anything is written.
  const running = wanted.flatMap((w) => find(w.kind, w.title) ?? []).filter((g) => g.status === 'running')
  const puzzleRunning = running.filter((g) => g.kind !== 'message')
  if (puzzleRunning.length) throw new Error(`Running, so it can't be changed: ${puzzleRunning.map((g) => g.title).join(', ')}. Press "Start everything over" on the Remote first.`)

  const tags = (find('scan-order', MEMORY_TITLE)?.settings.items ?? []).map((i) => i.tag)
  while (tags.length < draft.memory.order.length) tags.push((await get<{ publicId: string }>('POST', '/api/xmas/admin/clue-tags')).publicId)

  const selfTest = draft.puzzles.find((p) => p.system === SELF_TEST)!
  const button = (name: string) => name.toLowerCase().split(' ')[0]
  const settingsOf = (kind: string) => {
    if (kind === 'message') return {}
    if (kind === 'scan-order') {
      return {
        items: draft.memory.order.map((label, i) => ({ tag: tags[i], label, rudy: draft.memory.fade?.[i] })),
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
      testMode: { sequence: draft.testMode.map(button), solves: selfTest.symbol, text: 'TEST PATTERN (no picture yet)' },
    }
  }

  const loaded: Record<string, number> = {}
  for (const { kind, title, text } of wanted) {
    const old = find(kind, title)
    const body = { kind, title, text, settings: settingsOf(kind), restoreSystem: kind === 'scan-order', counts: kind !== 'message' }
    // A running message has nothing to change that can't wait.
    if (old?.status === 'running') console.log(`left alone (running): ${old.id} ${title}`)
    else {
      const { game } = await get<{ game: Game }>(old ? 'PUT' : 'POST', old ? `${GAMES}/${old.id}` : GAMES, body)
      console.log(`${old ? 'updated' : 'added'}: game ${game.id} (${kind}) ${title}`)
      loaded[title] = game.id
    }
  }

  const standIn = (words: string, color: string) =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900"><rect width="1600" height="900" fill="#111"/>` +
    `<rect x="20" y="20" width="1560" height="860" fill="none" stroke="${color}" stroke-width="12"/>` +
    `<g fill="${color}" font-family="monospace" font-size="90" text-anchor="middle"><text x="800" y="420">STAND-IN</text><text x="800" y="560">${words}</text></g></svg>`

  const repairs = find('puzzle', PUZZLES_TITLE)
  const star = draft.puzzles.find((p) => p.system === 'POWER')!.symbol
  for (const [key, path, words, color] of [
    [star, `puzzles/${star}/picture`, 'SCORE DISPLAY', '#fc3'],
    ['test-mode', 'test-mode/picture', 'TEST PATTERN', '#3f9'],
  ]) {
    if (repairs?.pictures[key]) console.log(`picture kept: ${key}`)
    else {
      await call('PUT', `${GAMES}/${loaded[PUZZLES_TITLE]}/${path}`, standIn(words, color), 'image/svg+xml')
      console.log(`stand-in picture added: ${key}`)
    }
  }

  console.log('\nMemory test tags, in the order to scan them:')
  draft.memory.order.forEach((label, i) => console.log(`  ${i + 1}. ${label}: /c/${tags[i]}`))
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
