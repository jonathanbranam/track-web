import { useEffect, useState } from 'react'
import { adminApi, type Gift, type OldTag } from './api'
import { retireTagWarning } from './logic'
import OldTagChoice from './OldTagChoice'
import PaperField from './PaperField'

// A gift's tag: pick the paper and scan one (or a replacement), or retire it.
export default function TagPanel({ gift, onChange }: { gift: Gift; onChange: (gift: Gift) => void }) {
  const [paper, setPaper] = useState(gift.paper ?? '')
  const [oldTag, setOldTag] = useState<OldTag>('retire')
  const [seconds, setSeconds] = useState(0)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const waiting = seconds > 0

  // The scan opens in another tab, so ask the server until it is done or too late.
  useEffect(() => {
    if (!waiting) return
    const timer = setInterval(async () => {
      try {
        const { armed } = await adminApi.armed()
        if (armed?.gift.id === gift.id) return setSeconds(armed.secondsLeft)
        setSeconds(0)
        onChange((await adminApi.gift(gift.id)).gift)
      } catch (e) {
        setError((e as Error).message)
      }
    }, 1000)
    return () => clearInterval(timer)
  }, [waiting])

  const run = async (action: () => Promise<void>) => {
    setBusy(true)
    setError('')
    try {
      await action()
    } catch (e) {
      setError((e as Error).message)
    }
    setBusy(false)
  }

  const scanNow = () =>
    run(async () => {
      // The paper is saved first: the other tab shows what was saved.
      onChange((await adminApi.setPaper(gift.id, paper.trim() || null)).gift)
      setSeconds((await adminApi.arm(gift.id, oldTag)).armed.secondsLeft)
    })

  const cancel = () =>
    run(async () => {
      await adminApi.disarm()
      setSeconds(0)
    })

  const retireTag = () =>
    run(async () => {
      if (!gift.publicId || !window.confirm(retireTagWarning(gift.publicId))) return
      await adminApi.setRetired(gift.publicId, true)
      onChange((await adminApi.gift(gift.id)).gift)
    })

  return (
    <section aria-label="Tag" className="rounded-xl border border-gray-700 p-3 flex flex-col gap-3">
      <h2 className="font-semibold">{gift.publicId ? 'Replace tag' : 'Link a tag'}</h2>
      {waiting ? (
        <>
          <p role="status" className="text-center text-xl text-amber-300">Touch the phone to the tag now ({seconds}s)</p>
          <button className="py-2 rounded-xl bg-gray-700" disabled={busy} onClick={cancel}>Cancel</button>
        </>
      ) : (
        <>
          <PaperField paper={paper} onChange={setPaper} />
          {gift.publicId && <OldTagChoice publicId={gift.publicId} value={oldTag} onChange={setOldTag} />}
          <button className="py-4 rounded-xl bg-green-700 text-xl font-bold disabled:opacity-50" disabled={busy} onClick={scanNow}>
            Scan tag now
          </button>
          {gift.publicId && (
            <button className="py-2 rounded-xl border border-red-500 text-red-400 disabled:opacity-50" disabled={busy} onClick={retireTag}>
              Retire tag only
            </button>
          )}
        </>
      )}
      {error && <p role="alert" className="text-red-400">{error}</p>}
    </section>
  )
}
