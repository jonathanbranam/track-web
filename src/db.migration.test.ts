import { describe, it, expect } from 'vitest'
import Database from 'better-sqlite3'
import { MIGRATIONS, migrate } from './db'
import { SqliteSessionRepository } from './repositories/sqlite/session.repository'
import { SqliteXmasRepository } from './repositories/sqlite/xmas.repository'
import { snowStandingOf } from './routes/xmasSnowflake'
import { snowflakeScore } from './utils/xmasSnowflake'

// Drives the migration list by hand so we can seed legacy `game_scenarios` /
// `game_unit_defs` rows *before* the 0034 rename runs, then assert the rebuild
// preserved them in `game_dt_variants` / `game_dt_unit_defs` keyed by variant_id.
function runThrough(db: Database.Database, lastId: string): void {
  for (const m of MIGRATIONS) {
    m.up(db)
    if (m.id === lastId) return
  }
}

function runOnly(db: Database.Database, id: string): void {
  const m = MIGRATIONS.find(x => x.id === id)
  if (!m) throw new Error(`migration ${id} not found`)
  m.up(db)
}

describe('0034 DT variant-table rename migration', () => {
  it('preserves prior scenario + unit-def rows keyed by variant_id', () => {
    const db = new Database(':memory:')
    db.pragma('foreign_keys = ON')
    // Apply every migration up to and including the legacy unit-def table.
    runThrough(db, '0033_game_unit_defs')

    // Seed legacy rows as the old schema stored them.
    db.prepare(
      `INSERT INTO game_scenarios (game_slug, scenario_id, name, is_default, created_at, updated_at)
       VALUES ('dungeon-tactics-solo', 'default', 'Default', 1, '2026-01-01', '2026-01-01'),
              ('dungeon-tactics-solo', 'slow', 'Slow Enemies', 0, '2026-01-02', '2026-01-02')`
    ).run()
    db.prepare(
      `INSERT INTO game_unit_defs (game_slug, scenario_id, archetype, def_json, updated_at)
       VALUES ('dungeon-tactics-solo', 'default', 'melee', '{"maxHp":3}', '2026-01-01'),
              ('dungeon-tactics-solo', 'slow', 'melee', '{"maxHp":9}', '2026-01-02')`
    ).run()

    // Run the rename rebuild.
    runOnly(db, '0034_dt_variant_tables_rename')

    // Old tables are gone.
    const oldTables = db
      .prepare(
        `SELECT name FROM sqlite_master WHERE type='table'
           AND name IN ('game_scenarios', 'game_unit_defs')`
      )
      .all()
    expect(oldTables).toHaveLength(0)

    // Variants preserved, keyed by variant_id, with the single default intact.
    const variants = db
      .prepare('SELECT variant_id, name, is_default FROM game_dt_variants ORDER BY variant_id')
      .all() as { variant_id: string; name: string; is_default: number }[]
    expect(variants).toEqual([
      { variant_id: 'default', name: 'Default', is_default: 1 },
      { variant_id: 'slow', name: 'Slow Enemies', is_default: 0 },
    ])

    // Unit defs preserved with def_json intact, keyed by (variant_id, archetype).
    const slowMelee = db
      .prepare('SELECT def_json FROM game_dt_unit_defs WHERE variant_id = ? AND archetype = ?')
      .get('slow', 'melee') as { def_json: string }
    expect(JSON.parse(slowMelee.def_json)).toEqual({ maxHp: 9 })

    db.close()
  })
})

describe('0037 sessions migration + SqliteSessionRepository', () => {
  it('creates the sessions table and token_hash index', () => {
    const db = new Database(':memory:')
    migrate(db)

    const table = db
      .prepare(`SELECT name FROM sqlite_master WHERE type='table' AND name='sessions'`)
      .get()
    expect(table).toBeTruthy()

    const index = db
      .prepare(`SELECT name FROM sqlite_master WHERE type='index' AND name='idx_sessions_hash'`)
      .get()
    expect(index).toBeTruthy()

    db.close()
  })

  it('pruneExpired deletes only past-expiry rows', () => {
    const db = new Database(':memory:')
    db.pragma('foreign_keys = ON')
    migrate(db)
    db.prepare('INSERT INTO users (email, password_hash) VALUES (?, ?)').run('u@example.com', 'h')
    const userId = 1
    const repo = new SqliteSessionRepository(db)

    const past = '2000-01-01T00:00:00.000Z'
    const future = new Date(Date.now() + 86_400_000).toISOString()
    repo.create(userId, 'hash-expired-1', past, 'agent')
    repo.create(userId, 'hash-expired-2', past, null)
    repo.create(userId, 'hash-live', future, 'agent')

    const deleted = repo.pruneExpired()
    expect(deleted).toBe(2)

    // The live row survives; the expired rows are gone.
    expect(repo.findByHash('hash-live')).not.toBeNull()
    expect(repo.findByHash('hash-expired-1')).toBeNull()

    // No-op on a second run.
    expect(repo.pruneExpired()).toBe(0)

    db.close()
  })
})

describe('0044 xmas gifts without a tag', () => {
  it('keeps existing tags, gifts and scans, and allows gifts with no tag', () => {
    const db = new Database(':memory:')
    db.pragma('foreign_keys = ON')
    runThrough(db, '0043_xmas_tag_retired')
    db.exec(`
      INSERT INTO users (email, password_hash) VALUES ('a@example.com', 'x');
      INSERT INTO xmas_tags (public_id, retired_at) VALUES ('aaaa', NULL), ('bbbb', '2026-12-01T00:00:00.000Z'), ('cccc', NULL);
      INSERT INTO xmas_gifts (id, public_id, box_id, recipient, note, paper)
        VALUES (3, 'aaaa', 'dddd', 'Sam', 'kite', 'stars'), (7, 'bbbb', 'eeee', NULL, NULL, NULL);
      INSERT INTO xmas_scans (gift_id, user_id) VALUES (3, 1), (7, 1);
    `)
    const tags = db.prepare('SELECT * FROM xmas_tags ORDER BY public_id').all()
    const scans = db.prepare('SELECT * FROM xmas_scans ORDER BY id').all()

    runOnly(db, '0044_xmas_gift_untagged')

    expect(db.pragma('foreign_keys', { simple: true })).toBe(1)
    expect(db.pragma('foreign_key_check')).toEqual([])
    expect(db.prepare('SELECT * FROM xmas_tags ORDER BY public_id').all()).toEqual(tags)
    expect(db.prepare('SELECT * FROM xmas_scans ORDER BY id').all()).toEqual(scans)
    expect(
      db.prepare('SELECT id, public_id, box_id, recipient, note, paper, status, retired_at FROM xmas_gifts ORDER BY id').all()
    ).toEqual([
      { id: 3, public_id: 'aaaa', box_id: 'dddd', recipient: 'Sam', note: 'kite', paper: 'stars', status: 'wrapped', retired_at: null },
      { id: 7, public_id: 'bbbb', box_id: 'eeee', recipient: null, note: null, paper: null, status: 'wrapped', retired_at: '2026-12-01T00:00:00.000Z' },
    ])
    db.exec("INSERT INTO xmas_gifts (box_id) VALUES ('ffff'), ('gggg')")
    // Scans still cascade from the rebuilt table.
    db.exec('DELETE FROM xmas_gifts WHERE id = 3')
    expect(db.prepare('SELECT gift_id FROM xmas_scans').pluck().all()).toEqual([7])
    db.close()
  })
})

describe('0045 xmas written tags', () => {
  it('marks only the tags that carry a gift as written', () => {
    const db = new Database(':memory:')
    db.pragma('foreign_keys = ON')
    runThrough(db, '0044_xmas_gift_untagged')
    db.exec(`
      INSERT INTO xmas_tags (public_id) VALUES ('aaaa'), ('bbbb');
      INSERT INTO xmas_gifts (public_id, box_id) VALUES ('aaaa', 'cccc'), (NULL, 'dddd');
    `)
    runOnly(db, '0045_xmas_tag_written')
    expect(
      db.prepare('SELECT public_id, written_at IS NOT NULL AS written FROM xmas_tags ORDER BY public_id').all()
    ).toEqual([{ public_id: 'aaaa', written: 1 }, { public_id: 'bbbb', written: 0 }])
    db.close()
  })
})

describe('0046 xmas armed record', () => {
  it('adds one record at most, gone with its gift', () => {
    const db = new Database(':memory:')
    db.pragma('foreign_keys = ON')
    runThrough(db, '0046_xmas_armed')
    db.exec("INSERT INTO xmas_gifts (id, box_id) VALUES (1, 'cccc')")
    const insert = db.prepare("INSERT INTO xmas_armed (id, gift_id, old_tag, armed_at) VALUES (?, 1, 'retire', '')")
    insert.run(1)
    expect(() => insert.run(2)).toThrow()
    db.exec('DELETE FROM xmas_gifts')
    expect(db.prepare('SELECT COUNT(*) FROM xmas_armed').pluck().get()).toBe(0)
    db.close()
  })
})

describe('0053 xmas paper lowercase', () => {
  it('lowercases the papers already stored', () => {
    const db = new Database(':memory:')
    runThrough(db, '0052_xmas_gift_tag_location')
    db.exec(`
      INSERT INTO xmas_gifts (box_id, paper) VALUES ('aaaa', 'Red Snowflakes'), ('bbbb', ' Stars '), ('cccc', NULL);
    `)
    runOnly(db, '0053_xmas_paper_lowercase')
    expect(db.prepare('SELECT paper FROM xmas_gifts ORDER BY id').pluck().all()).toEqual(['red snowflakes', 'stars', null])
    db.close()
  })
})

describe('0055 xmas gift open set migration', () => {
  it('only adds the column: existing gifts keep their data, linked to none', () => {
    const db = new Database(':memory:')
    runThrough(db, '0054_xmas_conn_broken_word')
    db.prepare("INSERT INTO xmas_gifts (box_id, note, recipient, notes) VALUES ('abcd', 'Lego', 'Sam', 'size L')").run()
    const before = db.prepare('SELECT * FROM xmas_gifts').get() as object

    runOnly(db, '0055_xmas_gift_open_set')

    expect(db.prepare('SELECT * FROM xmas_gifts').get()).toEqual({ ...before, open_set: null })
  })
})

describe('0056 xmas gift opening migration', () => {
  it('adds empty opening fields and leaves existing gifts as they were', () => {
    const db = new Database(':memory:')
    runThrough(db, '0055_xmas_gift_open_set')
    db.prepare("INSERT INTO xmas_gifts (box_id, note, recipient, notes, open_set) VALUES ('abcd', 'Lego', 'Sam', 'blue', 1)").run()
    const before = db.prepare('SELECT * FROM xmas_gifts').get() as object

    runOnly(db, '0056_xmas_gift_opening')

    expect(db.prepare('SELECT * FROM xmas_gifts').get()).toEqual({
      ...before, size: null, open_after: null, opened_at: null, opened_by: null,
    })
  })
})

describe('0067 Snowflake clue words migration', () => {
  it('keeps a saved puzzle and its play, every word a clue and bonus word', () => {
    const db = new Database(':memory:')
    db.pragma('foreign_keys = ON')
    runThrough(db, '0066_xmas_snowflake_goal')
    const date = '2020-12-19'
    const words = ['trouble', 'robot', 'rebel', 'reboot']
    const userId = Number(db.prepare("INSERT INTO users (email, password_hash) VALUES ('a@example.com', 'x')").run().lastInsertRowid)
    const save = db.prepare(
      'INSERT INTO xmas_snowflakes (date, letters, centre, words, goal, accepted, unlock) VALUES (?, ?, ?, ?, ?, ?, ?)'
    )
    save.run(date, 'trouble', 'r', JSON.stringify(words), null, JSON.stringify(['rout', 'robot']), 'Under the bed')
    save.run('2020-12-20', 'sleight', 'l', '[]', 40, '["hill"]', null)
    const find = db.prepare('INSERT INTO xmas_snowflake_finds (date, user_id, word) VALUES (?, ?, ?)')
    for (const word of ['robot', 'rout']) find.run(date, userId, word)
    db.prepare('INSERT INTO xmas_snowflake_hints (date, user_id) VALUES (?, ?)').run(date, userId)
    db.prepare("INSERT INTO xmas_snowflake_seen (date, user_id, kind) VALUES (?, ?, 'puzzle')").run(date, userId)

    runOnly(db, '0067_xmas_snowflake_clues')
    runOnly(db, '0087_xmas_snowflake_pattern_hints')

    const repo = new SqliteXmasRepository(db)
    const puzzle = repo.snowflakes.getPuzzle(date)!
    expect(puzzle).toEqual({ date, letters: 'trouble', centre: 'r', words, clues: words, goal: null, accepted: ['rout', 'robot'], unlock: 'Under the bed' })
    expect(repo.snowflakes.getPuzzle('2020-12-20')).toMatchObject({ words: [], clues: [], goal: 40 })
    expect(repo.snowflakes.listSeen(userId)).toEqual([{ date, kind: 'puzzle' }])

    const before = snowStandingOf(repo, puzzle, userId)
    expect(before).toMatchObject({ words: ['robot', 'rout'], hinted: true, solvedAt: null, clue: null })
    // ROBOT 5 + 5 as a bonus word, ROUT 1.
    expect(snowflakeScore(before.words, puzzle.letters, puzzle.words)).toBe(11)

    for (const word of ['trouble', 'rebel', 'reboot']) repo.snowflakes.addFind(date, userId, word)
    expect(snowStandingOf(repo, puzzle, userId)).toMatchObject({ clue: 'Under the bed' })
    expect(snowStandingOf(repo, puzzle, userId).solvedAt).not.toBeNull()
    db.close()
  })
})
