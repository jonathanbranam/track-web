import { describe, it, expect, beforeAll, beforeEach, afterAll, afterEach, vi } from 'vitest'
import { mkdtempSync, rmSync, existsSync, mkdirSync, writeFileSync, readFileSync, unlinkSync, renameSync, symlinkSync } from 'fs'
import { execFileSync } from 'child_process'
import { join } from 'path'
import { tmpdir } from 'os'
import { setupTestDb } from '../test-utils/db'
import { setDb, TABLE_NAMES } from '../db'
import {
  exportTimestamped,
  exportRolling,
  listTimestampedBackups,
  restoreFromFolder,
  MigrationMismatchError,
  scheduledBackupAndPush,
  scheduledBackupHistory,
  scheduledRunsFile,
} from './backup'

describe('backup module', () => {
  const { db, userRepo } = setupTestDb()
  let backupDir: string

  beforeAll(() => {
    backupDir = mkdtempSync(join(tmpdir(), 'backup-test-'))
    process.env.BACKUP_DIR = backupDir
  })

  beforeEach(() => {
    // setupTestDb nulls the global db after each test; re-point it.
    setDb(db)
  })

  afterAll(() => {
    delete process.env.BACKUP_DIR
    rmSync(backupDir, { recursive: true, force: true })
  })

  it('TABLE_NAMES covers every table in the migrated schema', () => {
    // A table missing from TABLE_NAMES is silently left out of every backup.
    const tables = (db.prepare(
      "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' AND name != 'schema_migrations'"
    ).all() as { name: string }[]).map(t => t.name)
    expect([...TABLE_NAMES].sort()).toEqual(tables.sort())
  })

  it('exportTimestamped writes a folder with the expected files', () => {
    userRepo.upsert('a@example.com', 'hash-a')
    const { folder } = exportTimestamped()
    expect(folder).toMatch(/^export-\d{8}-\d{4}$/)
    expect(existsSync(join(backupDir, folder, 'summary.json'))).toBe(true)
    expect(existsSync(join(backupDir, folder, 'users.json'))).toBe(true)
  })

  it('round-trips data through export then restore', () => {
    userRepo.upsert('one@example.com', 'h1')
    userRepo.upsert('two@example.com', 'h2')
    const before = userRepo.listAll().length
    const { folder } = exportTimestamped()

    userRepo.createUser('three@example.com', 'h3', 'Three')
    expect(userRepo.listAll().length).toBe(before + 1)

    const result = restoreFromFolder(folder)
    expect(result.inserted).toBeGreaterThanOrEqual(before)
    expect(userRepo.listAll().length).toBe(before)
    expect(userRepo.findByEmail('three@example.com')).toBeNull()
  })

  it('exportRolling writes the rolling backup folder', () => {
    const { folder } = exportRolling()
    expect(folder).toBe('backup')
    expect(existsSync(join(backupDir, 'backup', 'summary.json'))).toBe(true)
  })

  it('listTimestampedBackups returns the 10 most recent, newest first', () => {
    // Create 12 synthetic timestamped backup folders.
    for (let i = 1; i <= 12; i++) {
      mkdirSync(join(backupDir, `export-202601${String(i).padStart(2, '0')}-0000`), { recursive: true })
    }
    const list = listTimestampedBackups(10)
    expect(list).toHaveLength(10)
    expect(list[0] > list[1]).toBe(true) // newest first
    expect(list).not.toContain('export-20260101-0000') // oldest dropped
  })

  it('restoreFromFolder throws MigrationMismatchError on a mismatched export', () => {
    const folder = 'export-mismatch'
    mkdirSync(join(backupDir, folder), { recursive: true })
    writeFileSync(
      join(backupDir, folder, 'summary.json'),
      JSON.stringify({ latestMigration: 'nonexistent-migration', tables: {}, totalRows: 0 }),
    )
    expect(() => restoreFromFolder(folder)).toThrow(MigrationMismatchError)
    // With force it does not throw on the migration check.
    expect(() => restoreFromFolder(folder, { force: true })).not.toThrow()
  })
})

describe('scheduled backup history', () => {
  const { db, userRepo } = setupTestDb()
  let root: string
  let exportsDir: string
  let remote: string
  let minute = 0
  let user = 0

  const git = (cwd: string, ...args: string[]) => execFileSync('git', args, { cwd, encoding: 'utf-8', stdio: 'pipe' })

  beforeEach(() => {
    setDb(db)
    // Inherited from a git hook, these would aim the commands below at its repository.
    for (const name of ['GIT_DIR', 'GIT_WORK_TREE', 'GIT_INDEX_FILE']) vi.stubEnv(name, undefined)
    root = mkdtempSync(join(tmpdir(), 'backup-history-'))
    exportsDir = join(root, 'exports')
    remote = join(root, 'remote.git')
    git(root, 'init', '--bare', remote)
    git(root, 'clone', remote, exportsDir)
    git(exportsDir, 'config', 'user.email', 'test@example.com')
    git(exportsDir, 'config', 'user.name', 'Test')
    git(exportsDir, 'config', 'commit.gpgsign', 'false')
    git(exportsDir, 'commit', '--allow-empty', '-m', 'init')
    git(exportsDir, 'push', '-u', 'origin', 'HEAD')
    process.env.BACKUP_DIR = exportsDir
    vi.useFakeTimers({ toFake: ['Date'] })
  })

  afterEach(() => {
    vi.useRealTimers()
    delete process.env.BACKUP_DIR
    delete process.env.GIT_COMMITTER_DATE
    vi.unstubAllEnvs()
    rmSync(root, { recursive: true, force: true })
  })

  /** Run the backup at the next minute; `change` alters the data first. */
  function run(change = true) {
    const at = new Date(Date.UTC(2026, 0, 1, 0, ++minute))
    vi.setSystemTime(at)
    process.env.GIT_COMMITTER_DATE = at.toISOString()
    if (change) userRepo.upsert(`history-${++user}@example.com`, 'h')
    scheduledBackupAndPush()
    return at.toISOString()
  }

  // A remote that has moved away makes the push fail; moving it back fixes it.
  const breakRemote = () => renameSync(remote, `${remote}.gone`)
  const fixRemote = () => renameSync(`${remote}.gone`, remote)

  it('lists the 5 most recent backups, newest first', () => {
    const times = Array.from({ length: 7 }, () => run())
    const { lastRun, recent } = scheduledBackupHistory()
    expect(recent).toEqual(times.reverse().slice(0, 5).map(finishedAt => ({ finishedAt, ok: true })))
    expect(lastRun).toEqual({ finishedAt: times[0], outcome: 'changed' })
  })

  it('records a run with no changes without listing it', () => {
    const first = run()
    const second = run(false)
    const { lastRun, recent } = scheduledBackupHistory()
    expect(lastRun).toEqual({ finishedAt: second, outcome: 'unchanged' })
    expect(recent).toEqual([{ finishedAt: first, ok: true }])
  })

  it('lists an unpushed backup once as failed until a later run pushes it', () => {
    const first = run()
    breakRemote()
    expect(() => run()).toThrow(/git push failed/)
    expect(() => run(false)).toThrow(/git push failed/)
    let history = scheduledBackupHistory()
    expect(history.lastRun).toMatchObject({ outcome: 'failed', error: expect.stringContaining('git push failed') })
    expect(history.recent).toHaveLength(2)
    expect(history.recent[0]).toMatchObject({ ok: false, error: 'Not pushed' })
    expect(history.recent[1]).toEqual({ finishedAt: first, ok: true })

    fixRemote()
    run(false)
    history = scheduledBackupHistory()
    expect(history.lastRun?.outcome).toBe('changed')
    expect(history.recent.map(b => b.ok)).toEqual([true, true])
  })

  it('keeps a failed run that made no commit after a good one', () => {
    const lock = join(exportsDir, '.git', 'index.lock')
    writeFileSync(lock, '')
    expect(() => run()).toThrow(/git add failed/)
    unlinkSync(lock)
    const good = run()
    const { lastRun, recent } = scheduledBackupHistory()
    expect(lastRun).toEqual({ finishedAt: good, outcome: 'changed' })
    expect(recent).toHaveLength(2)
    expect(recent[0]).toEqual({ finishedAt: good, ok: true })
    expect(recent[1]).toMatchObject({ ok: false, error: expect.stringContaining('git add failed') })
    // The record is beside the backups and never committed.
    expect(git(exportsDir, 'ls-files')).not.toContain('scheduled-runs')
    expect(existsSync(scheduledRunsFile())).toBe(true)
  })

  it('commits and pushes nothing when exports/ is inside another repository', () => {
    // exportsDir stands for the enclosing project, with a backup-like commit not yet pushed.
    const nested = join(exportsDir, 'exports')
    mkdirSync(join(nested, 'backup'), { recursive: true })
    writeFileSync(join(nested, 'backup', 'old.json'), '[]')
    git(exportsDir, 'add', '.')
    git(exportsDir, 'commit', '-m', 'chore: db backup 2026-01-01T00:00:00.000Z')
    const head = git(exportsDir, 'rev-parse', 'HEAD')
    const remoteHead = git(remote, 'rev-parse', 'HEAD')
    process.env.BACKUP_DIR = nested

    expect(() => run()).toThrow(/not the top of its own git repository/)

    expect(git(exportsDir, 'rev-parse', 'HEAD')).toBe(head)
    expect(git(remote, 'rev-parse', 'HEAD')).toBe(remoteHead)
    expect(git(exportsDir, 'diff', '--cached', '--name-only')).toBe('')
    const { lastRun, recent } = scheduledBackupHistory()
    expect(lastRun).toMatchObject({ outcome: 'failed' })
    expect(recent).toEqual([
      { finishedAt: lastRun!.finishedAt, ok: false, error: expect.stringContaining('its own git repository') },
    ])
  })

  it('backs up through a symlink to its own repository', () => {
    const link = join(root, 'link')
    symlinkSync(exportsDir, link)
    process.env.BACKUP_DIR = link
    const at = run()
    expect(git(remote, 'rev-parse', 'HEAD')).toBe(git(exportsDir, 'rev-parse', 'HEAD'))
    expect(scheduledBackupHistory().recent).toEqual([{ finishedAt: at, ok: true }])
  })

  it('is empty with no git history', () => {
    process.env.BACKUP_DIR = join(root, 'absent')
    expect(scheduledBackupHistory()).toEqual({ lastRun: null, recent: [] })
  })

  it('reads a damaged record as empty and replaces it', () => {
    writeFileSync(join(exportsDir, 'scheduled-runs.json'), '{ not json')
    expect(scheduledBackupHistory()).toEqual({ lastRun: null, recent: [] })
    run()
    expect(JSON.parse(readFileSync(scheduledRunsFile(), 'utf-8')).lastRun.outcome).toBe('changed')
  })

  it('still backs up, or fails as before, when the record cannot be written', () => {
    mkdirSync(scheduledRunsFile())
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const at = run()
    expect(scheduledBackupHistory()).toEqual({ lastRun: null, recent: [{ finishedAt: at, ok: true }] })
    breakRemote()
    expect(() => run()).toThrow(/git push failed/)
    expect(warn).toHaveBeenCalled()
    warn.mockRestore()
  })
})
