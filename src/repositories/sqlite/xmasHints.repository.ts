import type Database from 'better-sqlite3'
import type { IXmasHintRepository, XmasHintGame } from '../interfaces'

export class SqliteXmasHintRepository implements IXmasHintRepository {
  constructor(private db: Database.Database) {}

  list(game: XmasHintGame, key: string): string[] {
    const json = this.db.prepare('SELECT hints FROM xmas_hints WHERE game = ? AND key = ?').pluck().get(game, key) as
      | string
      | undefined
    return json ? (JSON.parse(json) as string[]) : []
  }

  set(game: XmasHintGame, key: string, hints: string[]): void {
    this.db
      .prepare(
        `INSERT INTO xmas_hints (game, key, hints) VALUES (?, ?, ?)
         ON CONFLICT(game, key) DO UPDATE SET hints = excluded.hints`
      )
      .run(game, key, JSON.stringify(hints))
  }

  opened(game: XmasHintGame, key: string, userId: number): number {
    return (
      (this.db
        .prepare('SELECT opened FROM xmas_hints_opened WHERE game = ? AND key = ? AND user_id = ?')
        .pluck()
        .get(game, key, userId) as number | undefined) ?? 0
    )
  }

  openNext(game: XmasHintGame, key: string, userId: number, total: number): number {
    const next = Math.min(this.opened(game, key, userId) + 1, total)
    this.db
      .prepare(
        `INSERT INTO xmas_hints_opened (game, key, user_id, opened) VALUES (?, ?, ?, ?)
         ON CONFLICT(game, key, user_id) DO UPDATE SET opened = excluded.opened`
      )
      .run(game, key, userId, next)
    return next
  }
}
