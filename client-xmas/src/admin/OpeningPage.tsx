import { Link } from 'react-router-dom'
import { usePolled } from '../player/poll'
import Remaining from '../player/Remaining'
import type { PresentRef } from '../player/api'
import { TurnItems } from '../player/TurnBox'
import { howMany, whoseTurn } from '../player/turns'
import { adminApi } from './api'
import TurnOrder from './TurnOrder'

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
          {data.turns.length > 0 && (
            <section aria-label="Whose turn" className="flex flex-col gap-2">
              {data.turns.map((turn, i) => (
                <div key={i} className={`rounded-xl p-3 ${i === 0 ? 'border-4 border-yellow-300 bg-green-700' : 'bg-gray-800'}`}>
                  <h2 className={i === 0 ? 'text-2xl font-bold' : 'font-bold'}>
                    {whoseTurn(turn.name)} <span className="text-base font-normal">{howMany(turn)}</span>
                  </h2>
                  <TurnItems items={turn.items} />
                </div>
              ))}
            </section>
          )}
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
                      Next in order: {boxLink(person.next)}, {describe(person.next)}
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
          <TurnOrder order={data.order} />
        </>
      )}
    </div>
  )
}
