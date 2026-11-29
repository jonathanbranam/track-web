import { Link } from 'react-router-dom'
import type { Gift } from './api'
import { formatScanTime } from './logic'

export default function GiftCard({ gift }: { gift: Gift }) {
  return (
    <div className="rounded-xl bg-gray-800 p-3">
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-2xl font-mono font-bold tracking-wider">{gift.boxId}</span>
        <span className="font-semibold">{gift.recipient ?? 'No recipient'}</span>
      </div>
      {gift.note && <div className="text-gray-300">{gift.note}</div>}
      <div className="flex items-center justify-between text-sm text-gray-400">
        <span>Public ID <span className="font-mono">{gift.publicId}</span></span>
        <Link to={`/g/${gift.publicId}`} className="text-violet-400 underline py-1">Reassign</Link>
      </div>
      <div className="text-sm text-gray-400">
        {gift.scans.length === 0
          ? 'Not scanned'
          : gift.scans.map((s, i) => <div key={i}>{s.userName}, {formatScanTime(s.scannedAt)}</div>)}
      </div>
    </div>
  )
}
