import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { adminApi, type Gift } from './api'
import { ALL_GIFTS, familyNames, filterByStatus, filterGifts, STATUSES, giftsByRetired, NOT_UNDER_TREE, NO_RECIPIENT, personChoices, retiredParam, statusParam } from './logic'
import { useFamily } from './useFamily'
import GiftCard from './GiftCard'

export default function GiftListPage() {
  const [gifts, setGifts] = useState<Gift[]>()
  const [error, setError] = useState('')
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
  const navigate = useNavigate()
  const { family, problem } = useFamily()

  useEffect(() => {
    adminApi.gifts().then((r) => setGifts(r.gifts), (e: Error) => setError(e.message))
  }, [])

  const saved = (next: Gift) => setGifts((all) => all?.map((g) => (g.id === next.id ? next : g)))

  // A deleted gift is out of its set, so the others lose their link to it.
  const deleted = (gone: Gift) =>
    setGifts((all) => all?.filter((g) => g.id !== gone.id).map((g) => ({ ...g, openWith: g.openWith.filter((id) => id !== gone.id) })))

  const retiredCount = giftsByRetired(gifts ?? [], true).length
  // With nothing left retired the toggle goes away, so fall back to the gifts in use.
  const viewingRetired = showRetired && retiredCount > 0
  const listed = gifts && giftsByRetired(gifts, viewingRetired)
  const unassigned = viewingRetired ? 0 : listed?.filter((g) => !g.recipient).length ?? 0
  const shown = listed && filterByStatus(filterGifts(listed, person, text), status)
  const filtering = person !== ALL_GIFTS || status !== ALL_GIFTS || text.trim() !== ''

  return (
    <div className="p-4 flex flex-col gap-3 max-w-md mx-auto">
      <button className="w-full py-3 rounded-xl bg-green-700 font-semibold" onClick={() => navigate('/gifts/new')}>
        New gift
      </button>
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
              <option value={NOT_UNDER_TREE}>Not under the tree</option>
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
