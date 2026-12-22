import { useId } from 'react'
import { splitIds } from './logic'

/**
 * A box for tags with the admin's own IDs. Not a form, so it can sit inside one.
 * The page keeps the text, so it stays after an error.
 */
export default function OwnIds({ value, busy, onChange, onMake }: {
  value: string
  busy: boolean
  onChange: (value: string) => void
  onMake: (ids: string[]) => void
}) {
  const id = useId()
  const ids = splitIds(value)
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id}>Or type your own IDs</label>
      <textarea
        id={id}
        className="w-full rounded-lg bg-gray-800 border border-gray-600 px-3 py-2 font-mono"
        rows={3}
        placeholder="One per line, or separated by spaces or commas"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      <button type="button" className="py-2 rounded-lg bg-green-700 font-semibold disabled:opacity-50" disabled={busy || !ids.length} onClick={() => onMake(ids)}>
        Make these tags
      </button>
    </div>
  )
}
