/** `day` and `grids`: the daily games that open it. */
export type Decoder = { open: false } | { open: true; cards: string; day: string; grids: number[] }

async function getJson<T>(path: string, viewAs?: number): Promise<T> {
  const query = viewAs === undefined ? '' : `?viewAs=${viewAs}`
  const res = await fetch(`/api/xmas/${path}${query}`, { credentials: 'include' })
  if (!res.ok) throw new Error(`Request failed (${res.status})`)
  return (await res.json()) as T
}

export const getDecoder = (viewAs?: number) => getJson<Decoder>('decoder', viewAs)

/** One card's letter, asked for when that card is first seen. */
export const getLetter = async (card: number, viewAs?: number) => (await getJson<{ letter: string }>(`decoder/${card}`, viewAs)).letter
