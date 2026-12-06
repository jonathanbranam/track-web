import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { openGift } from './api'
import { GiftLinks, SavedGift } from './GiftView'
import { getSystem, type SystemPage } from './system'

// A gift opened from My gifts: the view a scan shows, with nothing recorded.
export default function FoundGiftPage({ viewAs }: { viewAs?: number }) {
  const { ref = '' } = useParams()
  const [gift, setGift] = useState<{ unlocked: boolean } | null>()
  const [system, setSystem] = useState<SystemPage | null>()
  const [error, setError] = useState('')

  useEffect(() => {
    openGift(ref, viewAs).then(setGift, (e: Error) => setError(e.message))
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
