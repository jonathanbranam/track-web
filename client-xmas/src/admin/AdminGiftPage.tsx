import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { adminApi, type Gift } from './api'
import { confirmDeleteTag } from './deleteTag'
import GiftForm from './GiftForm'
import { changeGiftRetired } from './retireGift'

// What the admin sees on scanning a tag: New present for a blank one, else the gift.
export default function AdminGiftPage({ publicId }: { publicId: string }) {
  // undefined while loading, null for a blank tag
  const [gift, setGift] = useState<Gift | null>()
  const [retired, setRetired] = useState(false)
  const [editing, setEditing] = useState(false)
  const navigate = useNavigate()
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
      setRetired(tag.retired)
      setGift(tag.gift)
    })

  const remove = () =>
    run(async () => {
      if (await confirmDeleteTag(publicId)) navigate('/')
    })

  const setGiftRetired = (current: Gift, next: boolean) =>
    run(async () => {
      const changed = await changeGiftRetired(current, next)
      if (!changed) return
      setEditing(false)
      setRetired(changed.retired)
      setGift(changed)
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

      {gift === null && !retired && (
        <>
          <p className="text-gray-400 text-center">Blank tag</p>
          <button className="w-full py-8 rounded-xl bg-green-700 text-2xl font-bold disabled:opacity-50" disabled={busy} onClick={create}>
            New present
          </button>
        </>
      )}

      {gift && (
        <>
          <div className="text-center">
            <div className="text-gray-400 text-sm">Box ID: write it on the box</div>
            <div className="text-7xl font-mono font-bold tracking-widest">{gift.boxId}</div>
          </div>
          {gift.retired && (
            <p className="text-center text-amber-300">Retired: players don't see it and its tag isn't in use.</p>
          )}
          {editing && !gift.retired ? (
            <GiftForm
              gift={gift}
              onSaved={(next) => {
                setRetired(next.retired)
                setGift(next)
                setEditing(false)
              }}
              onCancel={() => setEditing(false)}
              onDeleted={() => navigate('/')}
            />
          ) : (
            <>
              <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-lg">
                <dt className="text-gray-400">What it is</dt>
                <dd>{gift.note ?? '-'}</dd>
                <dt className="text-gray-400">Paper</dt>
                <dd>{gift.paper ?? '-'}</dd>
                <dt className="text-gray-400">Recipient</dt>
                <dd className={gift.recipient ? '' : 'text-amber-300'}>{gift.recipient ?? 'No recipient yet'}</dd>
              </dl>
              {gift.retired ? (
                <button className="w-full py-3 rounded-xl bg-violet-600 font-semibold disabled:opacity-50" disabled={busy} onClick={() => setGiftRetired(gift, false)}>
                  Un-retire
                </button>
              ) : (
                <>
                  <button className="w-full py-3 rounded-xl bg-violet-600 font-semibold" onClick={() => setEditing(true)}>
                    Edit
                  </button>
                  <button className="w-full py-2 rounded-xl bg-gray-700 disabled:opacity-50" disabled={busy} onClick={() => setGiftRetired(gift, true)}>
                    Retire present
                  </button>
                </>
              )}
              <button className="w-full py-2 rounded-xl border border-red-500 text-red-400 disabled:opacity-50" disabled={busy} onClick={remove}>
                Delete tag and gift
              </button>
            </>
          )}
        </>
      )}

      <Link to="/" className="text-violet-400 underline text-center">All gifts</Link>
    </div>
  )
}
