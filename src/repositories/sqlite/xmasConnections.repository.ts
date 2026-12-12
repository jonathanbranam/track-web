import type Database from 'better-sqlite3'
import type {
  IXmasConnectionsRepository,
  XmasConnGuess,
  XmasConnMark,
  XmasConnPuzzle,
  XmasGrantKind,
} from '../interfaces'

const PUZZLE_SELECT = `
  SELECT id, release_date AS releaseDate, needs_start AS needsStart, unlock, retry_minutes AS retryMinutes,
         word_groups AS groups, broken_word AS brokenWord
    FROM xmas_conn_puzzles`

type PuzzleRow = Omit<XmasConnPuzzle, 'needsStart' | 'groups'> & { needsStart: number; groups: string }

const toPuzzle = (row: PuzzleRow): XmasConnPuzzle => ({
  ...row,
  needsStart: row.needsStart === 1,
  groups: JSON.parse(row.groups),
})

const MARK_SELECT = 'SELECT puzzle_id AS puzzleId, user_id AS userId, kind'

export class SqliteXmasConnectionsRepository implements IXmasConnectionsRepository {
  constructor(private db: Database.Database) {}

  listPuzzles(): XmasConnPuzzle[] {
    return (this.db.prepare(`${PUZZLE_SELECT} ORDER BY release_date, id`).all() as PuzzleRow[]).map(toPuzzle)
  }

  getPuzzle(id: number): XmasConnPuzzle | null {
    const row = this.db.prepare(`${PUZZLE_SELECT} WHERE id = ?`).get(id) as PuzzleRow | undefined
    return row ? toPuzzle(row) : null
  }

  savePuzzle(id: number | null, puzzle: Omit<XmasConnPuzzle, 'id'>): boolean {
    const groups = JSON.stringify(puzzle.groups)
    const values = [puzzle.releaseDate, puzzle.needsStart ? 1 : 0, puzzle.unlock, puzzle.retryMinutes, groups, puzzle.brokenWord]
    if (id === null) {
      this.db
        .prepare(
          'INSERT INTO xmas_conn_puzzles (release_date, needs_start, unlock, retry_minutes, word_groups, broken_word) VALUES (?, ?, ?, ?, ?, ?)'
        )
        .run(...values)
      return true
    }
    const old = this.getPuzzle(id)
    if (
      old &&
      JSON.stringify(old.groups) !== groups &&
      this.db.prepare('SELECT 1 FROM xmas_conn_guesses WHERE puzzle_id = ?').get(id)
    ) {
      return false
    }
    this.db
      .prepare(
        `UPDATE xmas_conn_puzzles SET release_date = ?, needs_start = ?, unlock = ?, retry_minutes = ?, word_groups = ?, broken_word = ?
          WHERE id = ?`
      )
      .run(...values, id)
    return true
  }

  deletePuzzle(id: number): boolean {
    return this.db.prepare('DELETE FROM xmas_conn_puzzles WHERE id = ?').run(id).changes > 0
  }

  listGuesses(): XmasConnGuess[] {
    const rows = this.db
      .prepare(
        `SELECT puzzle_id AS puzzleId, user_id AS userId, words, level, created_at AS createdAt
           FROM xmas_conn_guesses ORDER BY id`
      )
      .all() as (Omit<XmasConnGuess, 'words'> & { words: string | null })[]
    return rows.map((r) => ({ ...r, words: r.words === null ? null : (JSON.parse(r.words) as string[]) }))
  }

  addGuess(puzzleId: number, userId: number, words: string[] | null, level: number | null): void {
    this.db
      .prepare('INSERT INTO xmas_conn_guesses (puzzle_id, user_id, words, level) VALUES (?, ?, ?, ?)')
      .run(puzzleId, userId, words && JSON.stringify(words), level)
  }

  listGrants(): XmasConnMark[] {
    return this.db.prepare(`${MARK_SELECT} FROM xmas_conn_grants`).all() as XmasConnMark[]
  }

  grant(puzzleId: number, userIds: number[], kind: XmasGrantKind): void {
    const insert = this.db.prepare('INSERT OR IGNORE INTO xmas_conn_grants (puzzle_id, user_id, kind) VALUES (?, ?, ?)')
    this.db.transaction(() => {
      for (const userId of userIds) insert.run(puzzleId, userId, kind)
    })()
  }

  listSeen(userId: number): XmasConnMark[] {
    return this.db.prepare(`${MARK_SELECT} FROM xmas_conn_seen WHERE user_id = ?`).all(userId) as XmasConnMark[]
  }

  markSeen(puzzleId: number, userId: number, kind: XmasGrantKind): void {
    this.db
      .prepare('INSERT OR IGNORE INTO xmas_conn_seen (puzzle_id, user_id, kind) VALUES (?, ?, ?)')
      .run(puzzleId, userId, kind)
  }
}
