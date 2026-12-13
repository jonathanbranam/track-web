import type { Gift, Size } from './api'
import { boxLabel, openAfterChoices, SIZES } from './logic'

interface Common {
  className: string
  disabled?: boolean
  'aria-label'?: string
}

export function SizeSelect({ value, onChange, ...props }: Common & { value: Size | null; onChange: (size: Size | null) => void }) {
  return (
    <select {...props} value={value ?? ''} onChange={(e) => onChange((e.target.value || null) as Size | null)}>
      <option value="">No size</option>
      {SIZES.map((s) => <option key={s} value={s}>{s}</option>)}
    </select>
  )
}

/** The gift to open before this one. `gifts` is undefined while loading. */
export function OpenAfterSelect({ gifts, giftId, value, onChange, disabled, ...props }: Common & {
  gifts: Gift[] | undefined
  giftId?: number
  value: number | null
  onChange: (openAfter: number | null) => void
}) {
  return (
    <select {...props} disabled={disabled || !gifts} value={value ?? ''} onChange={(e) => onChange(e.target.value ? Number(e.target.value) : null)}>
      <option value="">Nothing: open any time</option>
      {openAfterChoices(gifts ?? [], giftId).map((g) => <option key={g.id} value={g.id}>{boxLabel(g)}</option>)}
    </select>
  )
}
