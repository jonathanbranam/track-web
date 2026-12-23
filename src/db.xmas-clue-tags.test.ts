import { describe, it, expect } from 'vitest'
import Database from 'better-sqlite3'
import { migrate, MIGRATIONS } from './db'

const FINALE = ['0070_xmas_finale', '0071_xmas_finale_actions']
// 0073 alters a 0072 table, so the two are released together, after neither finale one.
const TAGS = ['0072_xmas_clue_tags', '0073_xmas_tag_opens_after']
// 0074 alters a finale table, so it is released with or after those; the rest came later still.
const LATER = ['0074_xmas_finale_step_time', '0075_xmas_mysteries', '0076_xmas_puzzle_tag_from', '0077_xmas_step_opens_after', '0078_xmas_type_code', '0080_api_token_read_only', '0081_xmas_step_answer_from', '0082_xmas_mystery_opening', '0083_xmas_terminals', '0084_xmas_tag_order', '0085_xmas_clue_opens_after_everyone', '0086_xmas_hints', '0087_xmas_snowflake_pattern_hints', '0088_xmas_step_daily_gates']

const tables = (db: Database.Database) =>
  db.prepare("SELECT name, sql FROM sqlite_master WHERE type = 'table' ORDER BY name").all()

describe('0072 and 0073 xmas clue tag migrations', () => {
  const fresh = () => {
    const db = new Database(':memory:')
    migrate(db)
    return db
  }

  it('ends the same whether it runs before the finale tables or after them', () => {
    expect(MIGRATIONS.map((m) => m.id).slice(-18)).toEqual([...FINALE, ...TAGS, ...LATER])
    const inOrder = fresh()

    // Production: 0072 is released first, and the finale's arrive later.
    const db = new Database(':memory:')
    const all = [...MIGRATIONS]
    const without = all.filter((m) => ![...FINALE, ...LATER].includes(m.id))
    try {
      MIGRATIONS.splice(0, MIGRATIONS.length, ...without)
      migrate(db)
      expect(db.prepare("SELECT 1 FROM sqlite_master WHERE name = 'xmas_clue_tags'").get()).toBeDefined()
      expect(db.prepare("SELECT 1 FROM sqlite_master WHERE name = 'xmas_finale'").get()).toBeUndefined()
    } finally {
      MIGRATIONS.splice(0, MIGRATIONS.length, ...all)
    }
    migrate(db)

    expect(tables(db)).toEqual(tables(inOrder))
    expect(MIGRATIONS.map((m) => m.id).slice(-18)).toEqual([...FINALE, ...TAGS, ...LATER])
  })
})
