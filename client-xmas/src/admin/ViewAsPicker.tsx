import { useEffect, useState } from 'react'
import type { ViewAs } from '../viewAs'
import { adminApi, type Player } from './api'

export default function ViewAsPicker({ onPick }: { onPick: (viewAs: ViewAs) => void }) {
  const [players, setPlayers] = useState<Player[]>()
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    adminApi.players().then((r) => setPlayers(r.players), () => setFailed(true))
  }, [])

  const pick = (value: string) => {
    const player = players?.find((p) => String(p.userId) === value)
    if (player?.userId != null) onPick({ userId: player.userId, name: player.name })
  }

  return (
    <select
      className="ml-auto mr-10 rounded-lg bg-gray-800 border border-gray-600 px-2 py-1 text-sm"
      aria-label="View as"
      value=""
      disabled={!players}
      onChange={(e) => pick(e.target.value)}
    >
      <option value="">{failed ? 'View as unavailable' : 'View as...'}</option>
      {players?.map((p) => (
        <option key={p.name} value={p.userId ?? p.name} disabled={p.userId === null}>
          {p.name}{p.userId === null ? ' (no account)' : ''}
        </option>
      ))}
    </select>
  )
}
