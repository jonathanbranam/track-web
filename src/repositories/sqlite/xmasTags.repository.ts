import type Database from 'better-sqlite3'
import type { IXmasTagRepository, XmasClueTag, XmasTagOpen, XmasTagOutcome, XmasTagPuzzle, XmasTagPuzzleInput, XmasTagRequirement } from '../interfaces'

interface TagRow {
  id: number
  puzzle_id: number
  public_id: string
  label: string
  name: string
  from_text: string
  correct: number
  message: string
  used: number
}

export class SqliteXmasTagRepository implements IXmasTagRepository {
  constructor(
    private db: Database.Database,
    private now: () => string
  ) {}

  listTags(): XmasClueTag[] {
    const rows = this.db
      .prepare('SELECT public_id AS publicId, written_at IS NOT NULL AS written FROM xmas_clue_tags ORDER BY rowid')
      .all() as { publicId: string; written: number }[]
    return rows.map((r) => ({ publicId: r.publicId, written: r.written === 1 }))
  }

  getTag(publicId: string): XmasClueTag | null {
    const id = publicId.toLowerCase()
    return this.listTags().find((t) => t.publicId === id) ?? null
  }

  markWritten(publicId: string): boolean {
    const tag = this.getTag(publicId)
    if (!tag) return false
    this.db
      .prepare(`UPDATE xmas_clue_tags SET written_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE public_id = ? AND written_at IS NULL`)
      .run(tag.publicId)
    return true
  }

  listPuzzles(): XmasTagPuzzle[] {
    const tags = this.db.prepare('SELECT * FROM xmas_puzzle_tags ORDER BY position, id').all() as TagRow[]
    const puzzles = this.db
      .prepare(
        `SELECT id, name, launch_at AS launchAt, too_early AS tooEarly, opens_after_type AS type,
                opens_after_id AS requiredId, opens_after_lost AS lost, ordered FROM xmas_tag_puzzles ORDER BY id`
      )
      .all() as (Pick<XmasTagPuzzle, 'id' | 'name' | 'launchAt' | 'tooEarly'> & {
      type: XmasTagRequirement['type'] | null
      requiredId: number
      lost: number
      ordered: number
    })[]
    return puzzles.map(({ type, requiredId, lost, ordered, ...p }) => ({
      ...p,
      ordered: ordered === 1,
      opensAfter: type && { type, id: requiredId },
      opensAfterLost: lost === 1,
      tags: tags
        .filter((t) => t.puzzle_id === p.id)
        .map((t) => ({
          id: t.id,
          publicId: t.public_id,
          label: t.label,
          name: t.name,
          from: t.from_text,
          correct: t.correct === 1,
          message: t.message,
          used: t.used === 1,
        })),
    }))
  }

  savePuzzle(id: number | null, { name, launchAt, tooEarly, opensAfter, opensAfterLost, ordered, tags }: XmasTagPuzzleInput): number {
    return this.db.transaction(() => {
      let puzzleId = id
      if (puzzleId === null) {
        puzzleId = Number(
          this.db.prepare('INSERT INTO xmas_tag_puzzles (name, launch_at, too_early) VALUES (?, ?, ?)').run(name, launchAt, tooEarly)
            .lastInsertRowid
        )
      } else {
        this.db.prepare('UPDATE xmas_tag_puzzles SET name = ?, launch_at = ?, too_early = ? WHERE id = ?').run(name, launchAt, tooEarly, puzzleId)
      }
      this.db
        .prepare('UPDATE xmas_tag_puzzles SET opens_after_type = ?, opens_after_id = ?, opens_after_lost = ? WHERE id = ?')
        .run(opensAfter?.type ?? null, opensAfter?.id ?? null, opensAfterLost ? 1 : 0, puzzleId)
      this.db.prepare('UPDATE xmas_tag_puzzles SET ordered = ? WHERE id = ?').run(ordered ? 1 : 0, puzzleId)
      const before = this.db.prepare('SELECT public_id FROM xmas_puzzle_tags WHERE puzzle_id = ?').pluck().all(puzzleId) as string[]
      for (const gone of before.filter((b) => !tags.some((t) => t.publicId === b))) this.dropTag(gone)
      // An upsert keeps a tag's row, and with it what each player has read.
      const put = this.db.prepare(
        `INSERT INTO xmas_puzzle_tags (puzzle_id, public_id, label, from_text, correct, message, used, name, position) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(public_id) DO UPDATE SET label = excluded.label, from_text = excluded.from_text, correct = excluded.correct,
           message = excluded.message, used = excluded.used, name = excluded.name, position = excluded.position`
      )
      tags.forEach((t, position) =>
        put.run(puzzleId, t.publicId, t.label, t.from, t.correct ? 1 : 0, t.message, t.used ? 1 : 0, t.name, position)
      )
      return puzzleId
    })()
  }

  deletePuzzle(id: number): boolean {
    return this.db.transaction(() => {
      const ids = this.db.prepare('SELECT public_id FROM xmas_puzzle_tags WHERE puzzle_id = ?').pluck().all(id) as string[]
      for (const publicId of ids) this.dropTag(publicId)
      return this.db.prepare('DELETE FROM xmas_tag_puzzles WHERE id = ?').run(id).changes > 0
    })()
  }

  // Takes a tag off its puzzle. The ID stays a clue tag: it is on a physical thing.
  private dropTag(publicId: string): void {
    this.db.prepare('DELETE FROM xmas_tag_opens WHERE public_id = ?').run(publicId)
    this.db.prepare('DELETE FROM xmas_puzzle_tags WHERE public_id = ?').run(publicId)
  }

  listOpens(): XmasTagOpen[] {
    return this.db
      .prepare(
        `SELECT o.public_id AS publicId, o.user_id AS userId, COALESCE(u.display_name, u.email) AS userName,
                o.outcome, o.opened_at AS openedAt
           FROM xmas_tag_opens o JOIN users u ON u.id = o.user_id ORDER BY o.id`
      )
      .all() as XmasTagOpen[]
  }

  recordOpen(publicId: string, userId: number, outcome: XmasTagOutcome): void {
    this.db
      .prepare('INSERT INTO xmas_tag_opens (public_id, user_id, outcome, opened_at) VALUES (?, ?, ?, ?)')
      .run(publicId.toLowerCase(), userId, outcome, this.now())
  }

  listOrderTries(puzzleId: number, userId: number): { tried: string; triedAt: string }[] {
    return this.db
      .prepare('SELECT tried, tried_at AS triedAt FROM xmas_tag_order_tries WHERE puzzle_id = ? AND user_id = ? ORDER BY id')
      .all(puzzleId, userId) as { tried: string; triedAt: string }[]
  }

  addOrderTry(puzzleId: number, userId: number, tried: string): void {
    this.db
      .prepare('INSERT INTO xmas_tag_order_tries (puzzle_id, user_id, tried, tried_at) VALUES (?, ?, ?, ?)')
      .run(puzzleId, userId, tried, this.now())
  }

  listSeen(userId: number): number[] {
    return this.db.prepare('SELECT tag_id FROM xmas_tag_seen WHERE user_id = ?').pluck().all(userId) as number[]
  }

  markSeen(tagId: number, userId: number): void {
    this.db.prepare('INSERT OR IGNORE INTO xmas_tag_seen (tag_id, user_id) VALUES (?, ?)').run(tagId, userId)
  }
}
