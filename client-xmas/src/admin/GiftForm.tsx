import { useEffect, useState } from 'react'
import { adminApi, ApiError, type BoxIdCheck, type Gift, type GiftChanges, type Size } from './api'
import { confirmDeleteGift } from './deleteTag'
import { changeBoxIdQuestion, familyNames, giftChanges, parseTagInput, similarWarning, STATUSES, type Status } from './logic'
import { OpenAfterSelect, SizeSelect } from './OpeningSelects'
import PaperField, { field } from './PaperField'
import { changeGiftRetired } from './retireGift'
import { useFamily } from './useFamily'

// The one form for a gift, saved together. With no gift it creates one with no tag
// (wrapping paper is set later).
export default function GiftForm({ gift, withTag, onSaved, onCancel, onDeleted }: {
  gift?: Gift
  /** New gift only: offer an optional Tag field, validated before anything is created. */
  withTag?: boolean
  onSaved: (gift: Gift) => void
  onCancel: () => void
  onDeleted?: () => void
}) {
  const [note, setNote] = useState(gift?.note ?? '')
  const [paper, setPaper] = useState(gift?.paper ?? '')
  const [recipient, setRecipient] = useState(gift?.recipient ?? null)
  const [status, setStatus] = useState<Status>(gift?.status ?? 'not_purchased')
  const [notes, setNotes] = useState(gift?.notes ?? '')
  const [size, setSize] = useState<Size | null>(gift?.size ?? null)
  const [openAfter, setOpenAfter] = useState(gift?.openAfter ?? null)
  const [gifts, setGifts] = useState<Gift[]>()
  const [giftsError, setGiftsError] = useState('')
  const [tagInput, setTagInput] = useState('')
  const [boxId, setBoxId] = useState(gift?.boxId ?? '')
  const [boxRules, setBoxRules] = useState<BoxIdCheck>()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const { family, problem } = useFamily()
  // A recipient saved earlier stays offered even if they are no longer listed.
  const names = [...(family?.recipients ?? familyNames(family))]
  if (gift?.recipient && !names.includes(gift.recipient)) names.push(gift.recipient)

  useEffect(() => {
    adminApi.gifts().then((r) => setGifts(r.gifts), (e: Error) => setGiftsError(e.message))
    // Only the hint under Box ID: the server checks what is saved.
    adminApi.checkBoxId().then(setBoxRules, () => undefined)
  }, [])

  // Creates the gift, asking first when its box ID is easy to misread. Null when the answer is no.
  const create = async (changes: GiftChanges): Promise<Gift | null> => {
    try {
      return (await adminApi.createUntaggedGift(changes)).gift
    } catch (err) {
      if (!(err instanceof ApiError) || !err.similar) throw err
      if (!window.confirm(`${similarWarning(boxId, err.similar)} Use it anyway?`)) return null
      return (await adminApi.createUntaggedGift({ ...changes, allowSimilar: true })).gift
    }
  }

  // Saves the edit, asking first when the box ID changes. Null when the answer is no.
  const update = async (current: Gift, changes: GiftChanges): Promise<Gift | null> => {
    if (boxId.trim().toUpperCase() === current.boxId) return (await adminApi.updateGift(current.id, changes)).gift
    // Also refuses a bad or taken ID before anything is asked.
    const { similar } = await adminApi.checkBoxId(boxId, current.id)
    if (!window.confirm(changeBoxIdQuestion(current.boxId, boxId, similar))) return null
    return (await adminApi.updateGift(current.id, { ...changes, boxId, allowSimilar: similar.length > 0 })).gift
  }

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const changes: GiftChanges = giftChanges({ recipient, note, paper, status, notes, size, openAfter })
      // A new gift's blank box ID asks for a random one.
      if (!gift && boxId.trim()) changes.boxId = boxId
      if (!gift && withTag && tagInput.trim()) {
        const publicId = parseTagInput(tagInput)
        if (!publicId) throw new Error('Type a tag ID or its https://xmas.branam.us/g/ link')
        let tag
        try {
          tag = await adminApi.tag(publicId)
        } catch (err) {
          throw err instanceof ApiError && err.status === 404 ? new Error('No such tag') : err
        }
        if (tag.place) throw new Error('That tag is on a place clue')
        if (tag.gift) throw new Error('That tag is already on another gift')
        const made = await create(changes)
        if (!made) return setBusy(false)
        try {
          return onSaved((await adminApi.linkTag(made.id, publicId, 'free')).gift)
        } catch (err) {
          // Nothing half-done: drop the gift just made.
          await adminApi.deleteGift(made.id).catch(() => undefined)
          throw err
        }
      }
      const saved = await (gift ? update(gift, changes) : create(changes))
      if (!saved) return setBusy(false)
      onSaved(saved)
    } catch (err) {
      setError((err as Error).message)
      setBusy(false)
    }
  }

  const remove = async () => {
    setBusy(true)
    setError('')
    try {
      if (gift && (await confirmDeleteGift(gift))) return onDeleted?.()
    } catch (err) {
      setError((err as Error).message)
    }
    setBusy(false)
  }

  const retire = async () => {
    if (!gift) return
    setBusy(true)
    setError('')
    try {
      const next = await changeGiftRetired(gift, true)
      // Both callers close the form on a saved gift; typed changes are not saved.
      if (next) return onSaved(next)
    } catch (err) {
      setError((err as Error).message)
    }
    setBusy(false)
  }

  const choice = (label: string, value: string | null) => (
    <button
      key={label}
      type="button"
      aria-pressed={recipient === value}
      className={`py-3 rounded-xl font-semibold ${recipient === value ? 'bg-violet-600' : 'bg-gray-700'}`}
      onClick={() => setRecipient(value)}
    >
      {label}
    </button>
  )

  return (
    <form className="flex flex-col gap-3" onSubmit={save}>
      {!gift && withTag && (
        <label className="flex flex-col gap-1">
          <span className="text-sm text-gray-400">Tag (optional): the tag ID or its link</span>
          <input
            className={`${field} font-mono`}
            placeholder="Tag ID or link"
            autoCapitalize="none"
            autoCorrect="off"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
          />
        </label>
      )}
      <label className="flex flex-col gap-1">
        <span className="text-sm text-gray-400">What it is</span>
        <input
          className={field}
          placeholder="e.g. Lego Castle, blue sweater, L"
          maxLength={200}
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
      </label>
      <label className="flex flex-col gap-1">
        <span className="text-sm text-gray-400">Status</span>
        <select className={field} value={status} onChange={(e) => setStatus(e.target.value as Status)}>
          {STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
      </label>
      <div className="flex flex-col gap-1">
        <label className="flex flex-col gap-1">
          <span className="text-sm text-gray-400">Box ID</span>
          <input
            className={`${field} font-mono uppercase placeholder:normal-case`}
            placeholder={gift ? undefined : 'Leave blank for a random one'}
            autoCapitalize="characters"
            autoCorrect="off"
            autoComplete="off"
            spellCheck={false}
            value={boxId}
            onChange={(e) => setBoxId(e.target.value)}
          />
        </label>
        {boxRules && (
          <span className="text-sm text-gray-400 break-all">
            {boxRules.length} of: <span className="font-mono">{boxRules.allowed}</span>
          </span>
        )}
      </div>
      {gift && <PaperField paper={paper} onChange={setPaper} />}
      <label className="flex flex-col gap-1">
        <span className="text-sm text-gray-400">Size of the box</span>
        <SizeSelect className={field} value={size} onChange={setSize} />
      </label>
      <label className="flex flex-col gap-1">
        <span className="text-sm text-gray-400">Open after (box ID, paper)</span>
        <OpenAfterSelect className={field} gifts={gifts} giftId={gift?.id} value={openAfter} onChange={setOpenAfter} />
        {giftsError && <span role="alert" className="text-sm text-red-400">Gifts not loaded: {giftsError}</span>}
      </label>
      <div className="flex flex-col gap-1">
        <span className="text-sm text-gray-400">Recipient (optional)</span>
        {problem && <p role="alert" className="text-amber-300">{problem}</p>}
        <div className="grid grid-cols-2 gap-2">
          {names.map((name) => choice(name, name))}
          {choice('No one yet', null)}
        </div>
      </div>
      <label className="flex flex-col gap-1">
        <span className="text-sm text-gray-400">Notes</span>
        <textarea className={field} rows={3} maxLength={2000} value={notes} onChange={(e) => setNotes(e.target.value)} />
      </label>
      {error && <p role="alert" className="text-red-400">{error}</p>}
      <div className="flex gap-2">
        <button className="flex-1 py-3 rounded-xl bg-green-700 font-semibold disabled:opacity-50" disabled={busy}>
          Save
        </button>
        <button type="button" className="px-4 rounded-xl bg-gray-700" onClick={onCancel}>
          Cancel
        </button>
      </div>
      {gift && (
        <>
          <button type="button" className="py-2 rounded-xl bg-gray-700 disabled:opacity-50" disabled={busy} onClick={retire}>
            Retire present
          </button>
          <button type="button" className="py-2 rounded-xl border border-red-500 text-red-400 disabled:opacity-50" disabled={busy} onClick={remove}>
            {gift.publicId ? 'Delete tag and gift' : 'Delete gift'}
          </button>
        </>
      )}
    </form>
  )
}
