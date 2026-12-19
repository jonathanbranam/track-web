import type Database from 'better-sqlite3'
import type { IXmasTerminalRepository, XmasTerminal } from '../interfaces'

const DAY_MS = 24 * 60 * 60 * 1000
/** As long as the pass cookie lasts. */
const DEAD_AFTER_MS = 90 * DAY_MS
/** The last-seen time is written no more often than this. */
const SEEN_EVERY_MS = 60_000

const ago = (ms: number) => new Date(Date.now() - ms).toISOString()

export class SqliteXmasTerminalRepository implements IXmasTerminalRepository {
  constructor(private db: Database.Database) {}

  add(hash: string): void {
    this.db.prepare('DELETE FROM xmas_terminal WHERE COALESCE(last_seen_at, created_at) < ?').run(ago(DEAD_AFTER_MS))
    this.db.prepare('INSERT INTO xmas_terminal (pass_hash, created_at) VALUES (?, ?)').run(hash, new Date().toISOString())
  }

  seen(hash: string): boolean {
    const row = this.db.prepare('SELECT id, last_seen_at FROM xmas_terminal WHERE pass_hash = ?').get(hash) as
      | { id: number; last_seen_at: string | null }
      | undefined
    if (!row) return false
    if (!row.last_seen_at || row.last_seen_at <= ago(SEEN_EVERY_MS)) {
      this.db.prepare('UPDATE xmas_terminal SET last_seen_at = ? WHERE id = ?').run(new Date().toISOString(), row.id)
    }
    return true
  }

  list(): XmasTerminal[] {
    return this.db
      .prepare('SELECT id, created_at AS connectedAt, last_seen_at AS lastSeenAt FROM xmas_terminal ORDER BY created_at, id')
      .all() as XmasTerminal[]
  }

  disconnect(id: number): void {
    this.db.prepare('DELETE FROM xmas_terminal WHERE id = ?').run(id)
  }

  disconnectAll(): void {
    this.db.prepare('DELETE FROM xmas_terminal').run()
  }
}
