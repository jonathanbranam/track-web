import { describe, it, expect } from 'vitest'
import Database from 'better-sqlite3'
import { migrate } from './db'
import { SqliteXmasRepository } from './repositories/sqlite/xmas.repository'
import { XMAS_SYSTEM_DEFAULTS, xmasStage } from './utils/xmasSystem'

const ID = '0068_xmas_restore_switch'

describe('0068 xmas restore switch migration', () => {
  it('drops a saved stage 4 date, which restores nothing on any date', () => {
    const db = new Database(':memory:')
    migrate(db)
    db.prepare('DELETE FROM schema_migrations WHERE id = ?').run(ID)
    // Settings as saved before the switch existed.
    const { restored: _, ...rest } = XMAS_SYSTEM_DEFAULTS
    const stageDates = { failing: '2026-12-10', takeover: '2026-12-17', restored: '2026-12-25' }
    db.prepare('INSERT INTO xmas_settings (id, data) VALUES (1, ?)').run(
      JSON.stringify({ ...rest, phase: 'live', systemName: 'SLEIGHWARE', stageDates })
    )

    migrate(db)

    const settings = new SqliteXmasRepository(db).getSystemSettings()
    expect(settings).toMatchObject({ phase: 'live', systemName: 'SLEIGHWARE', restored: false })
    expect(settings.stageDates).toEqual({ failing: '2026-12-10', takeover: '2026-12-17' })
    for (const day of ['2026-12-24', '2026-12-25', '2026-12-26', '2030-01-01']) expect(xmasStage(day, settings)).toBe(3)
    expect(db.prepare('SELECT COUNT(*) FROM schema_migrations WHERE id = ?').pluck().get(ID)).toBe(1)
  })
})
