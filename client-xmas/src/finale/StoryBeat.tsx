// A story screen on the TV: a system has just been repaired, ELF says what that
// gave and Rudy replies. Only a repair seen by this screen gets one, so a reload
// does no harm, and it only covers the screen: the game goes on behind it.
import { useEffect, useState } from 'react'
import type { SystemRow } from './api'

export const BEAT_MS = 15_000

/**
 * The repaired system whose story is to be on the screen, or none. One after the
 * other. With no rows (a picture or a test is up) the queue waits.
 */
export function useStoryBeat(rows?: SystemRow[]) {
  const [state, setState] = useState<{ known: Record<string, boolean>; queue: string[] }>({ known: {}, queue: [] })
  const head = state.queue[0]
  const row = rows?.find((r) => r.id === head && r.ok)
  // Worked out while rendering, so the list is not drawn repaired first.
  if (rows && (rows.some((r) => state.known[r.id] !== r.ok) || (head && !row))) {
    const known = { ...state.known }
    // Started over, a system is at fault again and its story is dropped.
    const queue = state.queue.filter((id) => rows.some((r) => r.id === id && r.ok))
    for (const r of rows) {
      if (r.ok && r.rudy && known[r.id] === false) queue.push(r.id)
      known[r.id] = r.ok
    }
    setState({ known, queue })
  }
  useEffect(() => {
    if (!row) return
    const timer = setTimeout(() => setState((s) => ({ ...s, queue: s.queue.slice(1) })), BEAT_MS)
    return () => clearTimeout(timer)
  }, [row?.id])
  return row
}

export default function StoryBeat({ row, elfName }: { row: SystemRow; elfName: string }) {
  return (
    <div className="tv-beat" role="status">
      <p className="tv-beat-system">{row.name}: OK</p>
      {row.gives && (
        <p className="tv-beat-elf">
          {elfName}: {row.gives}
        </p>
      )}
      <p className={row.gives ? 'tv-beat-rudy tv-beat-reply' : 'tv-beat-rudy'}>RUDY: {row.rudy}</p>
    </div>
  )
}
