import type Database from 'better-sqlite3'
import type { IXmasDevTodayRepository } from '../interfaces'

/** The stored fake today. Read it through utils/xmasClock, which ignores it outside development. */
export class SqliteXmasDevTodayRepository implements IXmasDevTodayRepository {
  constructor(private db: Database.Database) {}

  get(): string | null {
    return (this.db.prepare('SELECT date FROM xmas_dev_today WHERE id = 1').pluck().get() as string | undefined) ?? null
  }

  save(date: string | null): void {
    if (date === null) {
      this.db.prepare('DELETE FROM xmas_dev_today').run()
      return
    }
    this.db
      .prepare('INSERT INTO xmas_dev_today (id, date) VALUES (1, ?) ON CONFLICT(id) DO UPDATE SET date = excluded.date')
      .run(date)
  }
}
