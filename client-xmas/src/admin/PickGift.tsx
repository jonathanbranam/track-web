import { useEffect, useState } from 'react'
import { adminApi, type Gift, type OldTag } from './api'
import { ALL_GIFTS, familyNames, filterGifts, personChoices, pickOrder, statusLabel } from './logic'
import OldTagChoice from './OldTagChoice'
import PaperField, { field } from './PaperField'
import { useFamily } from './useFamily'

// Tag first: choose the gift this tag goes on, then its paper.
export default function PickGift({ publicId, onLinked, onCancel }: {
  publicId: string
  onLinked: (gift: Gift) => void
  onCancel: () => void
}) {
  const [gifts, setGifts] = useState<Gift[]>()
  const [person, setPerson] = useState(ALL_GIFTS)
  const [picked, setPicked] = useState<Gift>()
  const [paper, setPaper] = useState('')
  const [oldTag, setOldTag] = useState<OldTag>('retire')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const { family } = useFamily()

  useEffect(() => {
    adminApi.gifts().then((r) => setGifts(r.gifts), (e: Error) => setError(e.message))
  }, [])

  const pick = (gift: Gift) => {
    setPicked(gift)
    setPaper(gift.paper ?? '')
  }

  const link = async () => {
    if (!picked) return
    setBusy(true)
    setError('')
    try {
      await adminApi.setPaper(picked.id, paper.trim() || null)
      onLinked((await adminApi.linkTag(picked.id, publicId, oldTag)).gift)
    } catch (e) {
      setError((e as Error).message)
      setBusy(false)
    }
  }

  if (picked) {
    return (
      <div className="flex flex-col gap-3">
        <div className="text-center">
          <div className="text-gray-400 text-sm">Box ID</div>
          <div className="text-6xl font-mono font-bold tracking-widest">{picked.boxId}</div>
          <div>{picked.note ?? '-'} {picked.recipient && `for ${picked.recipient}`}</div>
        </div>
        <PaperField paper={paper} onChange={setPaper} />
        {picked.publicId && <OldTagChoice publicId={picked.publicId} value={oldTag} onChange={setOldTag} />}
        {error && <p role="alert" className="text-red-400">{error}</p>}
        <button className="py-4 rounded-xl bg-green-700 text-xl font-bold disabled:opacity-50" disabled={busy} onClick={link}>
          Link this tag
        </button>
        <button className="py-2 rounded-xl bg-gray-700" onClick={() => setPicked(undefined)}>Back</button>
      </div>
    )
  }

  const recipients = family?.recipients ?? familyNames(family)
  const shown = gifts && pickOrder(filterGifts(gifts, person, ''))

  return (
    <div className="flex flex-col gap-2">
      <select className={field} aria-label="Recipient" value={person} onChange={(e) => setPerson(e.target.value)}>
        <option value={ALL_GIFTS}>Everyone</option>
        {personChoices(recipients, gifts?.map((g) => g.recipient) ?? []).map((name) => <option key={name} value={name}>{name}</option>)}
      </select>
      {error && <p role="alert" className="text-red-400">{error}</p>}
      {!gifts && !error && <p className="text-gray-400">Loading...</p>}
      {shown?.length === 0 && <p className="text-gray-400">No gifts.</p>}
      {shown?.map((gift) => (
        <button key={gift.id} className="rounded-xl bg-gray-800 p-3 text-left" onClick={() => pick(gift)}>
          <div className="flex justify-between gap-3">
            <span className="font-mono font-bold text-lg">{gift.boxId}</span>
            <span>{gift.recipient ?? 'No recipient'}</span>
          </div>
          <div className="text-gray-300">{gift.note ?? '-'}</div>
          <div className="text-sm text-gray-400">
            {statusLabel(gift.status)}
            {gift.publicId && <span className="text-amber-300">, has a tag</span>}
          </div>
        </button>
      ))}
      <button className="py-2 rounded-xl bg-gray-700" onClick={onCancel}>Back</button>
    </div>
  )
}
