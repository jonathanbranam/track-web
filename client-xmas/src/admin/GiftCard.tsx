import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { Gift } from './api'
import GiftForm from './GiftForm'
import { formatScanTime } from './logic'

export default function GiftCard({ gift, onSaved, onDeleted }: {
  gift: Gift
  onSaved: (gift: Gift) => void
  onDeleted: (gift: Gift) => void
}) {
  const [editing, setEditing] = useState(false)

  return (
    <div className={`rounded-xl bg-gray-800 p-3 ${gift.recipient ? '' : 'border-l-4 border-amber-400'}`}>
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-2xl font-mono font-bold tracking-wider">{gift.boxId}</span>
        <span className={`font-semibold ${gift.recipient ? '' : 'text-amber-300'}`}>{gift.recipient ?? 'No recipient'}</span>
      </div>
      <div className="text-gray-300">What it is: {gift.note ?? '-'}</div>
      <div className="text-gray-300">Paper: {gift.paper ?? '-'}</div>
      <div className="flex items-center justify-between text-sm text-gray-400">
        <Link to={`/g/${gift.publicId}`} className="underline py-1">
          Public ID <span className="font-mono">{gift.publicId}</span>
        </Link>
        {!editing && (
          <button className="px-4 py-1 rounded-lg bg-violet-600 text-white" onClick={() => setEditing(true)}>
            Edit
          </button>
        )}
      </div>
      <div className="text-sm text-gray-400">
        {gift.scans.length === 0
          ? 'Not scanned'
          : gift.scans.map((s, i) => <div key={i}>{s.userName}, {formatScanTime(s.scannedAt)}</div>)}
      </div>
      {editing && (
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
