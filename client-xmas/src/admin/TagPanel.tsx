import { useEffect, useState } from 'react'
import { adminApi, type Gift, type OldTag } from './api'
import { parseTagInput, retireTagWarning } from './logic'
import OldTagChoice from './OldTagChoice'

// A gift's tag: scan one (or a replacement), or retire it.
export default function TagPanel({ gift, onChange }: { gift: Gift; onChange: (gift: Gift) => void }) {
  const [oldTag, setOldTag] = useState<OldTag>('retire')
  // A gift with a tag shows its tag block only when the admin opens it.
  const [open, setOpen] = useState(!gift.publicId)
  const [seconds, setSeconds] = useState(0)
  const [typed, setTyped] = useState('')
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
      setSeconds((await adminApi.arm(gift.id, oldTag)).armed.secondsLeft)
    })

  // Typed instead of scanned: the same server path as the scan, so the same rules.
  const linkTyped = (e: React.FormEvent) => {
    e.preventDefault()
    const publicId = parseTagInput(typed)
    if (!publicId) return setError('Type a tag ID or its https://xmas.branam.us/g/ link')
    return run(async () => {
      onChange((await adminApi.linkTag(gift.id, publicId, oldTag)).gift)
      setTyped('')
    })
  }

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

  // A tagged gift shows one "Replace tag" button; tapping it opens the block, and the same button closes it.
  const toggle = (
    <button
      className="py-2 rounded-xl border border-gray-600"
      aria-expanded={open}
      aria-controls="tag-panel"
      onClick={() => setOpen(!open)}
    >
      Replace tag
    </button>
  )
  if (gift.publicId && !open) return toggle

  return (
    <section id="tag-panel" aria-label="Tag" className="rounded-xl border border-gray-700 p-3 flex flex-col gap-3">
      {gift.publicId ? toggle : <h2 className="font-semibold">Link a tag</h2>}
      {waiting ? (
        <>
          <p role="status" className="text-center text-xl text-amber-300">Touch the phone to the tag now ({seconds}s)</p>
          <button className="py-2 rounded-xl bg-gray-700" disabled={busy} onClick={cancel}>Cancel</button>
        </>
      ) : (
        <>
          {gift.publicId && <OldTagChoice publicId={gift.publicId} value={oldTag} onChange={setOldTag} />}
          <button className="py-4 rounded-xl bg-green-700 text-xl font-bold disabled:opacity-50" disabled={busy} onClick={scanNow}>
            Scan tag now
          </button>
          <form className="flex gap-2" onSubmit={linkTyped}>
            <input
              className="min-w-0 flex-1 rounded-xl bg-gray-800 border border-gray-600 px-3 py-2 font-mono"
              aria-label="Tag ID"
              placeholder="Tag ID, e.g. djxa"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
            />
            <button className="px-4 py-2 rounded-xl bg-green-700 font-semibold disabled:opacity-50" disabled={busy || !typed.trim()}>
              Link
            </button>
          </form>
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
