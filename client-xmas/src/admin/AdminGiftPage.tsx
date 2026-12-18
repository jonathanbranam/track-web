import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { adminApi, type Armed, type Gift } from './api'
import GiftDetail from './GiftDetail'
import PickGift from './PickGift'

// What the admin sees on scanning a tag: New present for a blank one, else the gift.
export default function AdminGiftPage({ publicId }: { publicId: string }) {
  // undefined while loading, null for a blank tag
  const [gift, setGift] = useState<Gift | null>()
  const [retired, setRetired] = useState(false)
  const [editing, setEditing] = useState(false)
  // "Scan tag now" from a gift's page, waiting for this scan.
  const [armed, setArmed] = useState<Armed | null>(null)
  const [picking, setPicking] = useState(false)
  // Set when the tag is a hidden clue tag.
  const [place, setPlace] = useState<{ clueId: number; label: string }>()
  const [inGame, setInGame] = useState(false)
  const navigate = useNavigate()
  // Anything but an in-app link is the phone opening a tag.
  const scanned = !useLocation().state?.inApp
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const run = async (action: () => Promise<void>) => {
    setBusy(true)
    setError('')
    try {
      await action()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Request failed')
    } finally {
      setBusy(false)
    }
  }

  const load = () =>
    run(async () => {
      const tag = await adminApi.tag(publicId)
      // A tag that opens has been written (the check read after writing).
      if (scanned) await adminApi.markWritten(publicId)
      // A retired tag does nothing, armed or not.
      setArmed(tag.retired ? null : (await adminApi.armed()).armed)
      setRetired(tag.retired)
      setPlace(tag.place)
      setInGame(!!tag.game)
      setGift(tag.gift)
    })

  useEffect(() => {
    load()
  }, [])

  // A new present opens straight into its form, while it is being wrapped.
  const create = () =>
    run(async () => {
      setGift((await adminApi.createGift(publicId)).gift)
      setEditing(true)
    })

  const linkArmed = (record: Armed) =>
    run(async () => {
      const linked = (await adminApi.linkTag(record.gift.id, publicId, record.oldTag)).gift
      setArmed(null)
      setGift(linked)
    })

  const cancelArmed = () =>
    run(async () => {
      await adminApi.disarm()
      setArmed(null)
    })

  // A tag already on another gift is never moved by a scan.
  const elsewhere = armed && gift && armed.gift.id !== gift.id ? armed : null

  return (
    <div className="p-4 flex flex-col gap-4 max-w-md mx-auto">
      {error && (
        <div role="alert" className="rounded-lg bg-red-900 p-3 flex items-center justify-between gap-3">
          <span>{error}</span>
          <button className="underline" onClick={load}>Reload</button>
        </div>
      )}

      {gift === undefined && !error && <p className="text-gray-400">Loading...</p>}

      {gift === null && retired && (
        <div className="text-center">
          <h1 className="text-xl font-bold">This tag isn't in use</h1>
          <p className="mt-2 text-gray-400">
            Marked "Not using". It can be put back on the <Link to="/tags" className="underline">Tags page</Link>.
          </p>
        </div>
      )}

      {gift === null && place && (
        <div className="text-center">
          <h1 className="text-xl font-bold">Clue tag: {place.label}</h1>
          <p className="mt-2 text-gray-400">
            It is on a place clue, not a present. See <Link to="/clues" className="underline">Clues</Link>.
          </p>
        </div>
      )}

      {gift === null && !retired && inGame && (
        <div className="text-center">
          <h1 className="text-xl font-bold">Finale game tag</h1>
          <p className="mt-2 text-gray-400">It is an item in a finale game, so no present can go on it.</p>
        </div>
      )}

      {gift === null && !place && !retired && !inGame && armed && (
        <div className="flex flex-col gap-3 text-center">
          <h1 className="text-xl font-bold">Link this tag to this gift?</h1>
          <p className="font-mono text-gray-300">Tag {publicId}</p>
          <div className="text-6xl font-mono font-bold tracking-widest">{armed.gift.boxId}</div>
          <p>{armed.gift.note ?? '-'} {armed.gift.recipient && `for ${armed.gift.recipient}`}</p>
          {armed.gift.publicId && (
            <p className="text-amber-300">
              Replaces tag {armed.gift.publicId}, which {armed.oldTag === 'retire' ? 'is retired' : 'goes back to the free pool'}.
            </p>
          )}
          <button className="py-6 rounded-xl bg-green-700 text-2xl font-bold disabled:opacity-50" disabled={busy} onClick={() => linkArmed(armed)}>
            Link
          </button>
          <button className="py-2 rounded-xl bg-gray-700" disabled={busy} onClick={cancelArmed}>Cancel</button>
        </div>
      )}

      {gift === null && !place && !retired && !inGame && !armed && !picking && (
        <>
          <p className="text-gray-400 text-center">Blank tag. Pick a gift or create a new gift?</p>
          <button className="w-full py-8 rounded-xl bg-violet-600 text-2xl font-bold" onClick={() => setPicking(true)}>
            Pick a gift
          </button>
          <button className="w-full py-8 rounded-xl bg-green-700 text-2xl font-bold disabled:opacity-50" disabled={busy} onClick={create}>
            New present
          </button>
        </>
      )}

      {gift === null && !place && !retired && !inGame && !armed && picking && (
        <PickGift publicId={publicId} onLinked={setGift} onCancel={() => setPicking(false)} />
      )}

      {elsewhere && (
        <p role="alert" className="rounded-lg bg-red-900 p-3">
          Not linked to box {elsewhere.gift.boxId}: this tag is already on the gift below.
        </p>
      )}

      {gift && (
        <GiftDetail
          key={gift.id}
          gift={gift}
          startEditing={editing}
          onChange={(next) => {
            setEditing(false)
            // Its tag was replaced or retired: show what this tag is now.
            if (next.publicId !== publicId) return void load()
            setRetired(next.retired)
            setGift(next)
          }}
          onDeleted={() => navigate('/')}
        />
      )}

      <Link to="/" className="text-violet-400 underline text-center">All gifts</Link>
    </div>
  )
}
