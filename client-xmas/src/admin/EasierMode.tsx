import { useEffect, useState } from 'react'
import { adminApi, type EasierPlayers } from './api'

/** Who the games are made easier for. Each tick is saved at once; the player is not told. */
export default function EasierMode() {
  const [players, setPlayers] = useState<EasierPlayers['players']>()
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    adminApi.easier().then((r) => setPlayers(r.players), (e: Error) => setMessage(e.message))
  }, [])

  const set = async (userId: number, easier: boolean) => {
    setBusy(true)
    setMessage('')
    try {
      setPlayers((await adminApi.setEasier(userId, easier)).players)
    } catch (err) {
      setMessage(`Not saved: ${(err as Error).message}`)
    } finally {
      setBusy(false)
    }
  }

  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="font-semibold mb-2">Easier mode</legend>
      <p className="text-sm text-gray-400">For a ticked player, Rudy never shuffles the board on his own.</p>
      {players?.map((p) => (
        <label key={p.userId} className="flex items-center gap-3 rounded-lg border border-gray-600 bg-gray-800 p-3">
          <input type="checkbox" className="size-5" checked={p.easier} disabled={busy} onChange={(e) => set(p.userId, e.target.checked)} />
          {p.name}
        </label>
      ))}
      {players?.length === 0 && <p className="text-sm text-gray-400">No family members found.</p>}
      {message && <p role="status" className="text-amber-300">{message}</p>}
    </fieldset>
  )
}
