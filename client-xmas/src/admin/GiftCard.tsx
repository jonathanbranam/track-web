import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { Gift } from './api'
import GiftForm from './GiftForm'
import { formatScanTime, IN_APP, statusLabel, statusPillClass } from './logic'
import { changeGiftRetired } from './retireGift'

export default function GiftCard({ gift, onSaved, onDeleted }: {
  gift: Gift
  onSaved: (gift: Gift) => void
  onDeleted: (gift: Gift) => void
}) {
  const [editing, setEditing] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const setRetired = async (retired: boolean) => {
    setBusy(true)
    setError('')
    try {
      const next = await changeGiftRetired(gift, retired)
      if (next) {
        setEditing(false)
        onSaved(next)
      }
    } catch (err) {
      setError((err as Error).message)
    }
    setBusy(false)
  }

  return (
    <div className={`rounded-xl bg-gray-800 p-3 ${gift.recipient ? '' : 'border-l-4 border-amber-400'}`}>
      <div className="flex items-baseline justify-between gap-3">
        <Link to={`/gifts/${gift.id}`} className="text-2xl font-mono font-bold tracking-wider underline">{gift.boxId}</Link>
        <span className={`font-semibold ${gift.recipient ? '' : 'text-amber-300'}`}>{gift.recipient ?? 'No recipient'}</span>
      </div>
      {gift.retired && <div className="font-semibold text-amber-300">Retired</div>}
      {gift.openWith.length > 0 && (
        <span className="inline-block rounded-full border border-sky-400 px-2 py-0.5 text-sm font-semibold text-sky-300">
          Linked with {gift.openWith.length}
        </span>
      )}
      <div className="text-gray-300">What it is: {gift.note ?? '-'}</div>
      <div className="text-gray-300">
        Status: <span className={`inline-block rounded-full px-2 py-0.5 text-sm font-semibold ${statusPillClass(gift.status)}`}>{statusLabel(gift.status)}</span>
      </div>
      {gift.notes && <div className="text-gray-400 whitespace-pre-wrap">{gift.notes}</div>}
      {gift.tagLocation && <div className="text-gray-400">Tag location: {gift.tagLocation}</div>}
      <div className="text-gray-300">Paper: {gift.paper ?? '-'}</div>
      <div className="flex items-center justify-between text-sm text-gray-400">
        {gift.publicId ? (
          <Link to={`/g/${gift.publicId}`} state={IN_APP} className="underline py-1">
            Public ID <span className="font-mono">{gift.publicId}</span>
          </Link>
        ) : (
          <span className="py-1">No tag</span>
        )}
        {gift.retired ? (
          <button className="px-4 py-1 rounded-lg bg-gray-700 text-white disabled:opacity-50" disabled={busy} onClick={() => setRetired(false)}>
            Un-retire
          </button>
        ) : !editing && (
          <div className="flex gap-2">
            <button className="px-3 py-1 rounded-lg bg-gray-700 text-white disabled:opacity-50" disabled={busy} onClick={() => setRetired(true)}>
              Retire
            </button>
            <button className="px-4 py-1 rounded-lg bg-violet-600 text-white" onClick={() => setEditing(true)}>
              Edit
            </button>
          </div>
        )}
      </div>
      <div className="text-sm text-gray-400">
        {gift.scans.length === 0
          ? 'Not scanned'
          : gift.scans.map((s, i) => <div key={i}>{s.userName}, {formatScanTime(s.scannedAt)}</div>)}
      </div>
      {error && <p role="alert" className="text-red-400">{error}</p>}
      {editing && !gift.retired && (
        <div className="mt-3">
          <GiftForm
            gift={gift}
            onSaved={(next) => {
              onSaved(next)
              setEditing(false)
            }}
            onCancel={() => setEditing(false)}
            onDeleted={() => onDeleted(gift)}
          />
        </div>
      )}
    </div>
  )
}
