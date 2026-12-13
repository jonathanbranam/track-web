import { Link } from 'react-router-dom'
import { myPresents } from './api'
import { usePolled } from './poll'
import Remaining from './Remaining'

// Present opening, on the home page: the family's count and one's own presents,
// by what can be read off the box.
export default function OpeningList({ viewAs }: { viewAs?: number }) {
  const { data, error } = usePolled(() => myPresents(viewAs), viewAs)
  // A login outside the family is refused: nothing to show.
  if (!data) return error && !error.includes('403') ? <p role="alert" className="text-red-400">{error}</p> : null
  if (data.remaining === null) return null

  return (
    <section aria-label="Your presents to open" className="flex flex-col gap-2">
      <Remaining count={data.remaining} />
      <h1 className="font-semibold">Your presents to open ({data.mine.length})</h1>
      {data.mine.length === 0 && <p className="text-gray-400">None left.</p>}
      {data.mine.map((p) => (
        <Link key={p.boxId} to={`/present/${p.boxId}`} className="block rounded-xl border-2 border-yellow-300 p-3">
          <div className="text-xl font-bold break-words">{p.paper ? `${p.paper} paper` : 'Paper not noted'}</div>
          <div>
            Box ID <span className="font-mono font-bold">{p.boxId}</span>, size {p.size ?? 'not noted'}
          </div>
        </Link>
      ))}
    </section>
  )
}
