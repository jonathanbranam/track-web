import { Link, useSearchParams } from 'react-router-dom'
import { chosenList, listName, myPresents, type ListedPresent } from './api'
import OpenBoxForm from './OpenBoxForm'
import { usePolled } from './poll'
import Remaining from './Remaining'
import TurnBox from './TurnBox'

function Present({ p, search }: { p: ListedPresent; search: string }) {
  return (
    <Link to={`/present/${p.boxId}${search}`} className="block rounded-xl border-2 border-yellow-300 p-3">
      {p.order && <div className="font-semibold text-amber-300">Number {p.order.number} in order</div>}
      <div className="text-xl font-bold break-words">{p.paper ? `${p.paper} paper` : 'Paper not noted'}</div>
      <div>
        Box ID <span className="font-mono font-bold">{p.boxId}</span>, size {p.size ?? 'not noted'}
      </div>
      {p.recipient === 'Everyone' && <div className="text-gray-400">For everyone</div>}
      {p.together && (
        <div className="text-amber-300 break-words">Open together: {p.together.map((t) => `${t.name}: ${t.count}`).join(', ')}</div>
      )}
    </Link>
  )
}

/** The list's presents as shown: those of one opening order in a box together. */
function Presents({ mine, search }: { mine: ListedPresent[]; search: string }) {
  const groups = new Set(mine.flatMap((p) => (p.order ? [p.order.group] : [])))
  return (
    <>
      {[...groups].map((group) => (
        <div key={group} role="group" aria-label="Open in order" className="flex flex-col gap-2 rounded-2xl bg-gray-800 p-2">
          <h2 className="px-1 font-semibold">Open in order</h2>
          {mine.filter((p) => p.order?.group === group).map((p) => <Present key={p.boxId} p={p} search={search} />)}
        </div>
      ))}
      {mine.filter((p) => !p.order).map((p) => <Present key={p.boxId} p={p} search={search} />)}
    </>
  )
}

// On the home page: one's own presents to open, by what can be read off the box.
// In present opening also the family's count and a button for each other person's
// list, to help sort; the one showing is kept in `?list=`. Before it, only what was unlocked
// early, and nothing at all when there is none.
export default function OpeningList({ viewAs, opening }: { viewAs?: number; opening?: boolean }) {
  const { data, error } = usePolled(() => myPresents(viewAs), viewAs)
  const any = !!data && (data.remaining !== null || data.mine.length > 0)
  const [params, setParams] = useSearchParams()
  const chosen = data && chosenList(data, params.get('list'))
  const name = chosen?.other?.name
  const title = !chosen?.other ? 'Your presents to open' : name ? `${name}'s presents to open` : 'Presents with no recipient'
  const others = data?.others ?? []

  const button = (label: string, count: number, list: string | null) => {
    const showing = list === (chosen?.other ? listName(chosen.other.name) : null)
    return (
      <button
        key={label}
        aria-pressed={showing}
        className={`rounded-lg px-3 py-2 font-semibold ${showing ? 'bg-violet-600 ring-2 ring-yellow-300' : 'bg-gray-700'}`}
        onClick={() => setParams(list === null ? {} : { list }, { replace: true })}
      >
        {label} {count}
      </button>
    )
  }

  return (
    <>
      {data?.turns && <TurnBox turns={data.turns} />}
      {(opening || !!data?.mine.length) && <OpenBoxForm />}
      {/* A login outside the family is refused: nothing to show. */}
      {!data && opening && error && !error.includes('403') && <p role="alert" className="text-red-400">{error}</p>}
      {any && chosen && (
        <section aria-label={title} className="flex flex-col gap-2">
          {data.remaining !== null && <Remaining count={data.remaining} />}
          {others.length > 0 && (
            <div role="group" aria-label="Whose presents" className="flex flex-wrap gap-2">
              {button('Me', data.mine.length, null)}
              {others.map((o) => button(listName(o.name), o.presents.length, listName(o.name)))}
            </div>
          )}
          <h1 className="font-semibold">{title} ({chosen.presents.length})</h1>
          {chosen.presents.length === 0 && <p className="text-gray-400">None left.</p>}
          <Presents mine={chosen.presents} search={chosen.search} />
        </section>
      )}
    </>
  )
}
