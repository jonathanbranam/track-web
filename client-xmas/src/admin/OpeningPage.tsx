import { Link } from 'react-router-dom'
import { usePolled } from '../player/poll'
import Remaining from '../player/Remaining'
import type { PresentRef } from '../player/api'
import { adminApi } from './api'

const describe = (p: PresentRef) => `${p.paper ? `${p.paper} paper` : 'paper not noted'}${p.size ? `, size ${p.size}` : ''}`

const boxLink = (p: PresentRef) => (
  <Link to={`/present/${p.boxId}`} className="font-mono font-bold underline">{p.boxId}</Link>
)

/** Where the admin calls turns from: what each person has left, and what is next for them. */
export default function OpeningPage() {
  const { data, error } = usePolled(() => adminApi.opening())

  return (
    <div className="p-4 flex flex-col gap-3 max-w-md mx-auto">
      {error && <p role="alert" className="text-red-400">{error}</p>}
      {!data && !error && <p className="text-gray-400">Loading...</p>}
      {data && (
        <>
          <Remaining count={data.remaining} />
          <p className="text-sm text-gray-400">Counts presents wrapped, under the tree or unlocked, not yet opened.</p>
          <ul className="flex flex-col gap-2">
            {data.people.map((person) => (
              <li key={person.name ?? ''} className={`rounded-xl bg-gray-800 p-3 ${person.remaining ? '' : 'opacity-60'}`}>
                <div className="flex justify-between gap-3 text-lg font-bold">
                  <span className="break-words min-w-0">{person.name ?? 'No recipient'}</span>
                  <span>{person.remaining}</span>
                </div>
                {person.next ? (
                  <>
                    <p className="break-words">
                      Next: {boxLink(person.next)}, {describe(person.next)}
                    </p>
                    {person.next.waitsFor && (
                      <p className="break-words text-amber-300">
                        Waits for {boxLink(person.next.waitsFor)} ({person.next.waitsFor.recipient ?? 'No recipient'},{' '}
                        {describe(person.next.waitsFor)})
                      </p>
                    )}
                  </>
                ) : (
                  person.remaining > 0 && <p className="text-gray-400">Any order</p>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}
