import { describe, it, expect } from 'vitest'
import Database from 'better-sqlite3'
import { migrate } from './db'
import { SqliteXmasRepository } from './repositories/sqlite/xmas.repository'
import { XMAS_SYSTEM_DEFAULTS } from './utils/xmasSystem'

const ID = '0070_xmas_finale'

describe('0070 xmas finale migration', () => {
  it('leaves the switch off, with no games, and existing play as it was', () => {
    const db = new Database(':memory:')
    migrate(db)
    // A database already in play.
    const repo = new SqliteXmasRepository(db)
    repo.saveSystemSettings({ ...XMAS_SYSTEM_DEFAULTS, phase: 'live' })
    db.prepare("INSERT INTO users (id, email, password_hash) VALUES (2, 'sam@example.com', 'x')").run()
    const [tag] = repo.createTags(1)
    const gift = repo.createGift(tag, 'Sam', 'Bike', 'plaid', { status: 'under_tree' })
    expect(gift.ok).toBe(true)
    repo.recordScan(tag, 2)
    const play = () => ({
      settings: repo.getSystemSettings(),
      gifts: repo.listGifts(),
      scans: repo.listScanned(2),
    })
    const before = play()
    // Back to before the finale: seeded first, as reading a tag asks the games list.
    db.exec('DROP TABLE xmas_finale; DROP TABLE xmas_finale_runs; DROP TABLE xmas_finale_games')
    // 0074 adds a column to a table dropped here, so it runs again too.
    db.prepare('DELETE FROM schema_migrations WHERE id IN (?, ?)').run(ID, '0074_xmas_finale_step_time')

    migrate(db)

    expect(play()).toEqual(before)
    expect(repo.finale.isOn()).toBe(false)
    expect(repo.finale.currentGameId()).toBeNull()
    expect(repo.finale.listGames()).toEqual([])
  })
})
