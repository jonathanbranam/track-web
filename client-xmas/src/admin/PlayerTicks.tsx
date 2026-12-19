import { useEffect, useState } from 'react'

export interface TickedPlayer {
  userId: number
  name: string
  ticked: boolean
}

interface Props {
  title: string
  detail: string
  load: () => Promise<TickedPlayer[]>
  save: (userId: number, ticked: boolean) => Promise<TickedPlayer[]>
}

/** A setting ticked per family member. Each tick is saved at once; the player is not told. */
export default function PlayerTicks({ title, detail, load, save }: Props) {
  const [players, setPlayers] = useState<TickedPlayer[]>()
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    load().then(setPlayers, (e: Error) => setMessage(e.message))
  }, [])

  const set = async (userId: number, ticked: boolean) => {
    setBusy(true)
    setMessage('')
    try {
      setPlayers(await save(userId, ticked))
    } catch (err) {
      setMessage(`Not saved: ${(err as Error).message}`)
    } finally {
      setBusy(false)
    }
  }

  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="font-semibold mb-2">{title}</legend>
      <p className="text-sm text-gray-400">{detail}</p>
      {players?.map((p) => (
        <label key={p.userId} className="flex items-center gap-3 rounded-lg border border-gray-600 bg-gray-800 p-3">
          <input type="checkbox" className="size-5" checked={p.ticked} disabled={busy} onChange={(e) => set(p.userId, e.target.checked)} />
          {p.name}
        </label>
      ))}
      {players?.length === 0 && <p className="text-sm text-gray-400">No family members found.</p>}
      {message && <p role="status" className="text-amber-300">{message}</p>}
    </fieldset>
  )
}
