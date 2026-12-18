export interface ClueAnswer {
  result: 'early' | 'right' | 'wrong'
  /** Who says it; absent when it is too early. */
  speaker?: string
  message: string
}

/** Open a clue. Null when there is nothing at that ID. */
export async function openClue(publicId: string, viewAs?: number): Promise<ClueAnswer | null> {
  const query = viewAs === undefined ? '' : `?viewAs=${viewAs}`
  const res = await fetch(`/api/xmas/clue-tags/${encodeURIComponent(publicId)}${query}`, { method: 'POST', credentials: 'include' })
  if (res.status === 404) return null
  if (!res.ok) throw new Error(`Request failed (${res.status})`)
  return (await res.json()) as ClueAnswer
}
