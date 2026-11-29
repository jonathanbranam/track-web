import { useEffect, useState } from 'react'
import { adminApi, type Gift } from './api'
import { confirmDeleteTag } from './deleteTag'
import { familyNames, giftChanges, pickedPaper } from './logic'
import { changeGiftRetired } from './retireGift'
import { useFamily } from './useFamily'

const field = 'w-full min-w-0 rounded-lg bg-gray-800 border border-gray-600 px-3 py-2'

// The one form for a gift: what it is, wrapping paper and recipient, saved together.
export default function GiftForm({ gift, onSaved, onCancel, onDeleted }: {
  gift: Gift
  onSaved: (gift: Gift) => void
  onCancel: () => void
  onDeleted: () => void
}) {
  const [note, setNote] = useState(gift.note ?? '')
  const [paper, setPaper] = useState(gift.paper ?? '')
  const [recipient, setRecipient] = useState(gift.recipient)
  const [papers, setPapers] = useState<string[]>([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const { family, problem } = useFamily()
  // A recipient saved earlier stays offered even if they are not in the family.
  const names = familyNames(family)
  if (gift.recipient && !names.includes(gift.recipient)) names.push(gift.recipient)

  useEffect(() => {
    // Without the list a paper can still be typed.
    adminApi.papers().then((r) => setPapers(r.papers), (e: Error) => setError(e.message))
  }, [])

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      onSaved((await adminApi.updateGift(gift.id, giftChanges({ recipient, note, paper }))).gift)
    } catch (err) {
      setError((err as Error).message)
      setBusy(false)
    }
  }

  const remove = async () => {
    setBusy(true)
    setError('')
    try {
      if (await confirmDeleteTag(gift.publicId)) return onDeleted()
    } catch (err) {
      setError((err as Error).message)
    }
    setBusy(false)
  }

  const retire = async () => {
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
      <div className="flex flex-col gap-1">
        <span className="text-sm text-gray-400">Wrapping paper</span>
        {papers.length > 0 && (
          <select
            className={field}
            aria-label="Papers used before"
            value={pickedPaper(papers, paper)}
            onChange={(e) => setPaper(e.target.value)}
          >
            <option value="">Pick a paper used before</option>
            {papers.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
        )}
        <input
          className={field}
          placeholder="Or type a new one, e.g. black trees"
          aria-label="Wrapping paper"
          autoCapitalize="none"
          maxLength={100}
          value={paper}
          onChange={(e) => setPaper(e.target.value)}
        />
      </div>
      <div className="flex flex-col gap-1">
        <span className="text-sm text-gray-400">Recipient (optional)</span>
        {problem && <p role="alert" className="text-amber-300">{problem}</p>}
        <div className="grid grid-cols-2 gap-2">
          {names.map((name) => choice(name, name))}
          {choice('No one yet', null)}
        </div>
      </div>
      {error && <p role="alert" className="text-red-400">{error}</p>}
      <div className="flex gap-2">
        <button className="flex-1 py-3 rounded-xl bg-green-700 font-semibold disabled:opacity-50" disabled={busy}>
          Save
        </button>
        <button type="button" className="px-4 rounded-xl bg-gray-700" onClick={onCancel}>
          Cancel
        </button>
      </div>
      <button type="button" className="py-2 rounded-xl bg-gray-700 disabled:opacity-50" disabled={busy} onClick={retire}>
        Retire present
      </button>
      <button type="button" className="py-2 rounded-xl border border-red-500 text-red-400 disabled:opacity-50" disabled={busy} onClick={remove}>
        Delete tag and gift
      </button>
    </form>
  )
}
