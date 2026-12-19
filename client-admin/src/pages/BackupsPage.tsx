import { useEffect, useState, useCallback } from 'react'
import { api, type ScheduledBackupHistory, type ScheduledRun } from '../api'

const easternTime = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/New_York',
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
})

const formatTime = (iso: string) => easternTime.format(new Date(iso))

const OUTCOMES: Record<ScheduledRun['outcome'], { label: string; color: string }> = {
  changed: { label: 'Changes backed up', color: 'text-green-400' },
  unchanged: { label: 'No changes', color: 'text-gray-300' },
  failed: { label: 'Failed', color: 'text-red-400' },
}

function ScheduledHistory({ history: { lastRun, recent } }: { history: ScheduledBackupHistory }) {
  return (
    <>
      <h3 className="text-xs font-semibold uppercase text-gray-500 mb-1">Most recent run</h3>
      {lastRun ? (
        <div className="mb-4 text-sm">
          <div className="flex justify-between gap-3">
            <span>{formatTime(lastRun.finishedAt)}</span>
            <span className={OUTCOMES[lastRun.outcome].color}>{OUTCOMES[lastRun.outcome].label}</span>
          </div>
          {lastRun.error && <p className="text-red-400 whitespace-pre-wrap break-words">{lastRun.error}</p>}
        </div>
      ) : (
        <p className="mb-4 text-gray-500 text-sm">No run recorded yet.</p>
      )}

      <h3 className="text-xs font-semibold uppercase text-gray-500 mb-1">Recent backups</h3>
      {recent.length === 0 ? (
        <p className="mb-3 text-gray-500 text-sm">No scheduled backups yet.</p>
      ) : (
        <ul className="mb-3 divide-y divide-gray-800">
          {recent.map((b, i) => (
            <li key={i} className="py-2 text-sm">
              <div className="flex justify-between gap-3">
                <span>{formatTime(b.finishedAt)}</span>
                <span className={b.ok ? 'text-green-400' : 'text-red-400'}>{b.ok ? 'Succeeded' : 'Failed'}</span>
              </div>
              {b.error && <p className="text-red-400 whitespace-pre-wrap break-words">{b.error}</p>}
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

export default function BackupsPage() {
  const [timestamps, setTimestamps] = useState<string[]>([])
  const [history, setHistory] = useState<ScheduledBackupHistory | null>(null)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const refresh = useCallback(async () => {
    try {
      const [{ backups }, scheduled] = await Promise.all([
        api.backups.listTimestamped(),
        api.backups.scheduledHistory(),
      ])
      setTimestamps(backups)
      setHistory(scheduled)
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    }
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  async function run(label: string, fn: () => Promise<void>) {
    setBusy(true)
    setMessage('')
    setError('')
    try {
      await fn()
      setMessage(label)
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      await refresh()
      setBusy(false)
    }
  }

  const runScheduled = () =>
    run('Scheduled backup complete.', async () => {
      const r = await api.backups.runScheduled()
      setMessage(r.pushed ? `Scheduled backup pushed (${r.folder}).` : 'Scheduled backup ran — no changes to push.')
    })

  const runTimestamped = () =>
    run('Timestamped backup created.', async () => {
      const r = await api.backups.runTimestamped()
      setMessage(`Created backup ${r.folder}.`)
    })

  const restoreScheduled = () => {
    if (!confirm('Restore the database from the last scheduled backup? This overwrites current data.')) return
    run('Restored from scheduled backup.', () => api.backups.restoreScheduled().then(() => {}))
  }

  const restoreTimestamp = (name: string) => {
    if (!confirm(`Restore the database from ${name}? This overwrites current data.`)) return
    run(`Restored from ${name}.`, () => api.backups.restoreTimestamped(name).then(() => {}))
  }

  return (
    <div className="max-w-md mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold mb-1">Backups</h1>
      <p className="text-gray-400 text-sm mb-4">Back up and restore the database.</p>

      {message && <p className="mb-3 text-green-400 text-sm">{message}</p>}
      {error && <p className="mb-3 text-red-400 text-sm">{error}</p>}

      <div className="flex flex-wrap gap-2 mb-6">
        <button onClick={runScheduled} disabled={busy}
          className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 rounded-lg px-4 py-2 text-sm font-medium">
          Run scheduled backup
        </button>
        <button onClick={runTimestamped} disabled={busy}
          className="bg-gray-700 hover:bg-gray-600 disabled:opacity-60 rounded-lg px-4 py-2 text-sm font-medium">
          Run timestamped backup
        </button>
      </div>

      <div className="mb-6">
        <h2 className="text-sm font-semibold text-gray-300 mb-2">Scheduled backup</h2>
        {history && <ScheduledHistory history={history} />}
        <button onClick={restoreScheduled} disabled={busy}
          className="text-sm text-amber-300 hover:text-amber-200 disabled:opacity-60">
          Restore from last scheduled backup
        </button>
      </div>

      <div>
        <h2 className="text-sm font-semibold text-gray-300 mb-2">Recent timestamped backups</h2>
        {timestamps.length === 0 ? (
          <p className="text-gray-500 text-sm">No timestamped backups yet.</p>
        ) : (
          <ul className="divide-y divide-gray-800">
            {timestamps.map((name) => (
              <li key={name} className="flex items-center justify-between py-2">
                <span className="font-mono text-sm">{name}</span>
                <button onClick={() => restoreTimestamp(name)} disabled={busy}
                  className="text-sm text-amber-300 hover:text-amber-200 disabled:opacity-60">
                  Restore
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
