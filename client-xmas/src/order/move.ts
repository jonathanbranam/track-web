/** The list with the item at `from` moved to `to`. */
export function move<T>(list: T[], from: number, to: number): T[] {
  if (to < 0 || to >= list.length || from === to) return list
  const next = [...list]
  next.splice(to, 0, ...next.splice(from, 1))
  return next
}

/**
 * Where a dragged row would land: `middles` are the rows' middles as the drag
 * began, `at` where the dragged row's middle is now.
 */
export function dropIndex(middles: number[], from: number, at: number): number {
  let to = from
  while (to < middles.length - 1 && at > middles[to + 1]) to++
  while (to > 0 && at < middles[to - 1]) to--
  return to
}
