import type Database from 'better-sqlite3'
import type {
  IXmasRepository,
  XmasCreateGiftResult,
  XmasGift,
  XmasGiftChanges,
  XmasPlayer,
  XmasRetireResult,
  XmasScan,
  XmasScannedGift,
  XmasTag,
} from '../interfaces'
import { generateXmasId } from '../../utils/xmasIds'

interface GiftRow {
  id: number
  public_id: string
  box_id: string
  recipient: string | null
  note: string | null
  paper: string | null
  created_at: string
  retired: number
}

interface ScanRow {
  gift_id: number
  user_id: number
  user_name: string
  scanned_at: string
}

const SCANNED_SELECT = `
  SELECT g.public_id AS publicId,
         MIN(s.scanned_at) AS firstScannedAt,
         MAX(s.scanned_at) AS lastScannedAt
    FROM xmas_scans s JOIN xmas_gifts g ON g.id = s.gift_id
    JOIN xmas_tags t ON t.public_id = g.public_id`

// A gift is retired when its tag is (xmas_tags.retired_at).
const GIFT_SELECT = `
  SELECT *, EXISTS (SELECT 1 FROM xmas_tags t
                     WHERE t.public_id = xmas_gifts.public_id AND t.retired_at IS NOT NULL) AS retired
    FROM xmas_gifts`

export class SqliteXmasRepository implements IXmasRepository {
  constructor(private db: Database.Database) {}

  // Public and box IDs share one space: no ID may be close to any other.
  private allIds(): string[] {
    return this.db
      .prepare('SELECT public_id AS id FROM xmas_tags UNION ALL SELECT box_id FROM xmas_gifts')
      .pluck()
      .all() as string[]
  }

  createTags(count: number): string[] {
    return this.db.transaction(() => {
      const taken = this.allIds()
      const insert = this.db.prepare('INSERT INTO xmas_tags (public_id) VALUES (?)')
      const created: string[] = []
      for (let i = 0; i < count; i++) {
        const id = generateXmasId(taken)
        insert.run(id)
        taken.push(id)
        created.push(id)
      }
      return created
    })()
  }

  listTags(): XmasTag[] {
    return this.selectTags()
  }

  getTag(publicId: string): XmasTag | null {
    return this.selectTags(publicId.toLowerCase())[0] ?? null
  }

  private selectTags(publicId?: string): XmasTag[] {
    const rows = this.db
      .prepare(
        `SELECT t.public_id AS publicId, g.id IS NOT NULL AS assigned, t.retired_at IS NOT NULL AS retired
           FROM xmas_tags t LEFT JOIN xmas_gifts g ON g.public_id = t.public_id
          ${publicId === undefined ? '' : 'WHERE t.public_id = ?'}
          ORDER BY t.rowid`
      )
      .all(...(publicId === undefined ? [] : [publicId])) as { publicId: string; assigned: number; retired: number }[]
    return rows.map((r) => ({ publicId: r.publicId, assigned: r.assigned === 1, retired: r.retired === 1 }))
  }

  deleteTag(publicId: string): boolean {
    const tag = publicId.toLowerCase()
    return this.db.transaction(() => {
      // The gift's scans go with it (ON DELETE CASCADE).
      this.db.prepare('DELETE FROM xmas_gifts WHERE public_id = ?').run(tag)
      return this.db.prepare('DELETE FROM xmas_tags WHERE public_id = ?').run(tag).changes > 0
    })()
  }

  deleteBlankTags(): number {
    return this.db
      .prepare(
        `DELETE FROM xmas_tags
          WHERE retired_at IS NULL AND public_id NOT IN (SELECT public_id FROM xmas_gifts)`
      )
      .run().changes
  }

  setRetired(publicId: string, retired: boolean): XmasRetireResult {
    const tag = this.getTag(publicId)
    if (!tag) return { ok: false, error: 'unknown-tag' }
    if (tag.assigned) return { ok: false, error: 'tag-assigned' }
    this.markTag(tag.publicId, retired)
    return { ok: true }
  }

  setGiftRetired(id: number, retired: boolean): XmasGift | null {
    const gift = this.findGift('id = ?', id)
    if (!gift) return null
    this.markTag(gift.publicId, retired)
    return this.findGift('id = ?', id)
  }

  private markTag(publicId: string, retired: boolean): void {
    this.db
      .prepare(
        `UPDATE xmas_tags SET retired_at = ${retired ? "strftime('%Y-%m-%dT%H:%M:%fZ', 'now')" : 'NULL'}
          WHERE public_id = ?`
      )
      .run(publicId)
  }

  createGift(
    publicId: string,
    recipient: string | null,
    note: string | null,
    paper: string | null = null
  ): XmasCreateGiftResult {
    const tag = publicId.toLowerCase()
    return this.db.transaction((): XmasCreateGiftResult => {
      const found = this.getTag(tag)
      if (!found) return { ok: false, error: 'unknown-tag' }
      if (found.retired) return { ok: false, error: 'tag-retired' }
      if (this.getGiftByPublicId(tag)) return { ok: false, error: 'tag-assigned' }
      this.db
        .prepare('INSERT INTO xmas_gifts (public_id, box_id, recipient, note, paper) VALUES (?, ?, ?, ?, ?)')
        .run(tag, generateXmasId(this.allIds()), recipient, note, paper && this.knownPaper(paper))
      return { ok: true, gift: this.getGiftByPublicId(tag)! }
    })()
  }

  updateGift(id: number, changes: XmasGiftChanges): XmasGift | null {
    const row = this.db.prepare('SELECT * FROM xmas_gifts WHERE id = ?').get(id) as GiftRow | undefined
    if (!row) return null
    this.db
      .prepare(
        `UPDATE xmas_gifts SET recipient = ?, note = ?, paper = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
          WHERE id = ?`
      )
      .run(
        changes.recipient === undefined ? row.recipient : changes.recipient,
        changes.note === undefined ? row.note : changes.note,
        changes.paper === undefined ? row.paper : changes.paper && this.knownPaper(changes.paper, id),
        id
      )
    return this.findGift('id = ?', id)
  }

  listFamily(): XmasPlayer[] | null {
    // Group names are not unique: the admin's own group wins, then the oldest.
    const groupId = this.db
      .prepare(
        `SELECT id FROM groups WHERE lower(trim(name)) IN ('branams', 'branam')
          ORDER BY created_by_user_id = 1 DESC, lower(trim(name)) = 'branams' DESC, id LIMIT 1`
      )
      .pluck()
      .get() as number | undefined
    if (groupId === undefined) return null
    // A member with no display name goes by the start of their email, as elsewhere.
    const rows = this.db
      .prepare(
        `SELECT u.id, u.email, u.display_name FROM group_members gm JOIN users u ON u.id = gm.user_id
          WHERE gm.group_id = ? AND u.id != 1`
      )
      .all(groupId) as { id: number; email: string; display_name: string | null }[]
    return rows
      .map((r) => ({ name: r.display_name?.trim() || r.email.split('@')[0], userId: r.id }))
      .sort((a, b) => a.name.localeCompare(b.name))
  }

  listPapers(): string[] {
    const byKey = new Map<string, string>()
    for (const paper of this.usedPapers()) {
      const key = paper.toLowerCase()
      if (!byKey.has(key)) byKey.set(key, paper)
    }
    return [...byKey.values()].sort((a, b) => a.localeCompare(b))
  }

  // Oldest gift first, so the first spelling of a paper is the one kept.
  private usedPapers(exceptGiftId = 0): string[] {
    return this.db
      .prepare('SELECT paper FROM xmas_gifts WHERE paper IS NOT NULL AND id != ? ORDER BY id')
      .pluck()
      .all(exceptGiftId) as string[]
  }

  // A paper already on another gift keeps that spelling; one gift alone can be respelled.
  private knownPaper(paper: string, giftId?: number): string {
    const key = paper.toLowerCase()
    return this.usedPapers(giftId).find((p) => p.toLowerCase() === key) ?? paper
  }

  listGifts(): XmasGift[] {
    const rows = this.db.prepare(`${GIFT_SELECT} ORDER BY id`).all() as GiftRow[]
    return this.withScans(rows)
  }

  getGiftByPublicId(publicId: string): XmasGift | null {
    return this.findGift('public_id = ?', publicId.toLowerCase())
  }

  getGiftByBoxId(boxId: string): XmasGift | null {
    return this.findGift('box_id = ?', boxId.toLowerCase())
  }

  recordScan(publicId: string, userId: number): XmasScannedGift | null {
    const gift = this.getGiftByPublicId(publicId)
    if (!gift || gift.retired) return null
    this.db.prepare('INSERT INTO xmas_scans (gift_id, user_id) VALUES (?, ?)').run(gift.id, userId)
    return this.db
      .prepare(`${SCANNED_SELECT} WHERE s.user_id = ? AND g.id = ? GROUP BY g.id`)
      .get(userId, gift.id) as XmasScannedGift
  }

  listScanned(userId: number): XmasScannedGift[] {
    return this.db
      .prepare(
        `${SCANNED_SELECT} WHERE s.user_id = ? AND t.retired_at IS NULL GROUP BY g.id ORDER BY lastScannedAt DESC, MAX(s.id) DESC`
      )
      .all(userId) as XmasScannedGift[]
  }

  private findGift(where: 'id = ?' | 'public_id = ?' | 'box_id = ?', value: number | string): XmasGift | null {
    const row = this.db.prepare(`${GIFT_SELECT} WHERE ${where}`).get(value) as GiftRow | undefined
    return row ? this.withScans([row])[0] : null
  }

  private withScans(rows: GiftRow[]): XmasGift[] {
    const scans = this.db
      .prepare(
        `SELECT s.gift_id, s.user_id, COALESCE(u.display_name, u.email) AS user_name, s.scanned_at
           FROM xmas_scans s JOIN users u ON u.id = s.user_id
          ORDER BY s.id`
      )
      .all() as ScanRow[]
    const byGift = new Map<number, XmasScan[]>()
    for (const s of scans) {
      const list = byGift.get(s.gift_id) ?? []
      list.push({ userId: s.user_id, userName: s.user_name, scannedAt: s.scanned_at })
      byGift.set(s.gift_id, list)
    }
    return rows.map((r) => ({
      id: r.id,
      publicId: r.public_id,
      boxId: r.box_id,
      recipient: r.recipient,
      note: r.note,
      paper: r.paper,
      createdAt: r.created_at,
      retired: r.retired === 1,
      scans: byGift.get(r.id) ?? [],
    }))
  }
}
