import type { ViewAs } from '../viewAs'
import { useFamily } from './useFamily'

export default function ViewAsPicker({ onPick }: { onPick: (viewAs: ViewAs) => void }) {
  const { family, problem } = useFamily()
  const players = family?.players

  const pick = (value: string) => {
    const player = players?.find((p) => String(p.userId) === value)
    if (player) onPick({ userId: player.userId, name: player.name })
  }

  return (
    <select
      className="ml-auto mr-10 rounded-lg bg-gray-800 border border-gray-600 px-2 py-1 text-sm"
      aria-label="View as"
      value=""
      disabled={!players?.length}
      title={problem ?? undefined}
      onChange={(e) => pick(e.target.value)}
    >
      <option value="">{problem ? (family?.groupFound === false ? 'No "Branams" group' : 'View as unavailable') : 'View as...'}</option>
      {players?.map((p) => (
        <option key={p.userId} value={p.userId}>{p.name}</option>
      ))}
    </select>
  )
}
