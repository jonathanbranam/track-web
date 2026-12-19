import type Database from 'better-sqlite3'
import type {
  IXmasWordRepository,
  XmasGrantKind,
  XmasGuess,
  XmasVisit,
  XmasWord,
  XmasWordGrant,
  XmasWordMark,
} from '../interfaces'

type WordRow = Omit<XmasWord, 'rudyLies' | 'used'> & { rudyLies: number; used: number }

const WORD_SELECT = 'SELECT id, date, word, unlock, rudy_lies AS rudyLies, used_at IS NOT NULL AS used FROM xmas_words'
const MARK_SELECT = 'SELECT word_id AS wordId, user_id AS userId, kind'

const toWord = (row: WordRow): XmasWord => ({ ...row, rudyLies: row.rudyLies === 1, used: row.used === 1 })

export class SqliteXmasWordRepository implements IXmasWordRepository {
  constructor(
    private db: Database.Database,
    private now: () => string
  ) {}

  listWords(): XmasWord[] {
    return (this.db.prepare(`${WORD_SELECT} ORDER BY date`).all() as WordRow[]).map(toWord)
  }

  getWord(date: string): XmasWord | null {
    const row = this.db.prepare(`${WORD_SELECT} WHERE date = ?`).get(date) as WordRow | undefined
    return row ? toWord(row) : null
  }

  saveWord({ date, word, unlock, rudyLies }: Omit<XmasWord, 'id' | 'used'>): boolean {
    const old = this.getWord(date)
    if (
      old &&
      old.word !== word &&
      this.db.prepare('SELECT 1 FROM xmas_word_guesses WHERE word_id = ?').get(old.id)
    ) {
      return false
    }
    this.db
      .prepare(
        `INSERT INTO xmas_words (date, word, unlock, rudy_lies) VALUES (?, ?, ?, ?)
         ON CONFLICT(date) DO UPDATE SET word = excluded.word, unlock = excluded.unlock, rudy_lies = excluded.rudy_lies`
      )
      .run(date, word, unlock, rudyLies ? 1 : 0)
    return true
  }

  setUsed(id: number, used: boolean): boolean {
    const sql = `UPDATE xmas_words SET used_at = CASE WHEN ? THEN COALESCE(used_at, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) END WHERE id = ?`
    return this.db.prepare(sql).run(used ? 1 : 0, id).changes > 0
  }

  deleteWord(date: string): boolean {
    return this.db.prepare('DELETE FROM xmas_words WHERE date = ?').run(date).changes > 0
  }

  listCustomWords(): string[] {
    return this.db.prepare('SELECT word FROM xmas_custom_words ORDER BY word').pluck().all() as string[]
  }

  setCustomWords(words: string[]): void {
    this.db.transaction(() => {
      this.db.prepare('DELETE FROM xmas_custom_words').run()
      const insert = this.db.prepare('INSERT OR IGNORE INTO xmas_custom_words (word) VALUES (?)')
      for (const word of words) insert.run(word)
    })()
  }

  listGuesses(): XmasGuess[] {
    return this.db
      .prepare(
        'SELECT word_id AS wordId, user_id AS userId, guess, created_at AS createdAt FROM xmas_word_guesses WHERE guess <> \'\' ORDER BY id'
      )
      .all() as XmasGuess[]
  }

  addGuess(wordId: number, userId: number, guess: string): void {
    this.db.prepare('INSERT INTO xmas_word_guesses (word_id, user_id, guess, created_at) VALUES (?, ?, ?, ?)').run(wordId, userId, guess, this.now())
  }

  countRetries(wordId: number, userId: number): number {
    return this.db
      .prepare("SELECT count(*) FROM xmas_word_guesses WHERE word_id = ? AND user_id = ? AND guess = ''")
      .pluck()
      .get(wordId, userId) as number
  }

  addRetry(wordId: number, userId: number): void {
    this.addGuess(wordId, userId, '')
  }

  listGrants(): XmasWordGrant[] {
    return this.db.prepare(`${MARK_SELECT}, granted_at AS grantedAt FROM xmas_word_grants`).all() as XmasWordGrant[]
  }

  grant(wordId: number, userIds: number[], kind: XmasGrantKind): void {
    const insert = this.db.prepare(`INSERT OR IGNORE INTO xmas_word_grants (word_id, user_id, kind, granted_at)
      VALUES (?, ?, ?, ?)`)
    this.db.transaction(() => {
      for (const userId of userIds) insert.run(wordId, userId, kind, this.now())
    })()
  }

  listSeen(userId: number): XmasWordMark[] {
    return this.db.prepare(`${MARK_SELECT} FROM xmas_word_seen WHERE user_id = ?`).all(userId) as XmasWordMark[]
  }

  markSeen(wordId: number, userId: number, kind: XmasGrantKind): void {
    this.db
      .prepare('INSERT OR IGNORE INTO xmas_word_seen (word_id, user_id, kind) VALUES (?, ?, ?)')
      .run(wordId, userId, kind)
  }

  addVisit(userId: number, opened: boolean): void {
    this.db.prepare('INSERT INTO xmas_visits (user_id, opened, created_at) VALUES (?, ?, ?)').run(userId, opened ? 1 : 0, this.now())
  }

  listVisits(): XmasVisit[] {
    const rows = this.db
      .prepare('SELECT user_id AS userId, opened, created_at AS createdAt FROM xmas_visits ORDER BY id')
      .all() as { userId: number; opened: number; createdAt: string }[]
    return rows.map((r) => ({ ...r, opened: r.opened === 1 }))
  }
}
