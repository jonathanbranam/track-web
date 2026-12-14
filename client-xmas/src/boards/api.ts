export interface Board {
  released: number
  players: { name: string; solved: number; firsts: number; fewest: number }[]
}

export interface Boards {
  words: Board
  connections: Board
  overall: { name: string; games: number; gifts: number }[]
}

export async function getBoards(viewAs?: number): Promise<Boards> {
  const res = await fetch(`/api/xmas/boards${viewAs === undefined ? '' : `?viewAs=${viewAs}`}`, { credentials: 'include' })
  if (!res.ok) throw new Error(`Request failed (${res.status})`)
  return (await res.json()) as Boards
}
