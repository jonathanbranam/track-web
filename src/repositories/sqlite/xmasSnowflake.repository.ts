import type Database from 'better-sqlite3'
import type {
  IXmasSnowflakeRepository,
  XmasGrantKind,
  XmasSnowflake,
  XmasSnowflakeFind,
  XmasSnowflakeHint,
  XmasSnowflakePatternHint,
  XmasSnowflakeSeen,
} from '../interfaces'

const PUZZLE_SELECT = 'SELECT date, letters, centre, words, clues, goal, accepted, unlock FROM xmas_snowflakes'
const FIND_SELECT = 'SELECT date, user_id AS userId, word, created_at AS createdAt FROM xmas_snowflake_finds'

type PuzzleRow = Omit<XmasSnowflake, 'words' | 'clues' | 'accepted'> & { words: string; clues: string; accepted: string }

const toPuzzle = (row: PuzzleRow): XmasSnowflake => ({
  ...row,
  words: JSON.parse(row.words),
  clues: JSON.parse(row.clues),
  accepted: JSON.parse(row.accepted),
})

export class SqliteXmasSnowflakeRepository implements IXmasSnowflakeRepository {
  constructor(
    private db: Database.Database,
    private now: () => string
  ) {}

  listPuzzles(): XmasSnowflake[] {
    return (this.db.prepare(`${PUZZLE_SELECT} ORDER BY date DESC`).all() as PuzzleRow[]).map(toPuzzle)
  }

  getPuzzle(date: string): XmasSnowflake | null {
    const row = this.db.prepare(`${PUZZLE_SELECT} WHERE date = ?`).get(date) as PuzzleRow | undefined
    return row ? toPuzzle(row) : null
  }

  savePuzzle(p: XmasSnowflake): void {
    this.db
      .prepare(
        `INSERT INTO xmas_snowflakes (date, letters, centre, words, clues, goal, accepted, unlock) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(date) DO UPDATE SET letters = excluded.letters, centre = excluded.centre,
           words = excluded.words, clues = excluded.clues, goal = excluded.goal, accepted = excluded.accepted, unlock = excluded.unlock`
      )
      .run(p.date, p.letters, p.centre, JSON.stringify(p.words), JSON.stringify(p.clues), p.goal, JSON.stringify(p.accepted), p.unlock)
  }

  deletePuzzle(date: string): boolean {
    return this.db.prepare('DELETE FROM xmas_snowflakes WHERE date = ?').run(date).changes > 0
  }

  listFinds(date: string): XmasSnowflakeFind[] {
    return this.db.prepare(`${FIND_SELECT} WHERE date = ? ORDER BY id`).all(date) as XmasSnowflakeFind[]
  }

  addFind(date: string, userId: number, word: string): void {
    this.db
      .prepare('INSERT OR IGNORE INTO xmas_snowflake_finds (date, user_id, word, created_at) VALUES (?, ?, ?, ?)')
      .run(date, userId, word, this.now())
  }

  listHints(date: string): XmasSnowflakeHint[] {
    return this.db
      .prepare('SELECT date, user_id AS userId FROM xmas_snowflake_hints WHERE date = ?')
      .all(date) as XmasSnowflakeHint[]
  }

  addHint(date: string, userId: number): void {
    this.db.prepare('INSERT OR IGNORE INTO xmas_snowflake_hints (date, user_id) VALUES (?, ?)').run(date, userId)
  }

  listPatternHints(date: string): XmasSnowflakePatternHint[] {
    return this.db
      .prepare('SELECT date, user_id AS userId, word FROM xmas_snowflake_pattern_hints WHERE date = ? ORDER BY id')
      .all(date) as XmasSnowflakePatternHint[]
  }

  addPatternHint(date: string, userId: number, word: string): void {
    this.db
      .prepare('INSERT OR IGNORE INTO xmas_snowflake_pattern_hints (date, user_id, word) VALUES (?, ?, ?)')
      .run(date, userId, word)
  }

  listSeen(userId: number): XmasSnowflakeSeen[] {
    return this.db
      .prepare('SELECT date, kind FROM xmas_snowflake_seen WHERE user_id = ?')
      .all(userId) as XmasSnowflakeSeen[]
  }

  markSeen(date: string, userId: number, kind: XmasGrantKind): void {
    this.db
      .prepare('INSERT OR IGNORE INTO xmas_snowflake_seen (date, user_id, kind) VALUES (?, ?, ?)')
      .run(date, userId, kind)
  }
}
