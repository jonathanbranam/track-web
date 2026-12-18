import type Database from 'better-sqlite3'
import type { IXmasTerminalRepository } from '../interfaces'

export class SqliteXmasTerminalRepository implements IXmasTerminalRepository {
  constructor(private db: Database.Database) {}

  savePass(hash: string): void {
    this.db
      .prepare(
        'INSERT INTO xmas_terminal (id, pass_hash, created_at) VALUES (1, ?, ?) ON CONFLICT(id) DO UPDATE SET pass_hash = excluded.pass_hash, created_at = excluded.created_at'
      )
      .run(hash, new Date().toISOString())
  }

  matches(hash: string): boolean {
    return this.db.prepare('SELECT 1 FROM xmas_terminal WHERE pass_hash = ?').get(hash) !== undefined
  }

  connectedAt(): string | null {
    return (this.db.prepare('SELECT created_at FROM xmas_terminal WHERE id = 1').pluck().get() as string | undefined) ?? null
  }

  disconnect(): void {
    this.db.prepare('DELETE FROM xmas_terminal').run()
  }
}
