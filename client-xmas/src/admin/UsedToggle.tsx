/** The family-wide "used" mark on a clue: players see it under Used clues. */
export default function UsedToggle({ used, onToggle }: { used: boolean; onToggle: (used: boolean) => void }) {
  return (
    <div className="flex items-center justify-between gap-2 text-sm">
      <span className={used ? 'text-amber-300' : 'text-gray-400'}>{used ? 'Clue used' : 'Clue not used'}</span>
      <button type="button" className="rounded-lg bg-gray-700 px-3 py-2" onClick={() => onToggle(!used)}>
        {used ? 'Mark not used' : 'Mark used'}
      </button>
    </div>
  )
}
