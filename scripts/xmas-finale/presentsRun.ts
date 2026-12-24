// What presents.ts does. The server is reached only through `fetchFn`, so tests
// run it against an app in memory.
import { readFileSync } from 'fs'
import { parseArgs } from 'util'
import { targetProblem } from './run'

interface Present {
  player: string
  /** The gift's number: its id, as in the admin's /gifts/<id>. */
  gift: number
  box: string
  paper: string
  /** The recipient text the gift must have, when it is not the player's name. */
  recipient?: string
}

interface Gift {
  id: number
  boxId: string
  recipient: string | null
  paper: string | null
  retired: boolean
}

interface Clue {
  id: number
  kind: string
  label: string
  text: string | null
  boxId: string | null
  opensBoxId: string | null
  releaseAt: string | null
  needsStart: boolean
  opensAfter: { type: string; id: number; everyone?: boolean } | null
  texts: { userId: number; text: string }[]
}

interface Puzzle {
  id: number
  name: string
  solution: { type: string }
}

interface Game {
  id: number
  kind: string
  title: string
  status: string
  settings: { marksPuzzle?: number } & Record<string, unknown>
}

const MEMORY_TITLE = 'Memory modules'
const GAMES = '/api/xmas/admin/finale/games'
const CLUES = '/api/xmas/admin/game/clues'

const message = (box: string, paper: string) => `This one's yours! It's box ${box}, the one in ${paper} paper. Open it now! -ELF`

function readPresents(path: string): { puzzle: string; presents: Present[] } {
  const data = JSON.parse(readFileSync(path, 'utf8'))
  const word = (v: unknown) => typeof v === 'string' && v.trim() !== ''
  if (!word(data?.puzzle) || !Array.isArray(data.presents) || !data.presents.length) {
    throw new Error(`${path}: give "puzzle" (a name) and "presents" (a list)`)
  }
  const presents = (data.presents as Present[]).map((p, i) => {
    if (!word(p?.player) || !word(p.box) || !word(p.paper) || !Number.isInteger(p.gift)) {
      throw new Error(`${path}: present ${i + 1} needs "player", "gift" (a number), "box" and "paper"`)
    }
    if (p.recipient !== undefined && !word(p.recipient)) throw new Error(`${path}: present ${i + 1}: "recipient", if given, is a name`)
    return { player: p.player.trim(), gift: p.gift, box: p.box.trim().toUpperCase(), paper: p.paper.trim(), recipient: p.recipient?.trim() }
  })
  for (const key of ['player', 'box'] as const) {
    const values = presents.map((p) => p[key].toLowerCase())
    const twice = values.findIndex((v, i) => values.indexOf(v) !== i)
    if (twice >= 0) throw new Error(`${path}: ${key} ${presents[twice][key]} is listed twice`)
  }
  return { puzzle: data.puzzle.trim(), presents }
}

export async function presents(
  argv: string[],
  environment: Record<string, string | undefined>,
  fetchFn: (url: URL, init: RequestInit) => Promise<Response> | Response = fetch,
  log: (line: string) => void = console.log
) {
  const { values } = parseArgs({
    args: argv,
    options: {
      api: { type: 'string', default: 'http://localhost:3100' },
      presents: { type: 'string' },
      production: { type: 'boolean', default: false },
      write: { type: 'boolean', default: false },
    },
  })
  const api = new URL(values.api!)
  const refused = targetProblem(api, values.production!)
  if (refused) throw new Error(refused)
  if (!values.presents) throw new Error('Give --presents <file.json>')
  const file = readPresents(values.presents)
  const writing = values.write!

  const auth: Record<string, string> = {}
  async function call(method: string, path: string, body?: unknown) {
    const res = await fetchFn(new URL(path, api), {
      method,
      headers: { ...auth, ...(body !== undefined && { 'Content-Type': 'application/json' }) },
      body: body === undefined ? undefined : JSON.stringify(body),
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

  const switches = async () => {
    const { on } = await get<{ on: boolean }>('GET', '/api/xmas/admin/finale')
    const { settings } = await get<{ settings: { restored: boolean } }>('GET', '/api/xmas/admin/system')
    return { finale: on, restore: settings.restored }
  }
  const onOff = (on: boolean) => (on ? 'on' : 'off')
  const show = (s: { finale: boolean; restore: boolean }) => `finale ${onOff(s.finale)}, restore ${onOff(s.restore)}`
  const before = await switches()
  log(`Switches before: ${show(before)}.`)

  // Everything from here to the first write only reads.
  const { games } = await get<{ games: Game[] }>('GET', GAMES)
  const game = games.find((g) => g.kind === 'scan-order' && g.title === MEMORY_TITLE)
  if (!game) throw new Error(`There is no finale game "${MEMORY_TITLE}": load the finale first (load.ts)`)
  if (game.status === 'running') throw new Error(`"${MEMORY_TITLE}" is running: press "Start everything over" on the Remote first`)

  const { players: family, clues } = await get<{ players: { userId: number; name: string }[]; clues: Clue[] }>('GET', '/api/xmas/admin/game')
  const { gifts } = await get<{ gifts: Gift[] }>('GET', '/api/xmas/admin/gifts')
  const problems: string[] = []
  const wanted = file.presents.flatMap((p) => {
    const player = family.find((f) => f.name.toLowerCase() === p.player.toLowerCase())
    if (!player) {
      problems.push(`${p.player} is not in the family list (${family.map((f) => f.name).join(', ')})`)
      return []
    }
    const gift = gifts.find((g) => g.boxId.toUpperCase() === p.box)
    if (!gift) {
      problems.push(`${player.name}: there is no present with box ${p.box}`)
      return []
    }
    const recipient = p.recipient ?? player.name
    const wrong = [
      ...(gift.retired ? ['it is retired'] : []),
      ...(gift.recipient?.toLowerCase() !== recipient.toLowerCase() ? [`its recipient is ${gift.recipient ?? 'nobody'}, not ${recipient}`] : []),
      ...(gift.id !== p.gift ? [`it is gift ${gift.id}, not ${p.gift}`] : []),
    ]
    if (wrong.length) problems.push(`${player.name}: box ${p.box}: ${wrong.join('; ')}`)
    return [{ ...p, player, gift }]
  })

  const { puzzles } = await get<{ puzzles: Puzzle[] }>('GET', '/api/xmas/admin/mysteries')
  const named = puzzles.filter((p) => p.name === file.puzzle)
  if (named.length > 1) problems.push(`There are ${named.length} story puzzles named "${file.puzzle}": keep one`)
  else if (named[0] && named[0].solution.type !== 'admin') {
    problems.push(`The story puzzle "${file.puzzle}" is solved by "${named[0].solution.type}", not only by the admin`)
  }
  let puzzleId: number | undefined = named[0]?.id
  const marks = game.settings.marksPuzzle
  // The server would mark the puzzle at once for a run already solved.
  if (game.status === 'solved' && (puzzleId === undefined || marks !== puzzleId)) {
    problems.push(`"${MEMORY_TITLE}" is already solved: setting its puzzle now would mark it. Press "Start everything over" on the Remote first`)
  }
  if (problems.length) throw new Error(`Refused, nothing written:\n  ${problems.join('\n  ')}`)

  if (!writing) log('DRY RUN: nothing is written. Add --write to do this:')
  const did = (verb: 'add' | 'update' | 'set') => (writing ? { add: 'added', update: 'updated', set: 'set' }[verb] : `would ${verb}`)

  if (puzzleId !== undefined) log(`same: story puzzle ${puzzleId} "${file.puzzle}"`)
  else {
    if (writing) puzzleId = (await get<{ id: number }>('POST', '/api/xmas/admin/mysteries', { name: file.puzzle })).id
    log(`${did('add')}: story puzzle "${file.puzzle}", solved only by the admin`)
  }

  for (const { player, gift, box, paper } of wanted) {
    const label = `Finale: ${player.name}`
    const text = message(box, paper)
    const old = clues.find((c) => c.boxId === gift.boxId.toUpperCase())
    for (const other of clues.filter((c) => c.label === label && c !== old)) {
      log(`note: another clue "${label}" (${other.id}) is on box ${other.boxId ?? '(none)'}; it is left alone`)
    }
    if (gift.paper !== paper) log(`note: box ${box} has paper "${gift.paper ?? ''}" in the admin, "${paper}" in your file`)
    if (old && (old.kind !== 'gift' || old.label !== label)) {
      log(`left alone: box ${box} already has another clue (${old.id} "${old.label}"), so ${player.name} gets no finale clue`)
      continue
    }
    const right =
      !!old &&
      !old.text &&
      old.opensAfter?.type === 'mystery' &&
      old.opensAfter.id === puzzleId &&
      old.opensAfter.everyone === true &&
      old.texts.find((t) => t.userId === player.userId)?.text === text
    if (right) {
      log(`same: clue ${old.id} "${label}", box ${box}`)
      continue
    }
    if (writing) {
      await call(old ? 'PUT' : 'POST', old ? `${CLUES}/${old.id}` : CLUES, {
        kind: 'gift',
        label,
        boxId: box,
        opensAfter: { type: 'mystery', id: puzzleId, everyone: true },
        // What was set on it by hand stays.
        releaseAt: old?.releaseAt ?? null,
        needsStart: old?.needsStart ?? false,
        opensBoxId: old?.opensBoxId ?? null,
        texts: [...(old?.texts.filter((t) => t.userId !== player.userId) ?? []), { userId: player.userId, text }],
      })
    }
    log(`${did(old ? 'update' : 'add')}: clue "${label}", box ${box}, after "${file.puzzle}" once everyone has solved it`)
    log(`    ${player.name}'s text: ${text}`)
  }

  if (puzzleId !== undefined && marks === puzzleId) log(`same: "${MEMORY_TITLE}" marks "${file.puzzle}"`)
  else {
    if (writing) await call('PUT', `${GAMES}/${game.id}`, { settings: { ...game.settings, marksPuzzle: puzzleId } })
    log(`${did('set')}: "${MEMORY_TITLE}" marks "${file.puzzle}"${marks === undefined ? '' : ` (it marked puzzle ${marks})`}`)
  }

  const after = await switches()
  log(`Switches after: ${show(after)}.`)
  if (after.finale !== before.finale || after.restore !== before.restore) throw new Error('A switch changed: check the Remote')
}
