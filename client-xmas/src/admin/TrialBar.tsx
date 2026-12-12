/** Marks a trial game, and starts it over. */
export default function TrialBar({ onRestart }: { onRestart?: () => void }) {
  return (
    <div role="note" className="flex items-center justify-between gap-3 rounded-lg bg-amber-400 px-3 py-2 text-sm text-gray-900">
      <span>
        <strong>Trial.</strong> Nothing is saved.
      </span>
      <button className="shrink-0 underline" onClick={onRestart}>Start over</button>
    </div>
  )
}
