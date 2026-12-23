// What a solve puts on the TV, one after the other: the puzzle's repair animation,
// then the repaired system's story screen. Only a solve this screen sees gets
// them, so a reload does not replay, and a start-over arms them again.
import { useEffect, useRef, useState } from 'react'
import type { SystemRow, TvRepair } from './api'

export const REPAIR_MS = 20_000
export const BEAT_MS = 15_000

// `id` is the system row's.
// `held`: a picture or a test has been up while it waited.
export type Item = { key: string; id: string } & ({ kind: 'repair'; repair: TvRepair } | { kind: 'story'; held?: boolean })

export interface Show {
  /** Each system row, and whether it was repaired when last listed. */
  rows: Record<string, boolean>
  /** Every solve with an animation this screen has been told of. */
  seen: string[]
  queue: Item[]
}

const idOf = (r: TvRepair) => `${r.gameId}:${r.symbol}`
const keyOf = (r: TvRepair) => `${idOf(r)}@${r.at}`

/** What was solved before this screen opened is not shown again. */
export const firstShow = (repairs: TvRepair[] = []): Show => ({ rows: {}, seen: repairs.map(keyOf), queue: [] })

/** The state after this answer of the server's, or the same one if nothing changed. With no rows (a picture or a test is up) story screens wait. */
export function advance(show: Show, repairs: TvRepair[] = [], rows?: SystemRow[]): Show {
  const live = new Map(repairs.filter((r) => !r.cut).map((r) => [keyOf(r), r]))
  const fresh = repairs.filter((r) => !show.seen.includes(keyOf(r))).sort((a, b) => a.at.localeCompare(b.at))
  // A skipped or started-over one is dropped, and so is a system back at fault or
  // one the server no longer has a line for. So is a story screen that was held
  // back when something newer is solved: it is not to come before or after that.
  const queue: Item[] = show.queue.flatMap((item): Item[] => {
    if (item.kind === 'repair') return live.has(item.key) ? [item] : []
    if (fresh.length && item.held) return []
    if (!rows) return [item.held ? item : { ...item, held: true }]
    return rows.some((r) => r.id === item.id && r.ok && r.rudy) ? [item] : []
  })
  // A new solve brings its story screen too, also to a screen that has not yet
  // listed the system, having had only a picture.
  const known = { ...show.rows, ...Object.fromEntries(fresh.map((r) => [idOf(r), false])) }
  const repaired = (rows ?? []).filter((r) => r.ok && r.rudy && known[r.id] === false).map((r) => r.id)
  const changed = rows?.some((r) => show.rows[r.id] !== r.ok)
  if (!fresh.length && !changed && queue.length === show.queue.length && queue.every((item, i) => item === show.queue[i])) return show

  for (const id of new Set([...fresh.map(idOf), ...repaired])) {
    const repair = fresh.find((r) => idOf(r) === id)
    if (repair && !repair.cut) queue.push({ kind: 'repair', key: keyOf(repair), id, repair })
    if (repaired.includes(id)) queue.push({ kind: 'story', key: `story:${id}`, id })
  }
  return {
    rows: { ...known, ...Object.fromEntries((rows ?? []).map((r) => [r.id, r.ok])) },
    seen: [...show.seen, ...fresh.map(keyOf)],
    queue,
  }
}

/** What is to be on the screen: the first that can be drawn now. */
export const onScreen = (show: Show, rows?: SystemRow[]) =>
  show.queue.find((item) => item.kind === 'repair' || rows?.some((r) => r.id === item.id && r.ok))

export const without = (show: Show, key: string): Show => ({ ...show, queue: show.queue.filter((item) => item.key !== key) })

/** `hold`: a test is being played. What is already on the screen finishes; nothing else starts. */
export function useShow(repairs?: TvRepair[], rows?: SystemRow[], hold = false) {
  const [state, setState] = useState(() => firstShow(repairs))
  // Worked out while rendering, so the list is not drawn repaired first.
  const next = advance(state, repairs, rows)
  if (next !== state) setState(next)
  // The test screen lists no systems: a story screen under way goes by the last ones.
  const listed = useRef(rows)
  if (rows) listed.current = rows
  const known = rows ?? (hold ? listed.current : undefined)
  const air = useRef<string>(undefined)
  const found = onScreen(next, known)
  const item = hold && found?.key !== air.current ? undefined : found
  air.current = item?.key
  const done = (key: string) => setState((s) => without(s, key))
  const story = item?.kind === 'story' ? item : undefined
  useEffect(() => {
    if (!story) return
    const timer = setTimeout(() => done(story.key), BEAT_MS)
    return () => clearTimeout(timer)
  }, [story?.key])
  return {
    repair: item?.kind === 'repair' ? item : undefined,
    beat: story && known?.find((r) => r.id === story.id),
    done,
  }
}
