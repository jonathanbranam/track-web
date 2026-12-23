import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { recordScan, type ScanResult } from './api'
import { GiftLinks, SavedGift, ScannedClue } from './GiftView'
import PresentPage from './PresentPage'
import { getSystem, type SystemPage } from './system'
import { useUnlockedPresent } from './useUnlockedPresent'
import type { ScanOutcome } from './logic'
import { CLUE_SEEN } from '../words/NewBanner'

const TEXT: Record<ScanOutcome | 'error', { title: string; detail: string }> = {
  saved: { title: 'You registered a gift', detail: 'It is on your list.' },
  'not-a-gift': { title: 'Not a gift yet', detail: 'There is no gift on it.' },
  'not-in-use': { title: "This present isn't in use", detail: 'There is no gift on it.' },
  idle: { title: 'There is nothing here right now', detail: '' },
  error: { title: 'Not registered', detail: 'Something went wrong. Try again.' },
}

const UNKNOWN = { title: 'Nothing has that code', detail: 'Check it and try again.' }

// What a player sees on scanning a tag, or on typing the box ID of a present with
// no tag. Mounting records the scan, unless the admin is viewing as.
export default function ScanPage({ scanKey, viewAs }: { scanKey: { publicId: string } | { boxId: string }; viewAs?: number }) {
  // One request per visit: the ref outlives StrictMode's second effect run.
  const request = useRef<Promise<ScanResult>>(undefined)
  const [result, setResult] = useState<ScanResult>()
  const [failed, setFailed] = useState(false)
  const outcome = failed ? 'error' : result?.outcome
  const [attempt, setAttempt] = useState(0)
  const [system, setSystem] = useState<SystemPage>()

  useEffect(() => {
    let live = true
    request.current ??= recordScan(scanKey, viewAs)
    request.current.then(
      (r) => {
        if (!live) return
        setResult(r)
        // The server marked it seen: the new-clue banner counts again.
        if (r.clue && viewAs === undefined) window.dispatchEvent(new Event(CLUE_SEEN))
      },
      () => live && setFailed(true)
    )
    return () => {
      live = false
    }
  }, [attempt])

  // A present unlocked early shows its present page, once the scan is saved,
  // unless the scan brought its clue's message: the banner leads to the present then.
  const gift = outcome === 'saved' && !result?.place && !result?.clue
  const unlocked = useUnlockedPresent(gift ? scanKey : null, viewAs)

  // Any other saved scan shows the broken system. Without it, the plain text stands.
  useEffect(() => {
    if (gift) getSystem().then(setSystem, () => {})
  }, [gift])

  const retry = () => {
    request.current = undefined
    setResult(undefined)
    setFailed(false)
    setAttempt((n) => n + 1)
  }

  if (gift && unlocked === undefined) return <p className="p-4 text-center text-gray-400">Loading...</p>
  if (gift && unlocked) return <PresentPage presentKey={scanKey} viewAs={viewAs} />

  // A box ID no longer good for this player answers as an unknown code does.
  const text = outcome && ('boxId' in scanKey && outcome === 'not-a-gift' ? UNKNOWN : TEXT[outcome])

  return (
    <div className="p-4 text-center flex flex-col gap-4 items-center">
      {outcome === undefined || !text ? (
        <p className="text-gray-400">Loading...</p>
      ) : result?.place && !failed ? (
        <div>
          <h1 className="text-xl font-bold">You found a hidden clue</h1>
          <p className="mt-2 text-gray-400">{result.unlocked ? 'It unlocked something.' : 'Nothing opens yet. It is noted.'}</p>
        </div>
      ) : outcome === 'saved' && result?.clue ? (
        <ScannedClue clue={result.clue} />
      ) : outcome === 'saved' && system ? (
        <SavedGift system={system} />
      ) : (
        <div role={outcome === 'error' ? 'alert' : undefined}>
          <h1 className="text-xl font-bold">{text.title}</h1>
          <p className="mt-2 text-gray-400">{text.detail}</p>
        </div>
      )}
      {outcome === 'error' && (
        <button className="px-4 py-2 rounded-lg bg-violet-600" onClick={retry}>Try again</button>
      )}
      <GiftLinks unlocked={result?.unlocked && !result.clue} />
    </div>
  )
}
