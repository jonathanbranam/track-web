import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { openGift } from './api'
import { GiftLinks, SavedGift } from './GiftView'
import PresentPage from './PresentPage'
import { getSystem, type SystemPage } from './system'
import { usePhase } from './usePhase'

// A gift opened from My gifts: its present page during present opening, else the
// view a scan shows. Nothing is recorded by either.
export default function FoundGiftPage({ viewAs }: { viewAs?: number }) {
  const { ref = '' } = useParams()
  const phase = usePhase(viewAs)
  if (!phase) return <p className="p-4 text-center text-gray-400">Loading...</p>
  const scanView = <ScanView giftRef={ref} viewAs={viewAs} />
  return phase.opening ? <PresentPage presentKey={{ ref }} viewAs={viewAs} otherwise={scanView} /> : scanView
}

function ScanView({ giftRef, viewAs }: { giftRef: string; viewAs?: number }) {
  const [gift, setGift] = useState<{ unlocked: boolean } | null>()
  const [system, setSystem] = useState<SystemPage | null>()
  const [error, setError] = useState('')

  useEffect(() => {
    openGift(giftRef, viewAs).then(setGift, (e: Error) => setError(e.message))
    // As on a scan, the page still stands without the broken system.
    getSystem().then(setSystem, () => setSystem(null))
  }, [])

  return (
    <div className="p-4 text-center flex flex-col gap-4 items-center">
      {error ? (
        <p role="alert" className="text-red-400">{error}</p>
      ) : gift === null ? (
        <p>That gift is not on your list.</p>
      ) : !gift || system === undefined ? (
        <p className="text-gray-400">Loading...</p>
      ) : system ? (
        <SavedGift system={system} />
      ) : (
        <p className="font-semibold">It is on your list.</p>
      )}
      <GiftLinks unlocked={gift?.unlocked} />
    </div>
  )
}
