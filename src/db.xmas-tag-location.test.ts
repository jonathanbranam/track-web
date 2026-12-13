import { describe, it, expect } from 'vitest'
import Database from 'better-sqlite3'
import { MIGRATIONS, migrate } from './db'

const ID = '0058_xmas_gift_drop_tag_location'

// A database as it was before the drop, with 0058 not yet recorded.
function before(): Database.Database {
  const db = new Database(':memory:')
  migrate(db)
  db.exec('ALTER TABLE xmas_gifts ADD COLUMN tag_location TEXT')
  db.prepare('DELETE FROM schema_migrations WHERE id = ?').run(ID)
  return db
}

const columns = (db: Database.Database) =>
  (db.pragma('table_info(xmas_gifts)') as { name: string }[]).map((c) => c.name)
const notes = (db: Database.Database) => db.prepare('SELECT notes FROM xmas_gifts ORDER BY box_id').pluck().all()

describe('0058 xmas gift drop tag location migration', () => {
  it('is in the list', () => {
    expect(MIGRATIONS.map((m) => m.id)).toContain(ID)
  })

  it('moves a stored location into the notes, then drops the column', () => {
    const db = before()
    db.exec(`
      INSERT INTO xmas_gifts (box_id, notes, tag_location) VALUES
        ('aaaa', NULL, 'under the bow'), ('bbbb', '', 'left side'), ('cccc', 'size L', 'bottom');
    `)

    migrate(db)

    expect(columns(db)).not.toContain('tag_location')
    expect(notes(db)).toEqual(['Tag location: under the bow', 'Tag location: left side', 'size L\nTag location: bottom'])
    expect(db.prepare('SELECT COUNT(*) FROM schema_migrations WHERE id = ?').pluck().get(ID)).toBe(1)
  })

  it('leaves the notes alone when there is no location', () => {
    const db = before()
    db.exec(`
      INSERT INTO xmas_gifts (box_id, notes, tag_location) VALUES
        ('aaaa', NULL, NULL), ('bbbb', '', ''), ('cccc', 'size L', '  '), ('dddd', 'blue', NULL);
    `)

    migrate(db)

    expect(columns(db)).not.toContain('tag_location')
    expect(notes(db)).toEqual([null, '', 'size L', 'blue'])
  })
})
