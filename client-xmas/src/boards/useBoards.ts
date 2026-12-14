import { useEffect, useState } from 'react'
import { getBoards, type Boards } from './api'

/** The leaderboards, or undefined while loading or if they can't be had: the page stands without them. */
export function useBoards(viewAs?: number) {
  const [boards, setBoards] = useState<Boards>()
  useEffect(() => {
    getBoards(viewAs).then(setBoards, () => {})
  }, [])
  return boards
}
