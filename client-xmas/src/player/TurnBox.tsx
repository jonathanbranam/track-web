import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { ShownPresent, Turn } from '../terminal/api'
import type { MyPresents } from './api'
import { howMany, personName, whoseTurn } from './turns'

const describe = (p: ShownPresent) => `${p.paper ? `${p.paper} paper` : 'paper not noted'}${p.size ? `, size ${p.size}` : ''}`

const boxLink = (p: ShownPresent) => (
  <Link to={`/present/${p.boxId}`} className="font-mono text-xl font-bold underline">{p.boxId}</Link>
)

/** The presents of a turn, each by its box; those of a set with whose they are. `action` goes under each item. */
export function TurnItems({ items, action }: Pick<Turn, 'items'> & { action?: (item: Turn['items'][number]) => ReactNode }) {
  return (
    <ul className="flex flex-col gap-2">
      {items.map((item) => (
        <li key={item[0].boxId}>
          {item.length > 1 && <p className="font-semibold">Open together:</p>}
          {item.map((p) => (
            <div key={p.boxId} className="break-words">
              {(item.length > 1 || p.name === 'Everyone') && `${personName(p.name)}: `}
              {boxLink(p)}, {describe(p)}
              {p.waitsFor && (
                <p className="text-amber-300">
                  Waits for {boxLink(p.waitsFor)} ({personName(p.waitsFor.name)}, {describe(p.waitsFor)})
                </p>
              )}
            </div>
          ))}
          {action?.(item)}
        </li>
      ))}
    </ul>
  )
}

/** What to open next, so that people can fetch it before their turn. Only a suggestion. */
export default function TurnBox({ turns }: { turns: NonNullable<MyPresents['turns']> }) {
  const { now, mine } = turns
  if (!mine) return null
  const mineNow = mine.when === 'now'
  const several = mine.items.length > 1 || mine.items[0].length > 1
  const count = howMany(mine)
  return (
    <section
      aria-label="Your turn"
      className={`flex flex-col gap-2 rounded-xl border-4 p-3 ${mineNow ? 'border-yellow-300 bg-green-700 text-white' : 'border-gray-600 bg-gray-800'}`}
    >
      <h1 className={`font-bold ${mineNow ? 'text-3xl' : 'text-lg'}`}>
        {mineNow ? 'Open next' : `Your next ${several ? 'gifts' : 'gift'} to open`}
      </h1>
      {!mineNow && (
        <p>
          {now === null ? 'A present with no name is being opened now.' : `It is ${whoseTurn(now)} now.`}
          {mine.when === 'next' && <strong className="text-amber-300"> You're next.</strong>}
        </p>
      )}
      {mine.items.length > 1 ? <p className="font-semibold">{mine.items.length} this round</p> : count === '1 more' && <p className="font-semibold">{count}</p>}
      <TurnItems items={mine.items} />
    </section>
  )
}
