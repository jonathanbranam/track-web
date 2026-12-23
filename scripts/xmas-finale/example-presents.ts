// An example of the presents at the end of the finale, for the preview or a
// throwaway instance (docs/xmas/finale-placeholder.md, "Presents at the end"):
// a story puzzle only the admin marks, two new presents each with a clue of kind
// gift for its owner, and the puzzle set on the last finale game. Never production.
//
//   EMAIL=preview@example.com PASSWORD=preview \
//     npx tsx scripts/xmas-finale/example-presents.ts --players Sam,Kit
//
// The first player named is to register their present, the second is not. With
// PLAYER_EMAIL and PLAYER_PASSWORD (the first one's login) the script registers
// it; without, it says what to type on their phone.
import { parseArgs } from 'util'

const { values } = parseArgs({
  options: { api: { type: 'string', default: 'http://localhost:3100' }, players: { type: 'string' } },
})
const api = new URL(values.api!)
if (/(^|\.)branam\.us\.?$/.test(api.hostname)) throw new Error(`${api.hostname} is production: this is example data only`)

const PUZZLE = 'Finale presents (example)'
const GAME = 'Memory modules'

async function session(email: string, password: string) {
  let cookie = ''
  const call = async <T = any>(method: string, path: string, body?: unknown): Promise<T> => {
    const res = await fetch(new URL(path, api), {
      method,
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
    if (!res.ok) throw new Error(`${method} ${path}: ${res.status} ${await res.text()}`)
    cookie ||= res.headers.get('set-cookie')?.split(';')[0] ?? ''
    return (await res.json()) as T
  }
  await call('POST', '/api/auth/login', { email, password })
  return call
}

async function main() {
  const { EMAIL, PASSWORD, PLAYER_EMAIL, PLAYER_PASSWORD } = process.env
  if (!EMAIL || !PASSWORD) throw new Error('Set EMAIL and PASSWORD of the admin')
  const admin = await session(EMAIL, PASSWORD)

  const { players: family } = await admin<{ players: { userId: number; name: string }[] }>('GET', '/api/xmas/admin/game')
  const names = values.players?.split(',').map((n) => n.trim().toLowerCase()) ?? []
  const players = names.map((n) => family.find((p) => p.name.toLowerCase() === n))
  const [first, second] = players
  if (players.length !== 2 || !first || !second || first === second) {
    throw new Error(`--players takes two of: ${family.map((p) => p.name).join(', ')}`)
  }

  const { games } = await admin<{ games: { id: number; title: string; status: string; settings: Record<string, unknown> }[] }>('GET', '/api/xmas/admin/finale/games')
  const game = games.find((g) => g.title === GAME)
  if (!game) throw new Error(`No finale game "${GAME}": load the finale first (load.ts)`)
  if (game.status === 'running') throw new Error(`"${GAME}" is running: press "Start everything over" first`)

  const listed = await admin<{ puzzles: { id: number; name: string }[] }>('GET', '/api/xmas/admin/mysteries')
  if (listed.puzzles.some((p) => p.name === PUZZLE)) throw new Error(`There is already a story puzzle "${PUZZLE}": the example is set up`)
  const { id } = await admin<{ id: number }>('POST', '/api/xmas/admin/mysteries', { name: PUZZLE })

  const boxes: string[] = []
  const tags: string[] = []
  for (const player of [first, second]) {
    // A tag of its own, so that its player can register it by opening it.
    const { tags: made } = await admin<{ tags: { publicId: string }[] }>('POST', '/api/xmas/admin/tags', { count: 1 })
    tags.push(made[0].publicId)
    const { gift } = await admin<{ gift: { boxId: string } }>('POST', '/api/xmas/admin/gifts', {
      publicId: made[0].publicId,
      recipient: player.name,
      note: 'Finale example present',
      status: 'wrapped',
    })
    boxes.push(gift.boxId)
    await admin('POST', '/api/xmas/admin/game/clues', {
      kind: 'gift',
      label: `Finale example: ${player.name}`,
      boxId: gift.boxId,
      // Everyone: it opens with no scan, once the finale marks the puzzle.
      opensAfter: { type: 'mystery', id, everyone: true },
      texts: [{ userId: player.userId, text: `${player.name}, this one is yours. (An example message.)` }],
    })
  }
  await admin('PUT', `/api/xmas/admin/finale/games/${game.id}`, { settings: { ...game.settings, marksPuzzle: id } })

  console.log(`Story puzzle ${id} "${PUZZLE}", set on game ${game.id} "${GAME}".`)
  console.log(`${first.name}: box ${boxes[0]} (to be registered). ${second.name}: box ${boxes[1]} (left unregistered).`)
  if (PLAYER_EMAIL && PLAYER_PASSWORD) {
    const player = await session(PLAYER_EMAIL, PLAYER_PASSWORD)
    await player('POST', '/api/xmas/scans', { publicId: tags[0] })
    console.log(`Registered box ${boxes[0]} as ${PLAYER_EMAIL}.`)
  } else {
    console.log(`To register it: on ${first.name}'s phone, logged in, open /g/${tags[0]} on the xmas site.`)
  }
}

main().catch((e) => {
  console.error((e as Error).message)
  process.exit(1)
})
