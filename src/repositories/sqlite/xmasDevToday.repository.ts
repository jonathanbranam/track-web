import type Database from 'better-sqlite3'
import type { IXmasDevTodayRepository, XmasDevToday } from '../interfaces'

/**
 * The stored fake today. Read it through utils/xmasClock, which ignores it outside development.
 * The `date` column holds 'YYYY-MM-DD', or with a time set 'YYYY-MM-DD HH:mm <offsetMs>':
 * how far the fake clock is from the real one.
 */
export class SqliteXmasDevTodayRepository implements IXmasDevTodayRepository {
  constructor(private db: Database.Database) {}

  get(): XmasDevToday | null {
    const stored = this.db.prepare('SELECT date FROM xmas_dev_today WHERE id = 1').pluck().get() as string | undefined
    if (stored === undefined) return null
    const [date, time, offset] = stored.split(' ')
    return { date, time: time ?? null, offsetMs: offset === undefined ? null : Number(offset) }
  }

  save(value: XmasDevToday | null): void {
    if (value === null) {
      this.db.prepare('DELETE FROM xmas_dev_today').run()
      return
    }
    const { date, time, offsetMs } = value
    this.db
      .prepare('INSERT INTO xmas_dev_today (id, date) VALUES (1, ?) ON CONFLICT(id) DO UPDATE SET date = excluded.date')
      .run(time === null ? date : `${date} ${time} ${offsetMs}`)
  }
}
