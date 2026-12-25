import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { beginTogether } from './api'

/** On a present's page. `warned`: another has to be opened first, so it asks once. */
export default function BeginTogether({ boxId, warned, viewAs }: { boxId: string; warned: boolean; viewAs?: number }) {
  const navigate = useNavigate()
  const [asking, setAsking] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const button = 'w-full rounded-lg py-3 font-semibold disabled:opacity-50'

  const begin = async () => {
    setBusy(true)
    setError('')
    try {
      await beginTogether(boxId, viewAs)
      navigate('/together')
    } catch (e) {
      setError((e as Error).message)
      setAsking(false)
      setBusy(false)
    }
  }

  return (
    <>
      {error && <p role="alert" className="text-center text-red-400">{error}</p>}
      {asking ? (
        <div role="group" aria-label="Confirm opening together" className="flex flex-col gap-2">
          <p className="text-center font-semibold">Another present should be opened first. Begin anyway?</p>
          <button className={`${button} bg-red-700 text-white`} disabled={busy} onClick={begin}>Begin anyway</button>
          <button className={`${button} bg-gray-700`} disabled={busy} onClick={() => setAsking(false)}>Not yet</button>
        </div>
      ) : (
        <button className={`${button} bg-red-700 text-lg text-white`} disabled={busy} onClick={() => (warned ? setAsking(true) : begin())}>
          Begin opening together
        </button>
      )}
    </>
  )
}
