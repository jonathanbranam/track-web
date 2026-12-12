// The development reset: which rows are play history, per kind. Content (gifts,
// tags, words, grids, clues, settings) is never touched here.
import type Database from 'better-sqlite3'
import type { XmasReset, XmasResetKind } from '../interfaces'

type ItemType = NonNullable<XmasReset['item']>['type']

interface Target {
  table: string
  /** Narrows the rows of the table that count. */
  where?: string
  /** The condition for each item type this table can be limited to; others skip the table. */
  items: Partial<Record<ItemType, string>>
  /** Rows belonging to no player: cleared only for the whole family. */
  familyOnly?: boolean
}

const word = { word: 'word_id = @item' }
const grid = { grid: 'puzzle_id = @item' }
const clue = { clue: 'clue_id = @item', gift: 'clue_id IN (SELECT id FROM xmas_clues WHERE gift_id = @item)' }
const gift = { gift: 'gift_id = @item' }

const TARGETS: Record<XmasResetKind, Target[]> = {
  scans: [{ table: 'xmas_scans', items: gift }],
  words: [
    { table: 'xmas_word_guesses', items: word },
    { table: 'xmas_word_seen', items: word },
  ],
  connections: [
    { table: 'xmas_conn_guesses', items: grid },
    { table: 'xmas_conn_seen', items: grid },
  ],
  clues: [
    { table: 'xmas_clue_finds', where: "source IN ('scan', 'answer')", items: clue },
    { table: 'xmas_clue_attempts', items: clue },
    { table: 'xmas_clue_seen', items: clue },
  ],
  unlocks: [
    { table: 'xmas_word_grants', items: word },
    { table: 'xmas_conn_grants', items: grid },
    { table: 'xmas_clue_finds', where: "source = 'admin'", items: clue },
    { table: 'xmas_gift_failsafes', items: gift, familyOnly: true },
  ],
  visits: [{ table: 'xmas_visits', items: {} }],
}

/** Whether a kind has anything belonging to this type of item. */
export const resetKindTakes = (kind: XmasResetKind, type: ItemType) => TARGETS[kind].some((t) => t.items[type])

export function resetXmasHistory(db: Database.Database, { userId, kinds, item }: XmasReset) {
  return db.transaction(() => {
    const removed: Partial<Record<XmasResetKind, number>> = {}
    // Scans and failsafes are what "found" presents are counted from.
    let foundChanged = false
    for (const kind of kinds) {
      removed[kind] = 0
      for (const target of TARGETS[kind]) {
        if (target.familyOnly && userId !== null) continue
        const conditions = [target.where]
        if (item) {
          const condition = target.items[item.type]
          if (!condition) continue
          conditions.push(condition)
        }
        if (userId !== null) conditions.push('user_id = @user')
        const where = conditions.filter(Boolean).join(' AND ')
        const statement = db.prepare(`DELETE FROM ${target.table}${where && ` WHERE ${where}`}`)
        const { changes } = statement.run({ user: userId, item: item?.id ?? null })
        removed[kind]! += changes
        if (changes && (kind === 'scans' || target.table === 'xmas_gift_failsafes')) foundChanged = true
      }
    }
    // The puzzle starts again by itself if enough presents are still found.
    if (foundChanged) db.prepare('UPDATE xmas_game_settings SET started_at = NULL').run()
    return removed
  })()
}
