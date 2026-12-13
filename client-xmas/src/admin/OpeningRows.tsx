import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { adminApi, type Gift } from './api'
import { boxLabel, formatScanTime } from './logic'
import { OpenAfterSelect, SizeSelect } from './OpeningSelects'
import { field } from './PaperField'

// The gift page's rows for present opening: size, open-after and Unlocked save as
// soon as they are picked; Mark opened, or opened at/by with Undo.
type Row = 'size' | 'after' | 'unlocked' | 'opened'

export default function OpeningRows({ gift, onChange }: { gift: Gift; onChange: (gift: Gift) => void }) {
  const [gifts, setGifts] = useState<Gift[]>()
  const [loadError, setLoadError] = useState('')
  const [busy, setBusy] = useState(false)
  // The row last saved, and how it went.
  const [result, setResult] = useState<{ row: Row; error?: string }>()

  useEffect(() => {
    adminApi.gifts().then((r) => setGifts(r.gifts), (e: Error) => setLoadError(e.message))
  }, [])

  const save = async (row: Row, request: () => Promise<{ gift: Gift }>) => {
    setBusy(true)
    setResult(undefined)
    try {
      onChange((await request()).gift)
      setResult({ row })
    } catch (e) {
      setResult({ row, error: `Not saved: ${(e as Error).message}` })
    }
    setBusy(false)
  }

  const note = (row: Row) =>
    result?.row === row && (
      result.error
        ? <p role="alert" className="text-sm text-red-400">{result.error}</p>
        : <p role="status" className="text-sm text-green-400">Saved</p>
    )

  const before = gifts?.find((g) => g.id === gift.openAfter)

  return (
    <>
      <dt className="text-gray-400">Size</dt>
      <dd>
        {gift.retired ? (gift.size ?? '-') : (
          <SizeSelect className={`${field} w-full`} aria-label="Size" disabled={busy} value={gift.size} onChange={(size) => save('size', () => adminApi.setSize(gift.id, size))} />
        )}
        {note('size')}
      </dd>
      <dt className="text-gray-400">Open after</dt>
      <dd className="min-w-0">
        {!gift.retired && (
          <OpenAfterSelect className={`${field} w-full`} aria-label="Open after" disabled={busy} gifts={gifts} giftId={gift.id} value={gift.openAfter} onChange={(openAfter) => save('after', () => adminApi.setOpenAfter(gift.id, openAfter))} />
        )}
        {before ? (
          <Link to={`/gifts/${before.id}`} className="block text-base underline">Open box {boxLabel(before)} first</Link>
        ) : gift.retired && '-'}
        {note('after')}
        {loadError && <p role="alert" className="text-sm text-red-400">Gifts not loaded: {loadError}</p>}
      </dd>
      {!gift.retired && (
        <>
          <dt className="text-gray-400">Unlocked</dt>
          <dd>
            <label className="flex items-center gap-2 py-1">
              <input type="checkbox" className="w-6 h-6 shrink-0 accent-violet-600" disabled={busy} checked={gift.unlockedAt !== null} onChange={(e) => save('unlocked', () => adminApi.setUnlocked(gift.id, e.target.checked))} />
              <span className="text-base">Ready to open now</span>
            </label>
            {gift.unlockedAt && !gift.recipient && (
              <p className="text-sm text-amber-300">No recipient, so nobody sees it. Pick a person, or Everyone.</p>
            )}
            {note('unlocked')}
          </dd>
        </>
      )}
      {(gift.openedAt || !gift.retired) && (
        <>
          <dt className="text-gray-400">Opened</dt>
          <dd>
            <div className="flex items-center gap-2">
              <span className="flex-1">
                {gift.openedAt ? <>{formatScanTime(gift.openedAt)}{gift.openedByName && ` by ${gift.openedByName}`}</> : 'Not yet'}
              </span>
              <button
                className="shrink-0 px-3 py-2 rounded-lg bg-gray-700 text-base disabled:opacity-50"
                disabled={busy}
                aria-label={gift.openedAt ? 'Undo opened' : undefined}
                onClick={() => save('opened', () => (gift.openedAt ? adminApi.clearOpened(gift.id) : adminApi.markOpened(gift.id)))}
              >
                {gift.openedAt ? 'Undo' : 'Mark opened'}
              </button>
            </div>
            {note('opened')}
          </dd>
        </>
      )}
    </>
  )
}
