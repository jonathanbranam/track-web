import { describe, it, expect } from 'vitest'
import Database from 'better-sqlite3'
import { migrate, MIGRATIONS } from './db'

const FINALE = ['0070_xmas_finale', '0071_xmas_finale_actions']
// 0073 alters a 0072 table, so the two are released together, after neither finale one.
const TAGS = ['0072_xmas_clue_tags', '0073_xmas_tag_opens_after']

const tables = (db: Database.Database) =>
  db.prepare("SELECT name, sql FROM sqlite_master WHERE type = 'table' ORDER BY name").all()

describe('0072 and 0073 xmas clue tag migrations', () => {
  const fresh = () => {
    const db = new Database(':memory:')
    migrate(db)
    return db
  }

  it('ends the same whether it runs before the finale tables or after them', () => {
    expect(MIGRATIONS.map((m) => m.id).slice(-4)).toEqual([...FINALE, ...TAGS])
    const inOrder = fresh()

    // Production: 0072 is released first, and 0070 and 0071 arrive later.
    const db = new Database(':memory:')
    const held = MIGRATIONS.splice(MIGRATIONS.findIndex((m) => m.id === FINALE[0]), FINALE.length)
    try {
      migrate(db)
      expect(db.prepare("SELECT 1 FROM sqlite_master WHERE name = 'xmas_clue_tags'").get()).toBeDefined()
      expect(db.prepare("SELECT 1 FROM sqlite_master WHERE name = 'xmas_finale'").get()).toBeUndefined()
    } finally {
      MIGRATIONS.splice(MIGRATIONS.findIndex((m) => m.id === TAGS[0]), 0, ...held)
    }
    migrate(db)

    expect(tables(db)).toEqual(tables(inOrder))
    expect(MIGRATIONS.map((m) => m.id).slice(-4)).toEqual([...FINALE, ...TAGS])
  })
})
