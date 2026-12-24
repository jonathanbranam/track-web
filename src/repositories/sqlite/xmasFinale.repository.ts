import type { TvHold } from '../../utils/xmasTvHold'
import type Database from 'better-sqlite3'
import type { PictureChoice } from '../../utils/xmasPictures'
import type { TestRun } from '../../utils/xmasTestMode'
import type {
  IXmasFinaleRepository,
  XmasFinaleAction,
  XmasFinaleGame,
  XmasFinaleGameFields,
  XmasFinaleRun,
  XmasGameKind,
} from '../interfaces'

interface Row {
  id: number
  kind: XmasGameKind
  title: string
  text: string
  settings: string
  restore_system: number
  status: XmasFinaleRun['status'] | null
  step: number
  step_ends_at: string | null
  started_at: string | null
  finished_at: string | null
}

/** The tags any game uses: scan-order's items and decoys, first-scan's rounds, a puzzle step's puzzles and scan-together's one. No NULLs. */
export const FINALE_TAGS = `SELECT json_extract(i.value, '$.tag') AS tag FROM xmas_finale_games f, json_each(f.settings, '$.items') i
  UNION ALL SELECT json_extract(d.value, '$.tag') FROM xmas_finale_games f, json_each(f.settings, '$.decoys') d
  UNION ALL SELECT json_extract(r.value, '$.tag') AS tag FROM xmas_finale_games f, json_each(f.settings, '$.rounds') r
  UNION ALL SELECT json_extract(p.value, '$.tag') FROM xmas_finale_games f, json_each(f.settings, '$.puzzles') p WHERE json_extract(p.value, '$.tag') IS NOT NULL
  UNION ALL SELECT json_extract(settings, '$.tag') FROM xmas_finale_games WHERE json_extract(settings, '$.tag') IS NOT NULL`

const GAMES = `SELECT g.id, g.kind, g.title, g.text, g.settings, g.restore_system, r.status, r.step, r.step_ends_at, r.started_at, r.finished_at
  FROM xmas_finale_games g LEFT JOIN xmas_finale_runs r ON r.game_id = g.id`

// Whether a game counts towards the restore is kept in the settings document, as
// `forFun`, apart from what its kind is set up with.
const toGame = (row: Row): XmasFinaleGame => {
  const { forFun, ...settings } = JSON.parse(row.settings)
  return {
    id: row.id,
    kind: row.kind,
    title: row.title,
    text: row.text,
    settings,
    counts: !forFun,
    restoreSystem: row.restore_system === 1,
    run: row.status === null ? null : { status: row.status, step: row.step, stepEndsAt: row.step_ends_at, startedAt: row.started_at, finishedAt: row.finished_at },
  }
}

const columns = ({ title, text, settings, counts, restoreSystem }: XmasFinaleGameFields) => ({
  title,
  text,
  settings: JSON.stringify(counts ? settings : { ...settings, forFun: true }),
  restore: restoreSystem ? 1 : 0,
})

export class SqliteXmasFinaleRepository implements IXmasFinaleRepository {
  constructor(private db: Database.Database) {}

  usesTag(publicId: string): boolean {
    return !!this.db
      .prepare(`SELECT 1 FROM (${FINALE_TAGS}) WHERE tag = ?`)
      .get(publicId.toLowerCase())
  }

  isOn(): boolean {
    return this.db.prepare('SELECT is_on FROM xmas_finale WHERE id = 1').pluck().get() === 1
  }

  // Kept with the system settings, as the restore's high mark is.
  pictureChoice(): PictureChoice | null {
    const json = this.db.prepare("SELECT json_extract(data, '$.finaleShown') FROM xmas_settings WHERE id = 1").pluck().get() as string | null | undefined
    return json ? (JSON.parse(json) as PictureChoice) : null
  }

  // The repair animations skipped, and when: `gameId:symbol`.
  repairCuts(): Record<string, string> {
    const json = this.db.prepare("SELECT json_extract(data, '$.finaleCut') FROM xmas_settings WHERE id = 1").pluck().get() as string | null | undefined
    return json ? (JSON.parse(json) as Record<string, string>) : {}
  }

  setRepairCuts(cuts: Record<string, string>): void {
    this.db
      .prepare(
        `INSERT INTO xmas_settings (id, data) VALUES (1, json_object('finaleCut', json(@cuts)))
         ON CONFLICT(id) DO UPDATE SET data = json_set(data, '$.finaleCut', json(@cuts))`
      )
      .run({ cuts: JSON.stringify(cuts) })
  }

  // Who has the TV's switch (xmasTvHold), kept with the picture choice.
  tvHold(): TvHold | null {
    const json = this.db.prepare("SELECT json_extract(data, '$.finaleHold') FROM xmas_settings WHERE id = 1").pluck().get() as string | null | undefined
    return json ? (JSON.parse(json) as TvHold) : null
  }

  setTvHold(hold: TvHold | null): void {
    if (!hold) {
      this.db.prepare("UPDATE xmas_settings SET data = json_remove(data, '$.finaleHold') WHERE id = 1").run()
      return
    }
    this.db
      .prepare(
        `INSERT INTO xmas_settings (id, data) VALUES (1, json_object('finaleHold', json(@hold)))
         ON CONFLICT(id) DO UPDATE SET data = json_set(data, '$.finaleHold', json(@hold))`
      )
      .run({ hold: JSON.stringify(hold) })
  }

  testRun(): TestRun | null {
    const json = this.db.prepare("SELECT json_extract(data, '$.finaleTest') FROM xmas_settings WHERE id = 1").pluck().get() as string | null | undefined
    return json ? (JSON.parse(json) as TestRun) : null
  }

  setTestRun(run: TestRun | null): void {
    if (!run) {
      this.db.prepare("UPDATE xmas_settings SET data = json_remove(data, '$.finaleTest') WHERE id = 1").run()
      return
    }
    // A test takes the TV from whoever held it.
    if (!run.off) this.setTvHold(null)
    this.db
      .prepare(
        `INSERT INTO xmas_settings (id, data) VALUES (1, json_object('finaleTest', json(@run)))
         ON CONFLICT(id) DO UPDATE SET data = json_set(data, '$.finaleTest', json(@run))`
      )
      .run({ run: JSON.stringify(run) })
  }

  // Null is the screen moving on, which also ends a test.
  choosePicture(choice: PictureChoice | null): void {
    if (!choice) {
      this.setTestRun(null)
      this.setTvHold(null)
      this.db.prepare("UPDATE xmas_settings SET data = json_remove(data, '$.finaleShown') WHERE id = 1").run()
      return
    }
    this.db
      .prepare(
        `INSERT INTO xmas_settings (id, data) VALUES (1, json_object('finaleShown', json(@choice)))
         ON CONFLICT(id) DO UPDATE SET data = json_set(data, '$.finaleShown', json(@choice))`
      )
      .run({ choice: JSON.stringify(choice) })
  }

  setOn(on: boolean): void {
    if (!on) this.choosePicture(null)
    this.db
      .prepare(
        `INSERT INTO xmas_finale (id, is_on) VALUES (1, @on) ON CONFLICT(id) DO UPDATE SET
           is_on = @on, current_game_id = CASE WHEN @on = 1 THEN current_game_id END,
           board = CASE WHEN @on = 1 THEN board ELSE 0 END`
      )
      .run({ on: on ? 1 : 0 })
  }

  currentGameId(): number | null {
    return (this.db.prepare('SELECT current_game_id FROM xmas_finale WHERE id = 1').pluck().get() as number | null | undefined) ?? null
  }

  setCurrent(gameId: number | null): void {
    this.choosePicture(null)
    this.db
      .prepare(
        'INSERT INTO xmas_finale (id, current_game_id) VALUES (1, @gameId) ON CONFLICT(id) DO UPDATE SET current_game_id = @gameId, board = 0'
      )
      .run({ gameId })
  }

  boardShown(): boolean {
    return this.db.prepare('SELECT board FROM xmas_finale WHERE id = 1').pluck().get() === 1
  }

  showBoard(): void {
    this.choosePicture(null)
    this.db
      .prepare('INSERT INTO xmas_finale (id, board) VALUES (1, 1) ON CONFLICT(id) DO UPDATE SET current_game_id = NULL, board = 1')
      .run()
  }

  addAction(gameId: number, step: number, userId: number, value: string): void {
    this.db
      .prepare('INSERT OR IGNORE INTO xmas_finale_actions (game_id, step, user_id, value, at) VALUES (?, ?, ?, ?, ?)')
      .run(gameId, step, userId, value, new Date().toISOString())
  }

  listActions(gameId: number): XmasFinaleAction[] {
    return this.db
      .prepare('SELECT step, user_id AS userId, value, at FROM xmas_finale_actions WHERE game_id = ? ORDER BY at')
      .all(gameId) as XmasFinaleAction[]
  }

  listGames(): XmasFinaleGame[] {
    return (this.db.prepare(`${GAMES} ORDER BY g.position, g.id`).all() as Row[]).map(toGame)
  }

  getGame(id: number): XmasFinaleGame | null {
    const row = this.db.prepare(`${GAMES} WHERE g.id = ?`).get(id) as Row | undefined
    return row ? toGame(row) : null
  }

  createGame(kind: XmasGameKind, fields: XmasFinaleGameFields): XmasFinaleGame {
    const { lastInsertRowid } = this.db
      .prepare(
        `INSERT INTO xmas_finale_games (kind, title, text, settings, restore_system, position)
         VALUES (@kind, @title, @text, @settings, @restore, (SELECT COALESCE(MAX(position), 0) + 1 FROM xmas_finale_games))`
      )
      .run({ kind, ...columns(fields) })
    return this.getGame(Number(lastInsertRowid))!
  }

  updateGame(id: number, fields: XmasFinaleGameFields): void {
    this.db
      .prepare('UPDATE xmas_finale_games SET title = @title, text = @text, settings = @settings, restore_system = @restore WHERE id = @id')
      .run({ id, ...columns(fields) })
  }

  deleteGame(id: number): void {
    this.db.prepare('DELETE FROM xmas_finale_games WHERE id = ?').run(id)
  }

  reorder(ids: number[]): void {
    const update = this.db.prepare('UPDATE xmas_finale_games SET position = ? WHERE id = ?')
    this.db.transaction(() => ids.forEach((id, i) => update.run(i + 1, id)))()
  }

  startRun(gameId: number, stepEndsAt: string | null): void {
    this.choosePicture(null)
    this.db.transaction(() => {
      this.db.prepare('DELETE FROM xmas_finale_actions WHERE game_id = ?').run(gameId)
      this.db
        .prepare("INSERT OR REPLACE INTO xmas_finale_runs (game_id, status, step, step_ends_at, started_at) VALUES (?, 'running', 0, ?, ?)")
        .run(gameId, stepEndsAt, new Date().toISOString())
    })()
  }

  setStep(gameId: number, step: number, stepEndsAt: string | null): void {
    this.db.prepare('UPDATE xmas_finale_runs SET step = ?, step_ends_at = ? WHERE game_id = ?').run(step, stepEndsAt, gameId)
  }

  endRun(gameId: number, status: 'solved' | 'ended-early'): void {
    this.db
      .prepare('UPDATE xmas_finale_runs SET status = ?, finished_at = ? WHERE game_id = ?')
      .run(status, new Date().toISOString(), gameId)
  }

  skip(gameId: number): void {
    this.db.prepare("INSERT OR IGNORE INTO xmas_finale_runs (game_id, status) VALUES (?, 'skipped')").run(gameId)
  }

  unskip(gameId: number): void {
    this.db.prepare("DELETE FROM xmas_finale_runs WHERE game_id = ? AND status = 'skipped'").run(gameId)
  }

  // The highest the restore progress has been in this play-through. It lives in
  // the system settings document, which saveSystemSettings keeps it in.
  markedRuns(): string[] {
    const json = this.db.prepare("SELECT json_extract(data, '$.finaleMarked') FROM xmas_settings WHERE id = 1").pluck().get() as string | null | undefined
    return json ? (JSON.parse(json) as string[]) : []
  }

  setMarkedRuns(runs: string[]): void {
    this.db
      .prepare(
        `INSERT INTO xmas_settings (id, data) VALUES (1, json_object('finaleMarked', json(@runs)))
         ON CONFLICT(id) DO UPDATE SET data = json_set(data, '$.finaleMarked', json(@runs))`
      )
      .run({ runs: JSON.stringify(runs) })
  }

  // Whether the finale's own last game turned the restore switch on, so that
  // starting everything over may turn it off again.
  restoredByFinale(): boolean {
    return !!this.db.prepare("SELECT json_extract(data, '$.finaleRestored') FROM xmas_settings WHERE id = 1").pluck().get()
  }

  setRestoredByFinale(on: boolean): void {
    if (!on) {
      this.db.prepare("UPDATE xmas_settings SET data = json_remove(data, '$.finaleRestored') WHERE id = 1").run()
      return
    }
    this.db
      .prepare(
        `INSERT INTO xmas_settings (id, data) VALUES (1, json_object('finaleRestored', 1))
         ON CONFLICT(id) DO UPDATE SET data = json_set(data, '$.finaleRestored', 1)`
      )
      .run()
  }

  restoreHigh(): number {
    return (this.db.prepare("SELECT json_extract(data, '$.finaleHigh') FROM xmas_settings WHERE id = 1").pluck().get() as number | null | undefined) ?? 0
  }

  setRestoreHigh(percent: number): void {
    this.db
      .prepare(
        `INSERT INTO xmas_settings (id, data) VALUES (1, json_object('finaleHigh', @percent))
         ON CONFLICT(id) DO UPDATE SET data = json_set(data, '$.finaleHigh', @percent)`
      )
      .run({ percent })
  }

  clearRuns(): void {
    this.db.transaction(() => {
      this.db.prepare("UPDATE xmas_settings SET data = json_remove(data, '$.finaleHigh', '$.finaleShown', '$.finaleTest', '$.finaleCut', '$.finaleMarked', '$.finaleRestored', '$.finaleHold') WHERE id = 1").run()
      this.db.prepare('DELETE FROM xmas_finale_runs').run()
      this.db.prepare('UPDATE xmas_finale SET current_game_id = NULL, board = 0').run()
    })()
  }
}
