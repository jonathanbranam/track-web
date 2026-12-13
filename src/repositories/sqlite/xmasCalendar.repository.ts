import type Database from 'better-sqlite3'
import type { IXmasCalendarRepository } from '../interfaces'
import { XMAS_CALENDAR_START } from '../../utils/xmasCalendar'

export class SqliteXmasCalendarRepository implements IXmasCalendarRepository {
  constructor(private db: Database.Database) {}

  getStart(): string {
    const start = this.db.prepare('SELECT start_date FROM xmas_calendar WHERE id = 1').pluck().get()
    return (start as string | undefined) ?? XMAS_CALENDAR_START
  }

  saveStart(date: string): void {
    this.db
      .prepare('INSERT INTO xmas_calendar (id, start_date) VALUES (1, ?) ON CONFLICT(id) DO UPDATE SET start_date = excluded.start_date')
      .run(date)
  }
}
