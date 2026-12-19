import type Database from 'better-sqlite3'
import type { IXmasMysteryRepository, XmasClueRef, XmasMystery, XmasMysteryInput, XmasMysterySolve, XmasSolution } from '../interfaces'

interface Row {
  id: number
  name: string
  note: string
  type: XmasSolution['type']
  solutionId: number | null
  opensAlways: number
  opensAt: string | null
  opensAfterId: number | null
}

const solutionId = (solution: XmasSolution) => ('id' in solution ? solution.id : null)

// Every solve there is in the history, per puzzle and player, at its first time.
const FOUND = [
  `SELECT m.id, s.user_id, MIN(s.scanned_at), 'scan' FROM xmas_mysteries m JOIN xmas_scans s
    WHERE m.solution_type = 'scan' AND s.user_id IN (SELECT value FROM json_each(@family))
    GROUP BY m.id, s.user_id`,
  `SELECT m.id, o.user_id, MIN(o.opened_at), 'tag' FROM xmas_mysteries m
     JOIN xmas_puzzle_tags t ON t.puzzle_id = m.solution_id AND t.correct = 1
     JOIN xmas_tag_opens o ON o.public_id = t.public_id AND o.outcome = 'right'
    WHERE m.solution_type = 'tag' AND o.user_id IN (SELECT value FROM json_each(@family))
    GROUP BY m.id, o.user_id`,
  `SELECT m.id, f.user_id, MIN(f.created_at), 'step' FROM xmas_mysteries m
     JOIN xmas_clue_finds f ON f.clue_id = m.solution_id AND f.source = 'answer'
    WHERE m.solution_type = 'step' AND f.user_id IN (SELECT value FROM json_each(@family))
    GROUP BY m.id, f.user_id`,
]

export class SqliteXmasMysteryRepository implements IXmasMysteryRepository {
  constructor(
    private db: Database.Database,
    private family: () => number[]
  ) {}

  list(): XmasMystery[] {
    const rows = this.db
      .prepare(
        `SELECT id, name, note, solution_type AS type, solution_id AS solutionId,
           opens_always AS opensAlways, opens_at AS opensAt, opens_after_id AS opensAfterId
         FROM xmas_mysteries ORDER BY id`
      )
      .all() as Row[]
    const clues = this.db
      .prepare('SELECT mystery_id AS mysteryId, source, source_id AS id FROM xmas_mystery_clues ORDER BY rowid')
      .all() as (XmasClueRef & { mysteryId: number })[]
    return rows.map(({ id, name, note, type, solutionId, opensAlways, opensAt, opensAfterId }) => ({
      id,
      name,
      note,
      solution: (type === 'tag' || type === 'step' ? { type, id: solutionId! } : { type }) as XmasSolution,
      clues: clues.filter((c) => c.mysteryId === id).map((c) => ({ source: c.source, id: c.id })),
      opening: { always: !!opensAlways, at: opensAt, after: opensAfterId },
    }))
  }

  save(id: number | null, { name, note, solution, clues, opening }: XmasMysteryInput): number {
    return this.db.transaction(() => {
      const values = [name, note, solution.type, solutionId(solution)]
      let mysteryId = id
      if (mysteryId === null) {
        mysteryId = Number(
          this.db.prepare('INSERT INTO xmas_mysteries (name, note, solution_type, solution_id) VALUES (?, ?, ?, ?)').run(...values)
            .lastInsertRowid
        )
      } else {
        this.db
          .prepare(
            `DELETE FROM xmas_mystery_solves WHERE mystery_id = ? AND how != 'admin' AND EXISTS
               (SELECT 1 FROM xmas_mysteries WHERE id = ? AND (solution_type != ? OR solution_id IS NOT ?))`
          )
          .run(mysteryId, mysteryId, solution.type, solutionId(solution))
        this.db
          .prepare('UPDATE xmas_mysteries SET name = ?, note = ?, solution_type = ?, solution_id = ? WHERE id = ?')
          .run(...values, mysteryId)
        this.db.prepare('DELETE FROM xmas_mystery_clues WHERE mystery_id = ?').run(mysteryId)
      }
      this.db
        .prepare('UPDATE xmas_mysteries SET opens_always = ?, opens_at = ?, opens_after_id = ? WHERE id = ?')
        .run(opening.always ? 1 : 0, opening.at, opening.after, mysteryId)
      const insert = this.db.prepare('INSERT OR IGNORE INTO xmas_mystery_clues (mystery_id, source, source_id) VALUES (?, ?, ?)')
      for (const clue of clues) insert.run(mysteryId, clue.source, clue.id)
      return mysteryId
    })()
  }

  delete(id: number): void {
    this.db.prepare('DELETE FROM xmas_mysteries WHERE id = ?').run(id)
  }

  listSolves(): XmasMysterySolve[] {
    return this.db
      .prepare('SELECT mystery_id AS mysteryId, user_id AS userId, solved_at AS solvedAt, how FROM xmas_mystery_solves')
      .all() as XmasMysterySolve[]
  }

  sync(): void {
    const family = JSON.stringify(this.family())
    this.db.transaction(() => {
      for (const found of FOUND) {
        this.db.prepare(`INSERT OR IGNORE INTO xmas_mystery_solves (mystery_id, user_id, solved_at, how) ${found}`).run({ family })
      }
    })()
  }

  mark(id: number, userIds: number[], at: string): void {
    const insert = this.db.prepare(
      `INSERT OR IGNORE INTO xmas_mystery_solves (mystery_id, user_id, solved_at, how) VALUES (?, ?, ?, 'admin')`
    )
    this.db.transaction(() => {
      for (const userId of userIds) insert.run(id, userId, at)
    })()
  }

  unmark(id: number, userIds: number[]): void {
    const remove = this.db.prepare(`DELETE FROM xmas_mystery_solves WHERE mystery_id = ? AND user_id = ? AND how = 'admin'`)
    this.db.transaction(() => {
      for (const userId of userIds) remove.run(id, userId)
    })()
  }
}
