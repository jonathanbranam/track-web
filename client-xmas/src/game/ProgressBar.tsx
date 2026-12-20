import type { Game } from './api'

function Bar({ label, count, total, percent, color }: { label: string; count: number; total: number; percent: number; color: string }) {
  return (
    <div>
      <div className="flex justify-between text-sm">
        <span>{label}</span>
        <span>{count} of {total} gifts registered</span>
      </div>
      <div className="h-4 rounded-full bg-gray-700 overflow-hidden" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>
        <div className={`h-full ${color}`} style={{ width: `${percent}%` }} />
      </div>
    </div>
  )
}

/** The family's shared progress through the presents, and the player's own. */
export default function ProgressBar({ progress }: { progress: Game['progress'] }) {
  const { found, total, percent, yours } = progress
  return (
    <div className="flex flex-col gap-2">
      <Bar label="Family progress" count={found} total={total} percent={percent} color="bg-green-500" />
      <Bar label="Your progress" count={yours} total={total} percent={total ? Math.floor((100 * yours) / total) : 0} color="bg-sky-400" />
    </div>
  )
}
