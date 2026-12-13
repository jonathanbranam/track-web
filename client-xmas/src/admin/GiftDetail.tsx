import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { adminApi, type Gift } from './api'
import { confirmDeleteGift } from './deleteTag'
import GiftForm from './GiftForm'
import OpeningRows from './OpeningRows'
import { formatScanTime, paperOptions, statusLabel, STATUSES, type Status } from './logic'
import OpenTogether from './OpenTogether'
import { field } from './PaperField'
import { changeGiftRetired } from './retireGift'
import TagPanel from './TagPanel'

// How long a "Saved" note stays beside its field.
const SAVED_NOTE_MS = 10000

// A short-lived "Saved" flag: flash() shows it and a new flash restarts the wait; it clears after SAVED_NOTE_MS and when unmounted.
function useSavedNote() {
  const [on, setOn] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  const flash = () => {
    clearTimeout(timer.current)
    setOn(true)
    timer.current = setTimeout(() => setOn(false), SAVED_NOTE_MS)
  }
  const clear = () => {
    clearTimeout(timer.current)
    setOn(false)
  }
  return { on, flash, clear }
}

// One gift: its box ID shown large, its fields, and what can be done with it.
export default function GiftDetail({ gift, startEditing, onChange, onDeleted }: {
  gift: Gift
  startEditing?: boolean
  onChange: (gift: Gift) => void
  onDeleted: () => void
}) {
  const [editing, setEditing] = useState(startEditing ?? false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  // The status being autosaved, then how it went.
  const [saving, setSaving] = useState<Status>()
  const statusSaved = useSavedNote()
  const [statusError, setStatusError] = useState('')
  // The paper list for the drop-down, and the paper being autosaved ('' is no paper), then how it went.
  const [papers, setPapers] = useState<string[]>([])
  const [papersError, setPapersError] = useState('')
  const [savingPaper, setSavingPaper] = useState<string>()
  const paperSaved = useSavedNote()
  const [paperError, setPaperError] = useState('')

  useEffect(() => {
    adminApi.papers().then((r) => setPapers(r.papers), (e: Error) => setPapersError(e.message))
  }, [])

  const saveStatus = async (status: Status) => {
    setSaving(status)
    statusSaved.clear()
    setStatusError('')
    try {
      onChange((await adminApi.setStatus(gift.id, status)).gift)
      statusSaved.flash()
    } catch (e) {
      setStatusError(`Not saved: ${(e as Error).message}`)
    }
    setSaving(undefined)
  }

  const savePaper = async (paper: string) => {
    setSavingPaper(paper)
    paperSaved.clear()
    setPaperError('')
    try {
      onChange((await adminApi.setPaper(gift.id, paper || null)).gift)
      paperSaved.flash()
    } catch (e) {
      setPaperError(`Not saved: ${(e as Error).message}`)
    }
    setSavingPaper(undefined)
  }

  const run = async (action: () => Promise<void>) => {
    setBusy(true)
    setError('')
    try {
      await action()
    } catch (e) {
      setError((e as Error).message)
    }
    setBusy(false)
  }

  const setRetired = (next: boolean) =>
    run(async () => {
      const changed = await changeGiftRetired(gift, next)
      if (changed) onChange(changed)
    })

  const remove = () =>
    run(async () => {
      if (await confirmDeleteGift(gift)) onDeleted()
    })

  return (
    <>
      <div className="text-center">
        <div className="text-gray-400 text-sm">Box ID: write it on the box</div>
        <div className="text-7xl font-mono font-bold tracking-widest">{gift.boxId}</div>
      </div>
      {error && <p role="alert" className="text-red-400">{error}</p>}
      {gift.retired && <p className="text-center text-amber-300">Retired: players don't see it and its tag isn't in use.</p>}
      {editing && !gift.retired ? (
        <GiftForm
          gift={gift}
          onSaved={(next) => {
            onChange(next)
            setEditing(false)
          }}
          onCancel={() => setEditing(false)}
          onDeleted={onDeleted}
        />
      ) : (
        <>
          {/* Edit sits above the details; an untagged gift's tag block does too, so it shows without scrolling on a phone. */}
          {!gift.retired && (
            <>
              <button
                className="w-full py-3 rounded-xl bg-violet-600 font-semibold disabled:opacity-50"
                disabled={!!saving}
                onClick={() => {
                  statusSaved.clear()
                  setStatusError('')
                  setEditing(true)
                }}
              >
                Edit
              </button>
              {/* Untagged: the Link a tag block open. A tagged gift's Replace tag sits below the details instead. */}
              {!gift.publicId && <TagPanel key="none" gift={gift} onChange={onChange} />}
            </>
          )}
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-lg">
            <dt className="text-gray-400">What it is</dt>
            <dd>{gift.note ?? '-'}</dd>
            <dt className="text-gray-400">Status</dt>
            <dd>
              {gift.retired ? statusLabel(gift.status) : (
                <>
                  <div className="flex items-center gap-2">
                    <select className={`${field} flex-1`} aria-label="Status" disabled={!!saving} value={saving ?? gift.status} onChange={(e) => saveStatus(e.target.value as Status)}>
                      {STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                    </select>
                    <span role="status" className="shrink-0 text-sm text-green-400">{saving ? 'Saving...' : statusSaved.on ? 'Saved' : ''}</span>
                  </div>
                  {statusError && <p role="alert" className="text-sm text-red-400">{statusError}</p>}
                </>
              )}
            </dd>
            <dt className="text-gray-400">Paper</dt>
            <dd>
              {gift.retired ? (gift.paper ?? '-') : (
                <>
                  <div className="flex items-center gap-2">
                    <select className={`${field} flex-1`} aria-label="Paper" disabled={savingPaper !== undefined} value={savingPaper ?? gift.paper ?? ''} onChange={(e) => savePaper(e.target.value)}>
                      <option value="">No paper</option>
                      {paperOptions(papers, gift.paper ?? '').map((p) => <option key={p} value={p}>{p}</option>)}
                    </select>
                    <span role="status" className="shrink-0 text-sm text-green-400">{savingPaper !== undefined ? 'Saving...' : paperSaved.on ? 'Saved' : ''}</span>
                  </div>
                  {paperError && <p role="alert" className="text-sm text-red-400">{paperError}</p>}
                  {papersError && <p role="alert" className="text-sm text-red-400">Papers not loaded: {papersError}</p>}
                </>
              )}
            </dd>
            <OpeningRows gift={gift} onChange={onChange} />
            <dt className="text-gray-400">Recipient</dt>
            <dd className={gift.recipient ? '' : 'text-amber-300'}>{gift.recipient ?? 'No recipient yet'}</dd>
            <dt className="text-gray-400">Notes</dt>
            <dd className="whitespace-pre-wrap">{gift.notes ?? '-'}</dd>
            <dt className="text-gray-400">Tag</dt>
            <dd className="font-mono">{gift.publicId ?? 'No tag'}</dd>
            <dt className="text-gray-400">Tag location</dt>
            <dd className="whitespace-pre-wrap">{gift.tagLocation ?? '-'}</dd>
          </dl>
          <OpenTogether gift={gift} onChange={onChange} />
          {gift.scans.length > 0 && (
            <ul className="text-sm text-gray-400">
              {gift.scans.map((s, i) => <li key={i}>Scanned by {s.userName}, {formatScanTime(s.scannedAt)}</li>)}
            </ul>
          )}
          {gift.retired ? (
            <button className="w-full py-3 rounded-xl bg-violet-600 font-semibold disabled:opacity-50" disabled={busy} onClick={() => setRetired(false)}>
              Un-retire
            </button>
          ) : (
            <>
              <Link to={`/clues?box=${gift.boxId}`} className="w-full py-2 rounded-xl bg-gray-700 text-center">
                Clue in this present
              </Link>
              {/* Tagged: one collapsed Replace tag button, which opens the tag block. */}
              {gift.publicId && <TagPanel key={gift.publicId} gift={gift} onChange={onChange} />}
              <button className="w-full py-2 rounded-xl bg-gray-700 disabled:opacity-50" disabled={busy} onClick={() => setRetired(true)}>
                Retire present
              </button>
            </>
          )}
          <button className="w-full py-2 rounded-xl border border-red-500 text-red-400 disabled:opacity-50" disabled={busy} onClick={remove}>
            {gift.publicId ? 'Delete tag and gift' : 'Delete gift'}
          </button>
        </>
      )}
    </>
  )
}
