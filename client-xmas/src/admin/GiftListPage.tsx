import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { adminApi, ApiError, type Gift } from './api'
import { ALL_GIFTS, cleanBoxId, familyNames, filterByStatus, filterGifts, IN_APP, STATUSES, giftsByRetired, NO_RECIPIENT, parseTagInput, personChoices, retiredParam, statusParam } from './logic'
import { useFamily } from './useFamily'
import GiftCard from './GiftCard'
import GiftForm from './GiftForm'
import ImportGifts from './ImportGifts'

export default function GiftListPage() {
  const [gifts, setGifts] = useState<Gift[]>()
  const [boxId, setBoxId] = useState('')
  const [found, setFound] = useState<Gift>()
  const [lookupError, setLookupError] = useState('')
  const [error, setError] = useState('')
  const [typingTag, setTypingTag] = useState(false)
  const [tagInput, setTagInput] = useState('')
  const [tagError, setTagError] = useState('')
  // Person, search, status and show-retired live in the URL, so opening a gift and going Back restores them.
  const [params, setParams] = useSearchParams()
  const person = params.get('person') ?? ALL_GIFTS
  const text = params.get('q') ?? ''
  const status = statusParam(params.get('status'))
  const showRetired = retiredParam(params.get('retired'))
  const setParam = (key: string, value: string | null) =>
    setParams((p) => {
      const next = new URLSearchParams(p)
      if (value === null || (key === 'q' && value === '')) next.delete(key)
      else next.set(key, value)
      return next
    }, { replace: true })
  const setPerson = (v: string) => setParam('person', v === ALL_GIFTS ? null : v)
  const setText = (v: string) => setParam('q', v)
  const setStatus = (v: string) => setParam('status', v === ALL_GIFTS ? null : v)
  const setShowRetired = (on: boolean) => setParam('retired', on ? '1' : null)
  const [adding, setAdding] = useState<'gift' | 'import'>()
  const navigate = useNavigate()
  const { family, problem } = useFamily()

  useEffect(() => {
    adminApi.gifts().then((r) => setGifts(r.gifts), (e: Error) => setError(e.message))
  }, [])

  // The looked-up card and the list can show the same gift.
  const saved = (next: Gift) => {
    setGifts((all) => all?.map((g) => (g.id === next.id ? next : g)))
    setFound((f) => (f?.id === next.id ? next : f))
  }

  const deleted = (gone: Gift) => {
    setGifts((all) => all?.filter((g) => g.id !== gone.id))
    setFound((f) => (f?.id === gone.id ? undefined : f))
  }

  const retiredCount = giftsByRetired(gifts ?? [], true).length
  // With nothing left retired the toggle goes away, so fall back to the gifts in use.
  const viewingRetired = showRetired && retiredCount > 0
  const listed = gifts && giftsByRetired(gifts, viewingRetired)
  const unassigned = viewingRetired ? 0 : listed?.filter((g) => !g.recipient).length ?? 0
  const shown = listed && filterByStatus(filterGifts(listed, person, text), status)
  const filtering = person !== ALL_GIFTS || status !== ALL_GIFTS || text.trim() !== ''

  const lookUp = async (e: React.FormEvent) => {
    e.preventDefault()
    const id = cleanBoxId(boxId)
    if (!id) return
    setFound(undefined)
    setLookupError('')
    try {
      setFound((await adminApi.giftByBoxId(id)).gift)
    } catch (err) {
      setLookupError((err as Error).message)
    }
  }

  // A tag typed by hand (read off a phone): a known tag opens its page, where a blank one offers New present.
  const openTag = async (e: React.FormEvent) => {
    e.preventDefault()
    const publicId = parseTagInput(tagInput)
    if (!publicId) {
      setTagError('Type a tag ID or its https://xmas.branam.us/g/ link')
      return
    }
    setTagError('')
    try {
      await adminApi.tag(publicId)
    } catch (err) {
      setTagError(err instanceof ApiError && err.status === 404 ? 'No such tag' : (err as Error).message)
      return
    }
    setTagInput('')
    setTypingTag(false)
    navigate(`/g/${publicId}`, { state: IN_APP })
  }

  return (
    <div className="p-4 flex flex-col gap-3 max-w-md mx-auto">
      <button className="w-full py-3 rounded-xl bg-green-700 font-semibold" onClick={() => setTypingTag((on) => !on)}>
        New present
      </button>
      {typingTag && (
        <form className="flex flex-col gap-2" onSubmit={openTag}>
          <div className="flex gap-2">
            <input
              className="flex-1 min-w-0 rounded-lg bg-gray-800 border border-gray-600 px-3 py-2 font-mono"
              placeholder="Tag ID or link"
              aria-label="Tag ID or link"
              autoCapitalize="none"
              autoCorrect="off"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
            />
            <button className="px-4 rounded-lg bg-violet-600">Open</button>
          </div>
          {tagError && <p role="alert" className="text-red-400">{tagError}</p>}
        </form>
      )}
      <div className="grid grid-cols-2 gap-2">
        <button className="py-2 rounded-xl bg-gray-700" onClick={() => setAdding(adding === 'gift' ? undefined : 'gift')}>
          New gift (no tag)
        </button>
        <button className="py-2 rounded-xl bg-gray-700" onClick={() => setAdding(adding === 'import' ? undefined : 'import')}>
          Import JSON
        </button>
      </div>
      {adding === 'gift' && (
        <GiftForm
          onSaved={(gift) => {
            setGifts((all) => [...(all ?? []), gift])
            setAdding(undefined)
            navigate(`/gifts/${gift.id}`)
          }}
          onCancel={() => setAdding(undefined)}
        />
      )}
      {adding === 'import' && <ImportGifts onImported={(made) => setGifts((all) => [...(all ?? []), ...made])} />}
      <form className="flex gap-2" onSubmit={lookUp}>
        <input
          className="flex-1 min-w-0 rounded-lg bg-gray-800 border border-gray-600 px-3 py-2 uppercase font-mono"
          placeholder="Box ID"
          autoCapitalize="characters"
          autoCorrect="off"
          maxLength={8}
          value={boxId}
          onChange={(e) => setBoxId(e.target.value)}
        />
        <button className="px-4 rounded-lg bg-violet-600">Look up</button>
      </form>
      {lookupError && <p role="alert" className="text-red-400">{lookupError}</p>}
      {found && (
        <div className="rounded-xl border-2 border-violet-500">
          <GiftCard gift={found} onSaved={saved} onDeleted={deleted} />
        </div>
      )}

      <h2 className="font-semibold mt-2">{viewingRetired ? 'Retired gifts' : 'All gifts'}{listed ? ` (${listed.length})` : ''}</h2>
      {retiredCount > 0 && (
        <button className="self-start text-violet-400 underline" onClick={() => setShowRetired(!viewingRetired)}>
          {viewingRetired ? 'Back to all gifts' : `Show retired (${retiredCount})`}
        </button>
      )}
      {unassigned > 0 && <p className="text-amber-300">{unassigned} with no recipient</p>}
      {gifts && gifts.length > 0 && (
        <div className="flex flex-col gap-2">
          <label className="flex items-center gap-2">
            <span className="w-20 shrink-0 text-gray-300">Person</span>
            <select
              className="flex-1 min-w-0 rounded-lg bg-gray-800 border border-gray-600 px-3 py-2"
              value={person}
              onChange={(e) => setPerson(e.target.value)}
            >
              <option value={ALL_GIFTS}>All</option>
              <option value={NO_RECIPIENT}>No recipient</option>
              {personChoices(family?.recipients ?? familyNames(family), gifts.map((g) => g.recipient)).map((name) => (
                <option key={name} value={name}>{name}</option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2">
            <span className="w-20 shrink-0 text-gray-300">Status</span>
            <select
              className="flex-1 min-w-0 rounded-lg bg-gray-800 border border-gray-600 px-3 py-2"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value={ALL_GIFTS}>All</option>
              {STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </label>
          <div className="relative">
            <input
              className="w-full min-w-0 rounded-lg bg-gray-800 border border-gray-600 pl-3 pr-10 py-2"
              placeholder="Search box ID, gift, paper, recipient..."
              aria-label="Search gifts"
              type="text"
              enterKeyHint="go"
              autoCapitalize="none"
              autoCorrect="off"
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && text.trim() && shown?.[0]) navigate(`/gifts/${shown[0].id}`)
              }}
            />
            {text && (
              <button
                type="button"
                aria-label="Clear search"
                className="absolute right-0 top-0 h-full w-10 text-gray-300 text-xl"
                onClick={() => setText('')}
              >
                &times;
              </button>
            )}
          </div>
          {filtering && shown && <p className="text-gray-400 text-sm">{shown.length} of {listed?.length}</p>}
        </div>
      )}
      {problem && <p role="alert" className="text-amber-300">{problem}</p>}
      {error && <p role="alert" className="text-red-400">{error}</p>}
      {!gifts && !error && <p className="text-gray-400">Loading...</p>}
      {gifts?.length === 0 && <p className="text-gray-400">No gifts yet.</p>}
      {gifts && gifts.length > 0 && listed?.length === 0 && <p className="text-gray-400">No gifts in use.</p>}
      {shown && listed && listed.length > 0 && shown.length === 0 && <p className="text-gray-400">No gifts match.</p>}
      {shown?.map((gift) => <GiftCard key={gift.id} gift={gift} onSaved={saved} onDeleted={deleted} />)}
    </div>
  )
}
