// Dev only: clears the xmas tables and seeds a small set of tags, gifts and scans.
// Usage: SQLITE_PATH=<dev db> npm run seed:xmas   (docs: README, "Xmas dev data")
//
// The checks below must see the real environment, so nothing that loads dotenv
// (src/env.ts, src/db.ts) is imported at the top of this file.
import fs from 'fs'
import path from 'path'
import type Database from 'better-sqlite3'
import { SqliteXmasRepository } from '../src/repositories/sqlite/xmas.repository'
import type { XmasGiftImport } from '../src/repositories/interfaces'
import type { XmasStatus } from '../src/utils/xmasStatus'

const TAG_COUNT = 12

const PLAYERS = ['alice@example.com', 'bob@example.com', 'player@example.com'] as const
type Player = (typeof PLAYERS)[number]

interface SeedGift {
  recipient: Player | null
  note: string
  paper: string
  /** Scans in order; one player's repeat on the same day is not stored, so list each player once. */
  scans: Player[]
  retired?: boolean
  status?: XmasStatus
  notes?: string
}

const GIFTS: SeedGift[] = [
  { recipient: 'alice@example.com', note: 'Wool socks', paper: 'Red snowflakes', scans: ['alice@example.com', 'bob@example.com'] },
  { recipient: 'alice@example.com', note: 'Puzzle book', paper: 'Gold stars', scans: [] },
  { recipient: 'bob@example.com', note: 'Board game', paper: 'Green trees', scans: ['bob@example.com', 'alice@example.com'] },
  { recipient: 'bob@example.com', note: 'Headlamp', paper: 'Red snowflakes', scans: [] },
  { recipient: 'player@example.com', note: 'Coffee beans', paper: 'Brown kraft', scans: ['player@example.com'] },
  { recipient: null, note: 'Chocolate box', paper: 'Gold stars', scans: [], status: 'under_tree', notes: 'Keep cool' },
  { recipient: 'player@example.com', note: 'Returned sweater', paper: 'Green trees', scans: ['player@example.com'], retired: true },
]

/** Gifts still to be wrapped and tagged. */
const UNTAGGED: XmasGiftImport[] = [
  { note: 'Kite', recipient: 'Alice', status: 'in_hand', notes: null },
  { note: 'Dog chew', recipient: 'Beckett', status: 'ordered', notes: 'Arrives next week' },
  { note: 'Scarf', recipient: null, status: 'not_purchased', notes: null },
]

/** Real path of `file`, following symlinks even when the final target is missing. */
function realTarget(file: string): string {
  let current = path.resolve(file)
  for (let hops = 0; hops < 40; hops++) {
    try {
      if (!fs.lstatSync(current).isSymbolicLink()) break
    } catch {
      break
    }
    current = path.resolve(path.dirname(current), fs.readlinkSync(current))
  }
  return fs.existsSync(current) ? fs.realpathSync(current) : current
}

const PREVIEW_REFUSAL =
  'Refused: the human is using the preview to test real production puzzles. Do not wipe or re-seed it, ' +
  'and do not work around this. If you think it must be reset, stop and ask the human.'

/** True for the preview database of any checkout (case-insensitive, as macOS paths are). */
const isPreviewDb = (file: string) =>
  path.resolve(file).toLowerCase().endsWith(path.join(path.sep, '.agent-instance', 'preview', 'preview.db'))

/** The database to seed, or an Error saying why not. Opens and writes nothing. */
export function checkSeedTarget(vars: Record<string, string | undefined>): string {
  // better-sqlite3 trims the name it is given, so check what it would open.
  const given = vars.SQLITE_PATH?.trim()
  if (!given) throw new Error('SQLITE_PATH is not set: name the dev database to seed (there is no default)')
  if (vars.NODE_ENV === 'production') throw new Error('NODE_ENV is production')
  if (given === ':memory:') throw new Error('SQLITE_PATH must be a database file')
  const target = realTarget(given)
  if ([given, target].some(isPreviewDb)) throw new Error(PREVIEW_REFUSAL)
  if ([given, target].some((p) => path.basename(p).toLowerCase() === 'data.db')) {
    throw new Error(`${given} looks like the production database (data.db)`)
  }
  if (!fs.existsSync(target) || !fs.statSync(target).isFile()) {
    throw new Error(`no database at ${given}: create it and its users first`)
  }
  return target
}

/** Replaces all xmas data in `db` with the seed set and returns what it did, one line each. */
export function seedXmas(db: Database.Database): string[] {
  const repo = new SqliteXmasRepository(db)
  return db.transaction(() => {
    const users = new Map<Player, { id: number; name: string }>()
    const missing: string[] = []
    for (const email of PLAYERS) {
      const row = db.prepare('SELECT id, display_name FROM users WHERE email = ?').get(email) as
        | { id: number; display_name: string | null }
        | undefined
      // The same name the family list uses.
      if (row) users.set(email, { id: row.id, name: row.display_name?.trim() || email.split('@')[0] })
      else missing.push(email)
    }
    if (missing.length) {
      throw new Error(`missing users: ${missing.join(', ')} (scripts/preview.sh start server creates them)`)
    }

    const count = (table: string) => db.prepare(`SELECT COUNT(*) FROM ${table}`).pluck().get() as number
    const lines = [
      `cleared ${count('xmas_tags')} tags, ${count('xmas_gifts')} gifts, ${count('xmas_scans')} scans`,
    ]
    db.exec('DELETE FROM xmas_scans; DELETE FROM xmas_gifts; DELETE FROM xmas_tags;')

    const tags = repo.createTags(TAG_COUNT)
    lines.push(`generated ${tags.length} tags`)

    GIFTS.forEach((seed, i) => {
      const recipient = seed.recipient && users.get(seed.recipient)!.name
      const result = repo.createGift(tags[i], recipient, seed.note, seed.paper, { status: seed.status, notes: seed.notes })
      if (!result.ok) throw new Error(`could not create a gift: ${result.error}`)
      for (const scanner of seed.scans) repo.recordScan(tags[i], users.get(scanner)!.id)
      if (seed.retired) repo.setGiftRetired(result.gift.id, true)
      lines.push(
        `gift ${tags[i]} box ${result.gift.boxId}: ${seed.note} for ${recipient ?? '(no recipient)'}, ` +
          `${seed.scans.length} scan(s)${seed.retired ? ', retired' : ''}`
      )
    })

    for (const gift of repo.importGifts(UNTAGGED)) {
      lines.push(`gift with no tag, box ${gift.boxId}: ${gift.note} for ${gift.recipient ?? '(no recipient)'}`)
    }

    const blank = tags.slice(GIFTS.length)
    const retiredTag = blank.pop()!
    repo.setRetired(retiredTag, true)
    lines.push(`blank tags: ${blank.join(', ')}`)
    lines.push(`retired tag: ${retiredTag}`)
    return lines
  })()
}

async function main(): Promise<void> {
  // Refuse on the raw environment first, then again with whatever .env adds.
  checkSeedTarget(process.env)
  await import('dotenv/config')
  const target = checkSeedTarget(process.env)
  process.env.SQLITE_PATH = target
  const { getDb } = await import('../src/db')
  const db = getDb()
  const lines = seedXmas(db)
  db.close()
  console.log(`seeded xmas data in ${target}`)
  for (const line of lines) console.log(`  ${line}`)
}

if (path.basename(process.argv[1] ?? '') === 'seed-xmas.ts') {
  main().catch((err: Error) => {
    console.error(`seed:xmas refused or failed: ${err.message}`)
    process.exit(1)
  })
}
