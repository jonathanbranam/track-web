import type Database from 'better-sqlite3'
import { XMAS_PAPERS, normalizeXmasPaper } from '../../utils/xmasPapers.js'
import { addDays, xmasDate, xmasDayStart } from '../../utils/xmasDay.js'
import { xmasNow } from '../../utils/xmasClock'
import type {
  IXmasRepository,
  XmasArmed,
  XmasCreateGiftResult,
  XmasIdHolder,
  XmasLinkResult,
  XmasOldTag,
  XmasGift,
  XmasGiftChanges,
  XmasGiftImport,
  XmasImportSplit,
  XmasPlayer,
  XmasRetireResult,
  XmasSize,
  XmasReset,
  XmasScan,
  XmasMyGift,
  XmasScannedGift,
  XmasTag,
} from '../interfaces'
import { SqliteXmasWordRepository } from './xmasWords.repository'
import { SqliteXmasGameRepository } from './xmasGame.repository'
import { SqliteXmasConnectionsRepository } from './xmasConnections.repository'
import { resetXmasHistory } from './xmasReset'
import { SqliteXmasMysteryRepository } from './xmasMysteries.repository'
import { SqliteXmasCalendarRepository } from './xmasCalendar.repository'
import { SqliteXmasTerminalRepository } from './xmasTerminal.repository'
import { SqliteXmasTagRepository } from './xmasTags.repository'
import { FINALE_TAGS, SqliteXmasFinaleRepository } from './xmasFinale.repository'
import { SqliteXmasDevTodayRepository } from './xmasDevToday.repository'
import { SqliteXmasHintRepository } from './xmasHints.repository'
import { SqliteXmasSnowflakeRepository } from './xmasSnowflake.repository'
import { XMAS_DEFAULT_TAUNTS, type XmasTaunts } from '../../utils/xmasTaunts'
import { generateXmasId, tooSimilar } from '../../utils/xmasIds'
import { XMAS_DOGS, XMAS_EVERYONE, xmasRecipientLabel, type XmasStatus } from '../../utils/xmasStatus'
import { splitDuplicateGifts } from '../../utils/xmasImport'
import { XMAS_SYSTEM_DEFAULTS, type XmasSystemSettings } from '../../utils/xmasSystem'
import type { TurnRound } from '../../utils/xmasTurns'

interface GiftRow {
  id: number
  public_id: string | null
  box_id: string
  recipient: string | null
  note: string | null
  paper: string | null
  status: XmasStatus
  notes: string | null
  created_at: string
  retired_at: string | null
  open_set: number | null
  size: XmasSize | null
  open_after: number | null
  opened_at: string | null
  opened_by: number | null
  unlocked_at: string | null
}

interface ScanRow {
  gift_id: number
  user_id: number
  user_name: string
  scanned_at: string
}

const SCANNED_SELECT = `
  SELECT MIN(s.scanned_at) AS firstScannedAt,
         MAX(s.scanned_at) AS lastScannedAt
    FROM xmas_scans s JOIN xmas_gifts g ON g.id = s.gift_id`

// My gifts: `ref` is the player's own first scan of the gift, so it says nothing about the gift.
const MINE_SELECT = `
  SELECT MIN(s.id) AS ref,
         g.paper AS paper,
         g.opened_at IS NOT NULL AS opened,
         MIN(s.scanned_at) AS firstScannedAt,
         MAX(s.scanned_at) AS lastScannedAt
    FROM xmas_scans s JOIN xmas_gifts g ON g.id = s.gift_id`

const ARMED_MS = 30_000

const retiredValue = (retired: boolean) => (retired ? "strftime('%Y-%m-%dT%H:%M:%fZ', 'now')" : 'NULL')

export class SqliteXmasRepository implements IXmasRepository {
  readonly words: SqliteXmasWordRepository
  readonly game: SqliteXmasGameRepository
  readonly connections: SqliteXmasConnectionsRepository
  readonly snowflakes: SqliteXmasSnowflakeRepository
  readonly hints: SqliteXmasHintRepository
  readonly calendar: SqliteXmasCalendarRepository
  readonly terminal: SqliteXmasTerminalRepository
  readonly tags: SqliteXmasTagRepository
  readonly finale: SqliteXmasFinaleRepository
  readonly devToday: SqliteXmasDevTodayRepository
  readonly mysteries: SqliteXmasMysteryRepository

  constructor(private db: Database.Database) {
    // What players do is stamped by the site's clock, which development can fake.
    const now = () => xmasNow(this).toISOString()
    this.words = new SqliteXmasWordRepository(db, now)
    this.game = new SqliteXmasGameRepository(db, now)
    this.connections = new SqliteXmasConnectionsRepository(db, now)
    this.snowflakes = new SqliteXmasSnowflakeRepository(db, now)
    this.hints = new SqliteXmasHintRepository(db)
    this.calendar = new SqliteXmasCalendarRepository(db)
    this.terminal = new SqliteXmasTerminalRepository(db)
    this.tags = new SqliteXmasTagRepository(db, now)
    this.finale = new SqliteXmasFinaleRepository(db)
    this.devToday = new SqliteXmasDevTodayRepository(db)
    this.mysteries = new SqliteXmasMysteryRepository(db, () => (this.listFamily() ?? []).map((p) => p.userId))
  }

  resetHistory(reset: XmasReset) {
    const removed = resetXmasHistory(this.db, reset)
    // A solve whose history is still there is found again.
    this.mysteries.sync()
    return removed
  }

  getTaunts(): XmasTaunts {
    const doc = this.db.prepare('SELECT doc FROM xmas_taunts WHERE id = 1').pluck().get() as string | undefined
    // A document saved before a game existed takes that game's default lines.
    return doc ? { ...XMAS_DEFAULT_TAUNTS, ...(JSON.parse(doc) as Partial<XmasTaunts>) } : XMAS_DEFAULT_TAUNTS
  }

  saveTaunts(taunts: XmasTaunts): void {
    this.db
      .prepare('INSERT INTO xmas_taunts (id, doc) VALUES (1, ?) ON CONFLICT(id) DO UPDATE SET doc = excluded.doc')
      .run(JSON.stringify(taunts))
  }

  getSystemSettings(): XmasSystemSettings {
    const data = this.db.prepare('SELECT data FROM xmas_settings WHERE id = 1').pluck().get() as string | undefined
    // Settings saved before a field existed take its default.
    if (!data) return XMAS_SYSTEM_DEFAULTS
    // `finaleHigh`, `finaleShown`, `finaleTest`, `finaleCut`, `finaleMarked`, `finaleRestored` and `finaleHold` are the finale's own (xmasFinale.repository), not settings.
    // `turnOrder` and `turnRound` have their own methods below.
    const { turnOrder: _t, turnRound: _r, finaleHigh: _, finaleShown: __, finaleTest: ___, finaleCut: ____, finaleMarked: _____, finaleHold: ______, finaleRestored: _______, ...saved } = JSON.parse(data) as Partial<XmasSystemSettings> & { turnOrder?: unknown; turnRound?: unknown; finaleHigh?: number; finaleShown?: unknown; finaleTest?: unknown; finaleCut?: unknown; finaleMarked?: unknown; finaleHold?: unknown; finaleRestored?: unknown }
    return { ...XMAS_SYSTEM_DEFAULTS, ...saved }
  }

  saveSystemSettings(settings: XmasSystemSettings): void {
    this.db
      .prepare(
        // The finale's and the turns' keys are carried over; json_patch drops those that are null.
        `INSERT INTO xmas_settings (id, data) VALUES (1, ?) ON CONFLICT(id) DO UPDATE SET data = json_patch(excluded.data,
           json_object('finaleHigh', json_extract(data, '$.finaleHigh'), 'finaleShown', json(json_extract(data, '$.finaleShown')),
             'finaleTest', json(json_extract(data, '$.finaleTest')), 'finaleCut', json(json_extract(data, '$.finaleCut')),
             'finaleMarked', json(json_extract(data, '$.finaleMarked')),
             'turnOrder', json(json_extract(data, '$.turnOrder')), 'turnRound', json(json_extract(data, '$.turnRound')),
             'finaleRestored', json_extract(data, '$.finaleRestored'), 'finaleHold', json(json_extract(data, '$.finaleHold'))))`
      )
      .run(JSON.stringify(settings))
  }

  private getTurns<T>(key: 'turnOrder' | 'turnRound'): T | null {
    const json = this.db.prepare('SELECT json_extract(data, ?) FROM xmas_settings WHERE id = 1').pluck().get(`$.${key}`) as string | null | undefined
    return json ? (JSON.parse(json) as T) : null
  }

  private saveTurns(key: 'turnOrder' | 'turnRound', value: unknown): void {
    this.db
      .prepare(
        `INSERT INTO xmas_settings (id, data) VALUES (1, json_object(@key, json(@value)))
         ON CONFLICT(id) DO UPDATE SET data = json_set(data, '$.' || @key, json(@value))`
      )
      .run({ key, value: JSON.stringify(value) })
  }

  getTurnOrder(): string[] {
    return this.getTurns<string[]>('turnOrder') ?? []
  }

  saveTurnOrder(names: string[]): void {
    this.saveTurns('turnOrder', names)
  }

  getTurnRound(): TurnRound | null {
    return this.getTurns<TurnRound>('turnRound')
  }

  saveTurnRound(round: TurnRound | null): void {
    this.saveTurns('turnRound', round)
  }

  // Public, box and clue tag IDs share one space: no ID may be close to any other.
  private allIds(): string[] {
    return this.db
      .prepare('SELECT public_id AS id FROM xmas_tags UNION ALL SELECT box_id FROM xmas_gifts UNION ALL SELECT public_id FROM xmas_clue_tags')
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

  createClueTag(): string {
    return this.db.transaction(() => {
      const id = generateXmasId(this.allIds())
      this.db.prepare('INSERT INTO xmas_clue_tags (public_id) VALUES (?)').run(id)
      return id
    })()
  }

  // Every ID there is, retired ones too, with what has it.
  private heldIds(exceptGiftId?: number): { id: string; what: XmasIdHolder }[] {
    return this.db
      .prepare(
        `SELECT public_id AS id, 'a gift tag' AS what FROM xmas_tags
          UNION ALL SELECT public_id, 'a clue tag' FROM xmas_clue_tags
          UNION ALL SELECT box_id, 'a box ID' FROM xmas_gifts WHERE id IS NOT ?`
      )
      .all(exceptGiftId ?? null) as { id: string; what: XmasIdHolder }[]
  }

  idHolder(id: string, exceptGiftId?: number): XmasIdHolder | null {
    const wanted = id.toLowerCase()
    return this.heldIds(exceptGiftId).find((held) => held.id.toLowerCase() === wanted)?.what ?? null
  }

  similarIds(id: string, exceptGiftId?: number): { id: string; what: XmasIdHolder }[] {
    return this.heldIds(exceptGiftId).filter((held) => tooSimilar(id, held.id))
  }

  createChosenTags(kind: 'gift' | 'clue', ids: string[]): { id: string; heldBy: string }[] {
    return this.db.transaction(() => {
      const taken = [...new Set(ids)].flatMap((id) => {
        const heldBy = this.idHolder(id) ?? (ids.indexOf(id) !== ids.lastIndexOf(id) ? 'listed twice' : null)
        return heldBy ? [{ id, heldBy }] : []
      })
      if (taken.length) return taken
      const insert = this.db.prepare(`INSERT INTO ${kind === 'gift' ? 'xmas_tags' : 'xmas_clue_tags'} (public_id) VALUES (?)`)
      for (const id of ids) insert.run(id)
      return []
    })()
  }

  nextUnwrittenClueTag(): string {
    return this.db.transaction(() => this.tags.listTags().find((t) => !t.written && !this.finale.usesTag(t.publicId))?.publicId ?? this.createClueTag())()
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
        `SELECT t.public_id AS publicId, g.id IS NOT NULL OR q.id IS NOT NULL AS assigned, q.id IS NOT NULL AS place,
                t.written_at IS NOT NULL AS written, t.retired_at IS NOT NULL AS retired,
                t.public_id IN (${FINALE_TAGS}) AS game
           FROM xmas_tags t LEFT JOIN xmas_gifts g ON g.public_id = t.public_id
           LEFT JOIN xmas_clues q ON q.public_id = t.public_id
          ${publicId === undefined ? '' : 'WHERE t.public_id = ?'}
          ORDER BY t.rowid`
      )
      .all(...(publicId === undefined ? [] : [publicId])) as { publicId: string; assigned: number; place: number; written: number; retired: number; game: number }[]
    return rows.map((r) => ({ publicId: r.publicId, assigned: r.assigned === 1, place: r.place === 1, written: r.written === 1, retired: r.retired === 1, game: r.game === 1 }))
  }

  deleteTag(publicId: string): boolean {
    const tag = publicId.toLowerCase()
    return this.db.transaction(() => {
      // The gift's scans go with it (ON DELETE CASCADE).
      const gift = this.getGiftByPublicId(tag)
      if (gift) this.removeGift(gift.id)
      return this.db.prepare('DELETE FROM xmas_tags WHERE public_id = ?').run(tag).changes > 0
    })()
  }

  deleteBlankTags(): number {
    return this.db
      .prepare(
        `DELETE FROM xmas_tags
          WHERE retired_at IS NULL AND written_at IS NULL AND public_id NOT IN (SELECT public_id FROM xmas_gifts WHERE public_id IS NOT NULL)
            AND public_id NOT IN (SELECT public_id FROM xmas_clues WHERE public_id IS NOT NULL)
            AND public_id NOT IN (${FINALE_TAGS})`
      )
      .run().changes
  }

  nextUnwrittenTag(): string {
    return this.db.transaction(() => {
      const next = this.listTags().find((t) => !t.written && !t.assigned && !t.retired && !t.game)
      return next?.publicId ?? this.createTags(1)[0]
    })()
  }

  markWritten(publicId: string): boolean {
    const tag = this.getTag(publicId)
    if (!tag) return false
    if (!tag.retired) {
      this.db
        .prepare(
          `UPDATE xmas_tags SET written_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
            WHERE public_id = ? AND written_at IS NULL`
        )
        .run(tag.publicId)
    }
    return true
  }

  setRetired(publicId: string, retired: boolean): XmasRetireResult {
    const tag = this.getTag(publicId)
    if (!tag) return { ok: false, error: 'unknown-tag' }
    // A retired present's tag comes back with the present, not on its own.
    if (tag.assigned && !tag.place && !retired) return { ok: false, error: 'tag-assigned' }
    this.db.transaction(() => {
      this.db.prepare('UPDATE xmas_gifts SET public_id = NULL WHERE public_id = ?').run(tag.publicId)
      this.db.prepare('UPDATE xmas_clues SET public_id = NULL WHERE public_id = ?').run(tag.publicId)
      this.markTag(tag.publicId, retired)
    })()
    return { ok: true }
  }

  linkTag(giftId: number, publicId: string, oldTag: XmasOldTag): XmasLinkResult {
    return this.db.transaction((): XmasLinkResult => {
      const gift = this.getGift(giftId)
      if (!gift) return { ok: false, error: 'unknown-gift' }
      if (gift.retired) return { ok: false, error: 'gift-retired' }
      const tag = this.getTag(publicId)
      if (!tag) return { ok: false, error: 'unknown-tag' }
      if (tag.retired) return { ok: false, error: 'tag-retired' }
      if (gift.publicId !== tag.publicId) {
        if (tag.assigned || tag.game) return { ok: false, error: 'tag-assigned' }
        this.db
          .prepare(
            `UPDATE xmas_gifts SET public_id = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE id = ?`
          )
          .run(tag.publicId, giftId)
        if (gift.publicId && oldTag === 'retire') this.markTag(gift.publicId, true)
        this.markWritten(tag.publicId)
      }
      this.disarm()
      return { ok: true, gift: this.getGift(giftId)! }
    })()
  }

  arm(giftId: number, oldTag: XmasOldTag): XmasArmed {
    this.db
      .prepare('INSERT OR REPLACE INTO xmas_armed (id, gift_id, old_tag, armed_at) VALUES (1, ?, ?, ?)')
      .run(giftId, oldTag, new Date().toISOString())
    return this.getArmed()!
  }

  getArmed(): XmasArmed | null {
    const row = this.db.prepare('SELECT gift_id, old_tag, armed_at FROM xmas_armed').get() as
      | { gift_id: number; old_tag: XmasOldTag; armed_at: string }
      | undefined
    if (!row) return null
    const expires = Date.parse(row.armed_at) + ARMED_MS
    if (expires <= Date.now()) return null
    return { giftId: row.gift_id, oldTag: row.old_tag, expiresAt: new Date(expires).toISOString() }
  }

  disarm(): void {
    this.db.prepare('DELETE FROM xmas_armed').run()
  }

  setGiftRetired(id: number, retired: boolean): XmasGift | null {
    const gift = this.getGift(id)
    if (!gift) return null
    this.db.transaction(() => {
      this.db.prepare(`UPDATE xmas_gifts SET retired_at = ${retiredValue(retired)} WHERE id = ?`).run(id)
      if (gift.publicId) this.markTag(gift.publicId, retired)
    })()
    return this.getGift(id)
  }

  private markTag(publicId: string, retired: boolean): void {
    this.db
      .prepare(`UPDATE xmas_tags SET retired_at = ${retiredValue(retired)} WHERE public_id = ?`)
      .run(publicId)
  }

  createGift(
    publicId: string | null,
    recipient: string | null,
    note: string | null,
    paper: string | null = null,
    extra: {
      status?: XmasStatus
      notes?: string | null
      size?: XmasSize | null
      openAfter?: number | null
      boxId?: string
    } = {}
  ): XmasCreateGiftResult {
    const tag = publicId?.toLowerCase() ?? null
    return this.db.transaction((): XmasCreateGiftResult => {
      if (tag !== null) {
        const found = this.getTag(tag)
        if (!found) return { ok: false, error: 'unknown-tag' }
        if (found.retired) return { ok: false, error: 'tag-retired' }
        if (found.assigned || found.game) return { ok: false, error: 'tag-assigned' }
      }
      const id = this.insertGift(
        tag,
        recipient,
        note,
        paper && normalizeXmasPaper(paper),
        // A gift made on a tag is being wrapped.
        extra.status ?? (tag === null ? 'not_purchased' : 'wrapped'),
        extra.notes ?? null,
        extra.boxId
      )
      // A new gift has nothing after it, so no loop is possible here.
      this.db
        .prepare('UPDATE xmas_gifts SET size = ?, open_after = ? WHERE id = ?')
        .run(extra.size ?? null, extra.openAfter ?? null, id)
      // A tag on a gift has been written.
      if (tag !== null) this.markWritten(tag)
      return { ok: true, gift: this.getGift(id)! }
    })()
  }

  private insertGift(
    publicId: string | null,
    recipient: string | null,
    note: string | null,
    paper: string | null,
    status: XmasStatus,
    notes: string | null,
    boxId?: string
  ): number {
    return Number(
      this.db
        .prepare(
          'INSERT INTO xmas_gifts (public_id, box_id, recipient, note, paper, status, notes) VALUES (?, ?, ?, ?, ?, ?, ?)'
        )
        .run(publicId, boxId ?? generateXmasId(this.allIds()), recipient, note, paper, status, notes).lastInsertRowid
    )
  }

  splitImport(gifts: XmasGiftImport[]): XmasImportSplit {
    const admin = this.adminName()
    const { added, skipped } = splitDuplicateGifts(gifts, this.listGifts(), admin)
    return { added, skipped: skipped.map((g) => ({ ...g, recipient: g.recipient && xmasRecipientLabel(g.recipient, admin) })) }
  }

  importGifts(gifts: XmasGiftImport[]): XmasGift[] {
    return this.db.transaction(() =>
      gifts
        .map((g) => this.insertGift(null, g.recipient, g.note, null, g.status, g.notes))
        .map((id) => this.getGift(id)!)
    )()
  }

  getGift(id: number): XmasGift | null {
    return this.findGift('id = ?', id)
  }

  deleteGift(id: number): boolean {
    const gift = this.getGift(id)
    if (!gift) return false
    // The scans go with it (ON DELETE CASCADE).
    if (gift.publicId) return this.deleteTag(gift.publicId)
    return this.db.transaction(() => this.removeGift(id))()
  }

  // Gifts that came after a deleted one come after the one before it, so the order holds.
  private removeGift(id: number): boolean {
    this.db
      .prepare('UPDATE xmas_gifts SET open_after = (SELECT open_after FROM xmas_gifts WHERE id = ?) WHERE open_after = ?')
      .run(id, id)
    return this.db.prepare('DELETE FROM xmas_gifts WHERE id = ?').run(id).changes > 0
  }

  openAfterLoops(id: number, openAfter: number): boolean {
    const before = this.db.prepare('SELECT open_after FROM xmas_gifts WHERE id = ?').pluck()
    const seen = new Set<number>()
    for (let at: number | null | undefined = openAfter; at != null && !seen.has(at); at = before.get(at) as number | null | undefined) {
      if (at === id) return true
      seen.add(at)
    }
    return false
  }

  markOpened(ids: number[], userId: number, at: string = xmasNow(this).toISOString()): void {
    const open = this.db.prepare(
      `UPDATE xmas_gifts SET opened_at = ?, opened_by = ?,
              updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
        WHERE id = ? AND opened_at IS NULL`
    )
    this.db.transaction(() => ids.forEach((id) => open.run(at, userId, id)))()
  }

  clearOpened(id: number): XmasGift | null {
    this.db
      .prepare(
        `UPDATE xmas_gifts SET opened_at = NULL, opened_by = NULL, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
          WHERE id = ?`
      )
      .run(id)
    return this.getGift(id)
  }

  setUnlocked(id: number, unlocked: boolean): XmasGift | null {
    const value = unlocked ? "COALESCE(unlocked_at, strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))" : 'NULL'
    this.db
      .prepare(`UPDATE xmas_gifts SET unlocked_at = ${value}, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE id = ?`)
      .run(id)
    return this.getGift(id)
  }

  updateGift(id: number, changes: XmasGiftChanges): XmasGift | null {
    const row = this.db.prepare('SELECT * FROM xmas_gifts WHERE id = ?').get(id) as GiftRow | undefined
    if (!row) return null
    this.db
      .prepare(
        `UPDATE xmas_gifts SET recipient = ?, note = ?, paper = ?, status = ?, notes = ?, size = ?, open_after = ?, box_id = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
          WHERE id = ?`
      )
      .run(
        changes.recipient === undefined ? row.recipient : changes.recipient,
        changes.note === undefined ? row.note : changes.note,
        changes.paper === undefined ? row.paper : changes.paper && normalizeXmasPaper(changes.paper),
        changes.status ?? row.status,
        changes.notes === undefined ? row.notes : changes.notes,
        changes.size === undefined ? row.size : changes.size,
        changes.openAfter === undefined ? row.open_after : changes.openAfter,
        changes.boxId ?? row.box_id,
        id
      )
    if (changes.openWith !== undefined) this.setOpenWith(id, changes.openWith)
    return this.findGift('id = ?', id)
  }

  /**
   * Linked gifts are one set. The new list replaces the others in this gift's set; a gift
   * from another set brings that whole set with it, and a gift left out is linked to none.
   * An empty list takes only this gift out, so the others stay together.
   * The IDs must be of other, existing gifts.
   */
  private setOpenWith(id: number, others: number[]): void {
    const setOf = this.db.prepare('SELECT open_set FROM xmas_gifts WHERE id = ?').pluck()
    const members = this.db.prepare('SELECT id FROM xmas_gifts WHERE open_set = ?').pluck()
    const put = this.db.prepare('UPDATE xmas_gifts SET open_set = ? WHERE id = ?')
    const own = setOf.get(id) as number | null
    const mates = new Set(own === null ? [] : (members.all(own) as number[]).filter((m) => m !== id))
    this.db.transaction(() => {
      if (others.length === 0) {
        put.run(null, id)
        return
      }
      const next = new Set([id, ...others])
      for (const other of others) {
        const theirs = setOf.get(other) as number | null
        // A current mate's set is this one: it must not pull back the gifts left out.
        if (!mates.has(other) && theirs !== null) for (const m of members.all(theirs) as number[]) next.add(m)
      }
      for (const mate of mates) if (!next.has(mate)) put.run(null, mate)
      const number = own ?? (this.db.prepare('SELECT COALESCE(MAX(open_set), 0) + 1 FROM xmas_gifts').pluck().get() as number)
      for (const member of next) put.run(number, member)
    })()
  }

  canTypeCode(userId: number): boolean {
    return this.db.prepare('SELECT 1 FROM xmas_type_code WHERE user_id = ?').get(userId) !== undefined
  }

  setTypeCode(userId: number, typeCode: boolean): void {
    const sql = typeCode
      ? 'INSERT OR IGNORE INTO xmas_type_code (user_id) VALUES (?)'
      : 'DELETE FROM xmas_type_code WHERE user_id = ?'
    this.db.prepare(sql).run(userId)
  }

  isEasier(userId: number): boolean {
    return this.db.prepare('SELECT 1 FROM xmas_easier_mode WHERE user_id = ?').get(userId) !== undefined
  }

  setEasier(userId: number, easier: boolean): void {
    const sql = easier
      ? 'INSERT OR IGNORE INTO xmas_easier_mode (user_id) VALUES (?)'
      : 'DELETE FROM xmas_easier_mode WHERE user_id = ?'
    this.db.prepare(sql).run(userId)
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

  private adminName(): string | null {
    const admin = this.db.prepare('SELECT email, display_name FROM users WHERE id = 1').get() as
      | { email: string; display_name: string | null }
      | undefined
    return admin ? admin.display_name?.trim() || admin.email.split('@')[0] : null
  }

  listRecipients(): string[] {
    const admin = this.adminName()
    const names = (this.listFamily() ?? []).map((p) => p.name)
    if (admin) names.push(admin)
    return [...new Set([...names.map((n) => xmasRecipientLabel(n, admin)), ...XMAS_DOGS, XMAS_EVERYONE])]
  }

  listPapers(): string[] {
    const all = new Set<string>(XMAS_PAPERS)
    const used = this.db.prepare('SELECT paper FROM xmas_gifts WHERE paper IS NOT NULL').pluck().all() as string[]
    for (const paper of used) all.add(normalizeXmasPaper(paper))
    all.delete('')
    return [...all].sort((x, y) => x.localeCompare(y))
  }

  listGifts(): XmasGift[] {
    const rows = this.db.prepare('SELECT * FROM xmas_gifts ORDER BY id').all() as GiftRow[]
    return this.withScans(rows)
  }

  getGiftByPublicId(publicId: string): XmasGift | null {
    return this.findGift('public_id = ?', publicId.toLowerCase())
  }

  getGiftByBoxId(boxId: string): XmasGift | null {
    return this.findGift('box_id = ?', boxId.toLowerCase())
  }

  recordScan(id: string, userId: number, by: 'tag' | 'box' = 'tag'): XmasScannedGift | null {
    const gift = by === 'box' ? this.getGiftByBoxId(id) : this.getGiftByPublicId(id)
    if (!gift || gift.retired) return null
    // One stored scan per player per gift per xmas day (6 AM ET); the earliest is kept.
    const now = xmasNow(this)
    const today = xmasDate(now)
    const [startUtc, endUtc] = [xmasDayStart(today), xmasDayStart(addDays(today, 1))]
    const seen = this.db
      .prepare('SELECT 1 FROM xmas_scans WHERE gift_id = ? AND user_id = ? AND scanned_at >= ? AND scanned_at < ?')
      .get(gift.id, userId, startUtc, endUtc)
    if (!seen) {
      this.db
        .prepare('INSERT INTO xmas_scans (gift_id, user_id, scanned_at) VALUES (?, ?, ?)')
        .run(gift.id, userId, now.toISOString())
    }
    return this.db
      .prepare(`${SCANNED_SELECT} WHERE s.user_id = ? AND g.id = ? GROUP BY g.id`)
      .get(userId, gift.id) as XmasScannedGift
  }

  findScanned(userId: number, ref: number): number | null {
    const row = this.db
      .prepare(
        `SELECT g.id AS id FROM xmas_scans s JOIN xmas_gifts g ON g.id = s.gift_id
          WHERE s.user_id = ? AND g.retired_at IS NULL GROUP BY g.id HAVING MIN(s.id) = ?`
      )
      .get(userId, ref) as { id: number } | undefined
    return row?.id ?? null
  }

  listScanned(userId: number): XmasMyGift[] {
    const rows = this.db
      .prepare(
        `${MINE_SELECT} WHERE s.user_id = ? AND g.retired_at IS NULL GROUP BY g.id ORDER BY lastScannedAt DESC, MAX(s.id) DESC`
      )
      .all(userId) as (Omit<XmasMyGift, 'opened'> & { opened: number })[]
    return rows.map((r) => ({ ...r, opened: r.opened === 1 }))
  }

  private findGift(where: 'id = ?' | 'public_id = ?' | 'box_id = ?', value: number | string): XmasGift | null {
    const row = this.db.prepare(`SELECT * FROM xmas_gifts WHERE ${where}`).get(value) as GiftRow | undefined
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
    const sets = new Map<number, number[]>()
    const linked = this.db
      .prepare('SELECT id, open_set FROM xmas_gifts WHERE open_set IS NOT NULL ORDER BY id')
      .all() as { id: number; open_set: number }[]
    for (const g of linked) sets.set(g.open_set, [...(sets.get(g.open_set) ?? []), g.id])
    const admin = this.adminName()
    const userName = this.db.prepare('SELECT COALESCE(display_name, email) FROM users WHERE id = ?').pluck()
    return rows.map((r) => ({
      id: r.id,
      publicId: r.public_id,
      boxId: r.box_id,
      recipient: r.recipient && xmasRecipientLabel(r.recipient, admin),
      note: r.note,
      paper: r.paper,
      status: r.status,
      notes: r.notes,
      createdAt: r.created_at,
      retired: r.retired_at !== null,
      openWith: (r.open_set === null ? [] : sets.get(r.open_set)!).filter((id) => id !== r.id),
      size: r.size,
      openAfter: r.open_after,
      openedAt: r.opened_at,
      openedBy: r.opened_by,
      openedByName: r.opened_by === null ? null : ((userName.get(r.opened_by) as string | undefined) ?? null),
      unlockedAt: r.unlocked_at,
      scans: byGift.get(r.id) ?? [],
    }))
  }
}
