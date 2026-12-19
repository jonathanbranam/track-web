import { describe, it, expect } from 'vitest'
import Database from 'better-sqlite3'
import { migrate, MIGRATIONS } from './db'
import { SqliteXmasTerminalRepository } from './repositories/sqlite/xmasTerminal.repository'

describe('0083 xmas terminals migration', () => {
  it('keeps the pass of the Terminal connected before it', () => {
    const db = new Database(':memory:')
    const all = [...MIGRATIONS]
    try {
      MIGRATIONS.splice(all.findIndex((m) => m.id === '0083_xmas_terminals'))
      migrate(db)
    } finally {
      MIGRATIONS.splice(0, MIGRATIONS.length, ...all)
    }
    db.prepare("INSERT INTO xmas_terminal (id, pass_hash, created_at) VALUES (1, 'tv-hash', '2026-12-19T12:00:00.000Z')").run()
    migrate(db)

    const repo = new SqliteXmasTerminalRepository(db)
    expect(repo.list()).toEqual([{ id: 1, connectedAt: '2026-12-19T12:00:00.000Z', lastSeenAt: null }])
    expect(repo.seen('tv-hash')).toBe(true)
    repo.add('laptop-hash')
    expect(repo.list().map((t) => t.id)).toEqual([1, 2])
  })
})
