import type { Game } from './api'

/** The family's shared progress through the presents. */
export default function ProgressBar({ progress }: { progress: Game['progress'] }) {
  const { found, total, percent, started } = progress
  return (
    <div>
      <div className="flex justify-between text-sm">
        <span>Family progress</span>
        <span>{found} of {total} gifts under the tree found</span>
      </div>
      <div className="h-4 rounded-full bg-gray-700 overflow-hidden" role="progressbar" aria-label="Family progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>
        <div className="h-full bg-green-500" style={{ width: `${percent}%` }} />
      </div>
      <div className="text-sm text-gray-400">
        {started ? 'The puzzle has started.' : `The puzzle starts at ${progress.startPercent}% of gifts under the tree found.`}
      </div>
    </div>
  )
}
