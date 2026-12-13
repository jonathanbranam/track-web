import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

// Present opening: type the ID written on a box to look the present up.
export default function OpenBoxForm() {
  const [boxId, setBoxId] = useState('')
  const navigate = useNavigate()
  const id = boxId.replace(/\s/g, '')

  return (
    <form
      className="flex flex-col gap-2 rounded-xl border-2 border-yellow-300 p-3"
      onSubmit={(e) => {
        e.preventDefault()
        if (id) navigate(`/present/${encodeURIComponent(id)}`)
      }}
    >
      <label htmlFor="box-id" className="font-semibold">Open a present: type its box ID</label>
      <div className="flex gap-2">
        <input
          id="box-id"
          className="min-w-0 flex-1 rounded-lg bg-gray-800 border border-gray-600 px-3 py-2 font-mono uppercase"
          maxLength={10}
          autoComplete="off"
          autoCapitalize="characters"
          autoCorrect="off"
          spellCheck={false}
          value={boxId}
          onChange={(e) => setBoxId(e.target.value)}
        />
        <button className="shrink-0 rounded-lg bg-green-700 px-4 py-2 font-semibold disabled:opacity-50" disabled={!id}>
          Find
        </button>
      </div>
      <p className="text-sm text-gray-400">Or scan the tag on the present.</p>
    </form>
  )
}
