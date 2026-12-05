import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { recordScan, type ScanResult } from './api'
import BrokenSystem from './BrokenSystem'
import { getSystem, type SystemPage } from './system'
import type { ScanOutcome } from './logic'

const TEXT: Record<ScanOutcome | 'error', { title: string; detail: string }> = {
  saved: { title: 'You found a gift', detail: 'It is on your list.' },
  'not-a-gift': { title: 'Not a gift yet', detail: 'This tag has no gift on it.' },
  'not-in-use': { title: "This tag isn't in use", detail: 'There is no gift on it.' },
  error: { title: 'Scan not saved', detail: 'Something went wrong.' },
}

// What a player sees on scanning a tag. Mounting records the scan, unless the admin is viewing as.
export default function ScanPage({ publicId, viewAs }: { publicId: string; viewAs?: number }) {
  // One request per visit: the ref outlives StrictMode's second effect run.
  const request = useRef<Promise<ScanResult>>(undefined)
  const [result, setResult] = useState<ScanResult>()
  const [failed, setFailed] = useState(false)
  const outcome = failed ? 'error' : result?.outcome
  const [attempt, setAttempt] = useState(0)
  const [system, setSystem] = useState<SystemPage>()

  useEffect(() => {
    let live = true
    request.current ??= recordScan(publicId, viewAs)
    request.current.then(
      (r) => live && setResult(r),
      () => live && setFailed(true)
    )
    return () => {
      live = false
    }
  }, [attempt])

  // A saved scan shows the broken system. Without it, the plain text stands.
  useEffect(() => {
    if (outcome === 'saved' && !result?.place) getSystem().then(setSystem, () => {})
  }, [outcome])

  const retry = () => {
    request.current = undefined
    setResult(undefined)
    setFailed(false)
    setAttempt((n) => n + 1)
  }

  return (
    <div className="p-4 text-center flex flex-col gap-4 items-center">
      {outcome === undefined ? (
        <p className="text-gray-400">Loading...</p>
      ) : result?.place && !failed ? (
        <div>
          <h1 className="text-xl font-bold">You found a clue tag</h1>
          <p className="mt-2 text-gray-400">{result.unlocked ? 'It unlocked something.' : 'Nothing opens yet. It is noted.'}</p>
        </div>
      ) : outcome === 'saved' && system ? (
        <>
          <p className="font-semibold">{TEXT.saved.detail}</p>
          <BrokenSystem page={system} />
        </>
      ) : (
        <div role={outcome === 'error' ? 'alert' : undefined}>
          <h1 className="text-xl font-bold">{TEXT[outcome].title}</h1>
          <p className="mt-2 text-gray-400">{TEXT[outcome].detail}</p>
        </div>
      )}
      {outcome === 'error' && (
        <button className="px-4 py-2 rounded-lg bg-violet-600" onClick={retry}>Try again</button>
      )}
      {result?.unlocked && (
        <Link to="/hunt" className="rounded-xl border-2 border-yellow-300 bg-red-700 px-4 py-3 font-bold">
          A clue is waiting for you. Read it.
        </Link>
      )}
      <Link to="/" className="text-violet-400 underline">My gifts</Link>
    </div>
  )
}
