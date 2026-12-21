// The development reset: which rows are play history, per kind. Content (gifts,
// tags, words, grids, clues, settings) is never touched here; of a gift only its
// "opened" mark is cleared.
import type Database from 'better-sqlite3'
import type { XmasHintGame, XmasReset, XmasResetKind } from '../interfaces'

type ItemType = NonNullable<XmasReset['item']>['type']

interface Target {
  table: string
  /** Narrows the rows of the table that count. */
  where?: string
  /** The condition for each item type this table can be limited to; others skip the table. */
  items: Partial<Record<ItemType, string>>
  /** Rows belonging to no player: cleared only for the whole family. */
  familyOnly?: boolean
  /** Clear these columns of the matching rows instead of deleting them. */
  clear?: string
  /** Rows that follow from the history, left out of the counts. */
  uncounted?: boolean
  /** The column naming the player; `user_id` when unset. */
  userColumn?: string
}

const word = { word: 'word_id = @item' }
// Easier mode hints opened, keyed by the password's date or the grid's ID.
const hints = (game: XmasHintGame, items: Target['items'] = {}): Target => ({
  table: 'xmas_hints_opened',
  where: `game = '${game}'`,
  items,
})
const grid = { grid: 'puzzle_id = @item' }
const clue = { clue: 'clue_id = @item', gift: 'clue_id IN (SELECT id FROM xmas_clues WHERE gift_id = @item)' }
const gift = { gift: 'gift_id = @item' }

// Story puzzle solves go with the history that made them; the puzzles stay. Any
// present can be the first scanned, so one gift's reset drops them all to be
// found again.
const solves = (how: string, items: Target['items'] = {}): Target => ({
  table: 'xmas_mystery_solves',
  where: `how IN (${how})`,
  items,
  uncounted: true,
})

const TARGETS: Record<XmasResetKind, Target[]> = {
  scans: [{ table: 'xmas_scans', items: gift }, solves("'scan'", { gift: '1' })],
  words: [
    { table: 'xmas_word_guesses', items: word },
    { table: 'xmas_word_seen', items: word },
    hints('words', { word: 'key = (SELECT date FROM xmas_words WHERE id = @item)' }),
  ],
  connections: [
    { table: 'xmas_conn_guesses', items: grid },
    { table: 'xmas_conn_seen', items: grid },
    hints('connections', { grid: 'CAST(key AS INTEGER) = @item' }),
  ],
  snowflakes: [
    { table: 'xmas_snowflake_finds', items: {} },
    { table: 'xmas_snowflake_hints', items: {} },
    { table: 'xmas_snowflake_pattern_hints', items: {} },
    { table: 'xmas_snowflake_seen', items: {} },
    hints('snowflakes'),
  ],
  clues: [
    { table: 'xmas_clue_finds', where: "source IN ('scan', 'answer')", items: clue },
    { table: 'xmas_clue_attempts', items: clue },
    { table: 'xmas_clue_seen', items: clue },
    { table: 'xmas_tag_opens', items: {} },
    { table: 'xmas_tag_seen', items: {} },
    { table: 'xmas_tag_order_tries', items: {} },
    solves("'tag'"),
    solves("'step'", { clue: 'mystery_id IN (SELECT id FROM xmas_mysteries WHERE solution_id = @item)' }),
  ],
  unlocks: [
    { table: 'xmas_word_grants', items: word },
    { table: 'xmas_conn_grants', items: grid },
    { table: 'xmas_clue_finds', where: "source = 'admin'", items: clue },
    { table: 'xmas_gift_failsafes', items: gift, familyOnly: true },
    solves("'admin'"),
  ],
  visits: [{ table: 'xmas_visits', items: {} }],
  opened: [
    {
      table: 'xmas_gifts',
      clear: 'opened_at = NULL, opened_by = NULL',
      userColumn: 'opened_by',
      where: 'opened_at IS NOT NULL',
      items: { gift: 'id = @item' },
    },
  ],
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
        if (userId !== null) conditions.push(`${target.userColumn ?? 'user_id'} = @user`)
        const where = conditions.filter(Boolean).join(' AND ')
        const action = target.clear ? `UPDATE ${target.table} SET ${target.clear}` : `DELETE FROM ${target.table}`
        const statement = db.prepare(`${action}${where && ` WHERE ${where}`}`)
        const { changes } = statement.run({ user: userId, item: item?.id ?? null })
        if (!target.uncounted) removed[kind]! += changes
        if (changes && (kind === 'scans' || target.table === 'xmas_gift_failsafes')) foundChanged = true
      }
    }
    // The puzzle starts again by itself if enough presents are still found.
    if (foundChanged) db.prepare('UPDATE xmas_game_settings SET started_at = NULL').run()
    return removed
  })()
}
