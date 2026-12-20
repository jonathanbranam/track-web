import type Database from 'better-sqlite3'
import type {
  IXmasGameRepository,
  XmasAttempt,
  XmasClue,
  XmasClueInput,
  XmasFind,
  XmasFindSource,
  XmasGameSettings,
  XmasPresent,
  XmasSeenState,
} from '../interfaces'
import { XMAS_GAME_DEFAULTS } from '../../utils/xmasGame'

type ClueRow = Omit<XmasClue, 'needsStart' | 'texts' | 'used' | 'opensAfter' | 'opensAfterLost'> & {
  needsStart: number
  used: number
  afterType: 'mystery' | null
  afterId: number
  afterEveryone: number
  afterLost: number
}

const CLUE_SELECT = `
  SELECT id, kind, label, text, prompt, answer, release_at AS releaseAt, needs_start AS needsStart,
         requires_id AS requiresId, gift_id AS giftId, public_id AS publicId, opens_gift_id AS opensGiftId,
         used_at IS NOT NULL AS used, opens_after_type AS afterType, opens_after_id AS afterId,
         opens_after_everyone AS afterEveryone,
         opens_after_lost AS afterLost, answer_from AS answerFrom
    FROM xmas_clues`

export class SqliteXmasGameRepository implements IXmasGameRepository {
  constructor(
    private db: Database.Database,
    private now: () => string
  ) {}

  getSettings(): XmasGameSettings {
    const data = this.db.prepare('SELECT data FROM xmas_game_settings WHERE id = 1').pluck().get() as string | undefined
    return data ? (JSON.parse(data) as XmasGameSettings) : XMAS_GAME_DEFAULTS
  }

  saveSettings(settings: XmasGameSettings): void {
    this.db
      .prepare(
        `INSERT INTO xmas_game_settings (id, data) VALUES (1, ?)
         ON CONFLICT(id) DO UPDATE SET data = excluded.data, started_at = NULL`
      )
      .run(JSON.stringify(settings))
  }

  isStarted(): boolean {
    return !!this.db.prepare('SELECT 1 FROM xmas_game_settings WHERE id = 1 AND started_at IS NOT NULL').get()
  }

  markStarted(): void {
    this.db
      .prepare(
        `INSERT INTO xmas_game_settings (id, data, started_at) VALUES (1, ?, strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
         ON CONFLICT(id) DO UPDATE SET started_at = excluded.started_at`
      )
      .run(JSON.stringify(this.getSettings()))
  }

  listClues(): XmasClue[] {
    const rows = this.db.prepare(`${CLUE_SELECT} ORDER BY id`).all() as ClueRow[]
    const texts = this.db
      .prepare('SELECT clue_id AS clueId, user_id AS userId, text FROM xmas_clue_texts ORDER BY user_id')
      .all() as { clueId: number; userId: number; text: string }[]
    return rows.map(({ afterType, afterId, afterEveryone, afterLost, ...row }) => ({
      ...row,
      opensAfter: afterType && { type: afterType, id: afterId, ...(afterEveryone === 1 && { everyone: true }) },
      opensAfterLost: afterLost === 1,
      needsStart: row.needsStart === 1,
      used: row.used === 1,
      texts: texts.filter((t) => t.clueId === row.id).map(({ userId, text }) => ({ userId, text })),
    }))
  }

  getClue(id: number): XmasClue | null {
    return this.listClues().find((c) => c.id === id) ?? null
  }

  saveClue(id: number | null, clue: XmasClueInput): number | false {
    const taken = this.listClues().some(
      (c) =>
        c.id !== id &&
        ((clue.giftId !== null && c.giftId === clue.giftId) || (clue.publicId !== null && c.publicId === clue.publicId))
    )
    if (taken) return false
    const values = [
      clue.kind,
      clue.label,
      clue.text,
      clue.prompt,
      clue.answer,
      clue.releaseAt,
      clue.needsStart ? 1 : 0,
      clue.requiresId,
      clue.giftId,
      clue.publicId,
      clue.opensGiftId,
    ]
    return this.db.transaction(() => {
      let clueId = id
      if (clueId === null) {
        clueId = Number(
          this.db
            .prepare(
              `INSERT INTO xmas_clues (kind, label, text, prompt, answer, release_at, needs_start, requires_id, gift_id, public_id, opens_gift_id)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
            )
            .run(...values).lastInsertRowid
        )
      } else {
        this.db
          .prepare(
            `UPDATE xmas_clues SET kind = ?, label = ?, text = ?, prompt = ?, answer = ?, release_at = ?, needs_start = ?,
                    requires_id = ?, gift_id = ?, public_id = ?, opens_gift_id = ? WHERE id = ?`
          )
          .run(...values, clueId)
        this.db.prepare('DELETE FROM xmas_clue_texts WHERE clue_id = ?').run(clueId)
      }
      this.db
        .prepare('UPDATE xmas_clues SET opens_after_type = ?, opens_after_id = ?, opens_after_lost = ?, answer_from = ?, opens_after_everyone = ? WHERE id = ?')
        .run(clue.opensAfter?.type ?? null, clue.opensAfter?.id ?? null, clue.opensAfterLost ? 1 : 0, clue.answerFrom ?? null, clue.opensAfter?.everyone ? 1 : 0, clueId)
      const insert = this.db.prepare('INSERT INTO xmas_clue_texts (clue_id, user_id, text) VALUES (?, ?, ?)')
      for (const t of clue.texts) insert.run(clueId, t.userId, t.text)
      return clueId
    })()
  }

  setUsed(id: number, used: boolean): boolean {
    const sql = `UPDATE xmas_clues SET used_at = CASE WHEN ? THEN COALESCE(used_at, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) END WHERE id = ?`
    return this.db.prepare(sql).run(used ? 1 : 0, id).changes > 0
  }

  deleteClue(id: number): boolean {
    return this.db.prepare('DELETE FROM xmas_clues WHERE id = ?').run(id).changes > 0
  }

  listFinds(): XmasFind[] {
    return this.db
      .prepare(
        'SELECT clue_id AS clueId, user_id AS userId, source, created_at AS createdAt FROM xmas_clue_finds ORDER BY id'
      )
      .all() as XmasFind[]
  }

  addFinds(clueId: number, userIds: number[], source: XmasFindSource): void {
    const insert = this.db.prepare('INSERT OR IGNORE INTO xmas_clue_finds (clue_id, user_id, source, created_at) VALUES (?, ?, ?, ?)')
    this.db.transaction(() => {
      for (const userId of userIds) insert.run(clueId, userId, source, this.now())
    })()
  }

  listAttempts(): XmasAttempt[] {
    return this.db
      .prepare('SELECT clue_id AS clueId, user_id AS userId, answer, created_at AS createdAt FROM xmas_clue_attempts ORDER BY id')
      .all() as XmasAttempt[]
  }

  addAttempt(clueId: number, userId: number, answer: string): void {
    this.db.prepare('INSERT INTO xmas_clue_attempts (clue_id, user_id, answer, created_at) VALUES (?, ?, ?, ?)').run(clueId, userId, answer, this.now())
  }

  listSeen(userId: number): { clueId: number; state: XmasSeenState }[] {
    return this.db
      .prepare('SELECT clue_id AS clueId, state FROM xmas_clue_seen WHERE user_id = ?')
      .all(userId) as { clueId: number; state: XmasSeenState }[]
  }

  markSeen(userId: number, marks: { clueId: number; state: XmasSeenState }[]): void {
    const insert = this.db.prepare('INSERT OR IGNORE INTO xmas_clue_seen (clue_id, user_id, state) VALUES (?, ?, ?)')
    this.db.transaction(() => {
      for (const m of marks) insert.run(m.clueId, userId, m.state)
    })()
  }

  listPresents(): XmasPresent[] {
    const gifts = this.db
      .prepare(
        `SELECT g.id AS giftId, g.paper, f.gift_id IS NOT NULL AS failsafe, g.status = 'under_tree' AS underTree, g.opened_at IS NOT NULL AS opened
           FROM xmas_gifts g LEFT JOIN xmas_gift_failsafes f ON f.gift_id = g.id
          WHERE g.retired_at IS NULL ORDER BY g.id`
      )
      .all() as { giftId: number; paper: string | null; failsafe: number; underTree: number; opened: number }[]
    const scans = this.db
      .prepare('SELECT gift_id AS giftId, user_id AS userId, scanned_at AS scannedAt FROM xmas_scans ORDER BY scanned_at, id')
      .all() as { giftId: number; userId: number; scannedAt: string }[]
    return gifts.map((g) => ({
      giftId: g.giftId,
      paper: g.paper,
      failsafe: g.failsafe === 1,
      underTree: g.underTree === 1,
      opened: g.opened === 1,
      scans: scans.filter((s) => s.giftId === g.giftId).map(({ userId, scannedAt }) => ({ userId, scannedAt })),
    }))
  }

  addFailsafe(giftId: number): void {
    this.db.prepare('INSERT OR IGNORE INTO xmas_gift_failsafes (gift_id) VALUES (?)').run(giftId)
  }
}
