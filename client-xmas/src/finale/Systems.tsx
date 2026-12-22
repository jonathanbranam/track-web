import { useEffect, useState } from 'react'
import type { SystemRow } from './api'
import { useFit } from './RoundViews'

/** How long a repair takes to watch. */
const REPAIR_MS = 3_500

// How each system stood when last shown, kept while screens come and go, so that
// only a change seen here plays the repair: a reload shows things as they are.
const known = new Map<string, boolean>()

/**
 * The machine's systems: FAULT until repaired, then OK and what it gave. On the
 * TV the list shrinks to fit rather than cut a clue off. `cards`: the puzzle
 * cards are on the screen too, so what theirs gave is not said twice.
 */
export default function Systems({ rows, tv, cards }: { rows: SystemRow[]; tv?: boolean; cards?: boolean }) {
  const fit = useFit()
  const [repairing, setRepairing] = useState<string[]>([])
  const seen = rows.map((r) => `${r.id}=${r.ok}`).join()
  useEffect(() => {
    const fresh = rows.filter((r) => r.ok && known.get(r.id) === false).map((r) => r.id)
    for (const r of rows) known.set(r.id, r.ok)
    if (fresh.length) setRepairing((now) => [...now, ...fresh])
  }, [seen])
  useEffect(() => {
    if (!repairing.length) return
    const timer = setTimeout(() => setRepairing([]), REPAIR_MS)
    return () => clearTimeout(timer)
  }, [repairing])
  const list = (
    <ul className={`systems ${tv ? 'systems-tv' : 'systems-phone'}`} aria-label="Systems">
      {rows.map((r) => {
        const busy = r.ok && repairing.includes(r.id)
        return (
          <li key={r.id} className={busy ? 'system-repair' : r.ok ? 'system-ok' : r.locked ? 'system-locked' : 'system-fault'}>
            <span className="system-line">
              <span className="system-name">{r.name}</span>
              <span className="system-state" role="status">{busy ? 'REPAIRING...' : r.ok ? 'OK' : r.locked ? 'NOT OPEN' : 'FAULT'}</span>
            </span>
            {r.ok && !busy && r.gives && !(cards && r.onCard) && <span className="system-gives">{r.gives}</span>}
          </li>
        )
      })}
    </ul>
  )
  return tv ? <div className="systems-box" ref={fit}>{list}</div> : list
}
