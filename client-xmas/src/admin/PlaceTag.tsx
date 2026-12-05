import { useEffect, useState } from 'react'
import { adminApi, type AdminClue } from './api'

// On a blank tag: hide it for a place clue that has no tag yet.
export default function PlaceTag({ publicId, onLinked }: { publicId: string; onLinked: () => void }) {
  const [clues, setClues] = useState<AdminClue[]>([])
  const [error, setError] = useState('')

  useEffect(() => {
    adminApi.game().then((r) => setClues(r.clues.filter((c) => c.kind === 'place' && !c.publicId)), () => {})
  }, [])

  const link = async (clue: AdminClue) => {
    if (!window.confirm(`Make this the clue tag for "${clue.label}"?`)) return
    try {
      await adminApi.clueTag(clue.id, publicId)
      onLinked()
    } catch (e) {
      setError((e as Error).message)
    }
  }

  return (
    <>
      {error && <p role="alert" className="text-red-400">{error}</p>}
      {clues.map((clue) => (
        <button key={clue.id} className="w-full py-3 rounded-xl bg-gray-700" onClick={() => link(clue)}>
          Clue tag for: {clue.label}
        </button>
      ))}
    </>
  )
}
