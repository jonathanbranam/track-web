import { Link } from 'react-router-dom'
import { myPresents } from './api'
import OpenBoxForm from './OpenBoxForm'
import { usePolled } from './poll'
import Remaining from './Remaining'

// On the home page: one's own presents to open, by what can be read off the box.
// In present opening also the family's count; before it, only what was unlocked
// early, and nothing at all when there is none.
export default function OpeningList({ viewAs, opening }: { viewAs?: number; opening?: boolean }) {
  const { data, error } = usePolled(() => myPresents(viewAs), viewAs)
  const any = !!data && (data.remaining !== null || data.mine.length > 0)

  return (
    <>
      {(opening || !!data?.mine.length) && <OpenBoxForm />}
      {/* A login outside the family is refused: nothing to show. */}
      {!data && opening && error && !error.includes('403') && <p role="alert" className="text-red-400">{error}</p>}
      {any && (
        <section aria-label="Your presents to open" className="flex flex-col gap-2">
          {data.remaining !== null && <Remaining count={data.remaining} />}
          <h1 className="font-semibold">Your presents to open ({data.mine.length})</h1>
          {data.mine.length === 0 && <p className="text-gray-400">None left.</p>}
          {data.mine.map((p) => (
            <Link key={p.boxId} to={`/present/${p.boxId}`} className="block rounded-xl border-2 border-yellow-300 p-3">
              <div className="text-xl font-bold break-words">{p.paper ? `${p.paper} paper` : 'Paper not noted'}</div>
              <div>
                Box ID <span className="font-mono font-bold">{p.boxId}</span>, size {p.size ?? 'not noted'}
              </div>
              {p.recipient === 'Everyone' && <div className="text-gray-400">For everyone</div>}
            </Link>
          ))}
        </section>
      )}
    </>
  )
}
