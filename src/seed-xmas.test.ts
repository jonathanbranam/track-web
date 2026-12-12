import { afterAll, describe, expect, it } from 'vitest'
import Database from 'better-sqlite3'
import { spawnSync } from 'child_process'
import fs from 'fs'
import os from 'os'
import path from 'path'
import { checkSeedTarget, seedXmas } from '../scripts/seed-xmas'
import { migrate, TABLE_NAMES } from './db'
import { SqliteXmasRepository } from './repositories/sqlite/xmas.repository'

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'seed-xmas-'))
afterAll(() => fs.rmSync(tmp, { recursive: true, force: true }))

function addUsers(db: Database.Database, names = ['admin', 'alice', 'bob', 'player']) {
  for (const name of names) {
    db.prepare('INSERT INTO users (email, password_hash, display_name) VALUES (?, ?, ?)').run(
      `${name}@example.com`,
      'x',
      name[0].toUpperCase() + name.slice(1)
    )
  }
}

function freshDb(file = ':memory:') {
  const db = new Database(file)
  migrate(db)
  return db
}

// Everything but the random IDs and the times.
function shape(db: Database.Database) {
  const repo = new SqliteXmasRepository(db)
  return {
    tags: repo.listTags().map(({ assigned, retired }) => ({ assigned, retired })),
    gifts: repo.listGifts().map((g) => ({
      recipient: g.recipient,
      note: g.note,
      paper: g.paper,
      status: g.status,
      notes: g.notes,
      tagged: g.publicId !== null,
      retired: g.retired,
      scans: g.scans.map((s) => s.userName),
    })),
  }
}

const otherTables = (db: Database.Database) =>
  TABLE_NAMES.filter((t) => !t.startsWith('xmas_')).map((t) => [t, db.prepare(`SELECT * FROM ${t}`).all()])

describe('seedXmas', () => {
  it('clears and seeds the same set every run', () => {
    const db = freshDb()
    addUsers(db)
    new SqliteXmasRepository(db).createTags(3)

    seedXmas(db)
    const first = shape(db)
    seedXmas(db)

    expect(shape(db)).toEqual(first)
    expect(first.tags).toHaveLength(12)
    expect(first.tags.filter((t) => !t.assigned && !t.retired)).toHaveLength(4)
    expect(first.tags.filter((t) => !t.assigned && t.retired)).toHaveLength(1)
    expect(first.gifts).toHaveLength(10)
    expect(first.gifts.filter((g) => g.retired)).toHaveLength(1)
    expect(new Set(first.gifts.map((g) => g.recipient))).toEqual(new Set(['Alice', 'Bob', 'Player', 'Beckett', null]))
    expect(first.gifts.filter((g) => !g.tagged)).toHaveLength(3)
    expect(first.gifts.flatMap((g) => g.scans)).toHaveLength(6)
  })

  it('leaves every other table alone', () => {
    const db = freshDb()
    addUsers(db)
    db.prepare("INSERT INTO groups (name, created_by_user_id) VALUES ('Branams', 1)").run()
    db.prepare(
      "INSERT INTO time_entries (user_id, description, started_at) VALUES (1, 'work', '2026-01-01T00:00:00Z')"
    ).run()
    const before = otherTables(db)

    seedXmas(db)
    seedXmas(db)

    expect(otherTables(db)).toEqual(before)
  })

  it('names the missing users and keeps the old data', () => {
    const db = freshDb()
    addUsers(db, ['admin', 'alice'])
    new SqliteXmasRepository(db).createTags(2)

    expect(() => seedXmas(db)).toThrow('bob@example.com, player@example.com')
    expect(new SqliteXmasRepository(db).listTags()).toHaveLength(2)
  })
})

describe('checkSeedTarget', () => {
  const file = path.join(tmp, 'dev.db')
  const prod = path.join(tmp, 'data.db')
  const link = path.join(tmp, 'link.db')
  fs.writeFileSync(file, '')
  fs.writeFileSync(prod, '')
  fs.symlinkSync(prod, link)

  it('accepts a dev database file', () => {
    expect(checkSeedTarget({ SQLITE_PATH: file })).toBe(fs.realpathSync(file))
  })

  it.each([
    ['no SQLITE_PATH', {}, 'SQLITE_PATH is not set'],
    ['a blank SQLITE_PATH', { SQLITE_PATH: '  ' }, 'SQLITE_PATH is not set'],
    ['production', { SQLITE_PATH: file, NODE_ENV: 'production' }, 'NODE_ENV'],
    ['data.db', { SQLITE_PATH: prod }, 'data.db'],
    ['data.db with padding and other case', { SQLITE_PATH: `${tmp}/DATA.db ` }, 'data.db'],
    ['a link to data.db', { SQLITE_PATH: link }, 'data.db'],
    ['an in-memory database', { SQLITE_PATH: ':memory:' }, 'database file'],
    ['a missing file', { SQLITE_PATH: path.join(tmp, 'none.db') }, 'no database'],
  ])('refuses %s', (_name, vars, message) => {
    expect(() => checkSeedTarget(vars)).toThrow(message)
  })
})

describe('the preview database', () => {
  // A throwaway copy of the preview's layout; never the real one.
  const root = path.join(tmp, 'checkout')
  const dir = path.join(root, '.agent-instance/preview')
  const preview = path.join(dir, 'preview.db')
  const fileLink = path.join(tmp, 'to-preview.db')
  const dirLink = path.join(tmp, 'to-preview-dir')
  fs.mkdirSync(dir, { recursive: true })
  fs.writeFileSync(preview, '')
  fs.symlinkSync(preview, fileLink)
  fs.symlinkSync(dir, dirLink)

  it.each([
    ['by absolute path', preview],
    ['by relative path', path.relative(process.cwd(), preview)],
    ['in other case', preview.toUpperCase()],
    ['through a link to the file', fileLink],
    ['through a link to its folder', path.join(dirLink, 'preview.db')],
  ])('is refused %s', (_name, given) => {
    expect(() => checkSeedTarget({ SQLITE_PATH: given })).toThrow('stop and ask the human')
  })

  it('is refused by preview.sh seed before anything happens', () => {
    // A copy of the script alone: it works in its own parent folder, so has nothing to harm.
    const copy = path.join(tmp, 'script-only')
    fs.mkdirSync(path.join(copy, 'scripts'), { recursive: true })
    fs.copyFileSync(path.resolve(__dirname, '../scripts/preview.sh'), path.join(copy, 'scripts/preview.sh'))

    const result = spawnSync('bash', [path.join(copy, 'scripts/preview.sh'), 'seed'], { encoding: 'utf8' })

    expect(result.status).toBe(1)
    expect(result.stderr).toContain('stop and ask the human')
    expect(fs.readdirSync(copy)).toEqual(['scripts'])
  })
})

describe('seed-xmas command', () => {
  const root = path.resolve(__dirname, '..')
  const run = (vars: Record<string, string>) => {
    const env: NodeJS.ProcessEnv = { ...process.env, ...vars }
    if (!('SQLITE_PATH' in vars)) delete env.SQLITE_PATH
    if (!('NODE_ENV' in vars)) delete env.NODE_ENV
    return spawnSync(path.join(root, 'node_modules/.bin/tsx'), ['scripts/seed-xmas.ts'], {
      cwd: root,
      env,
      encoding: 'utf8',
    })
  }

  it('exits non-zero and touches nothing when it refuses, and seeds otherwise', () => {
    const file = path.join(tmp, 'cli.db')
    const db = freshDb(file)
    addUsers(db)
    db.close()
    const before = fs.readFileSync(file)

    expect(run({}).status).toBe(1)
    expect(run({ SQLITE_PATH: file, NODE_ENV: 'production' }).status).toBe(1)
    expect(run({ SQLITE_PATH: path.join(tmp, 'absent.db') }).status).toBe(1)
    expect(fs.existsSync(path.join(tmp, 'absent.db'))).toBe(false)
    expect(fs.readFileSync(file).equals(before)).toBe(true)

    const ok = run({ SQLITE_PATH: file })
    expect(ok.stderr).toBe('')
    expect(ok.status).toBe(0)
    expect(ok.stdout).toContain('generated 12 tags')
  }, 60_000)
})
