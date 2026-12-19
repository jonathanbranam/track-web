import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import HomeLink from '../HomeLink'
import { RudyLine } from '../takeover/context'
import { puzzleDay } from '../words/logic'
import { getDay, type DayItem, type ItemStatus } from './api'
import { itemLink } from './logic'

const STATUS: Record<ItemStatus, { name: string; style: string }> = {
  new: { name: 'Not started', style: 'text-amber-300' },
  started: { name: 'In progress', style: 'text-amber-300' },
  done: { name: 'Done', style: 'text-green-400' },
}

/** What was released on one day, and how far the player got with each. */
export default function DayPage({ viewAs }: { viewAs?: number }) {
  const { date = '' } = useParams()
  const [items, setItems] = useState<DayItem[]>()
  const [error, setError] = useState('')

  useEffect(() => {
    getDay(date, viewAs).then((r) => setItems(r.items), (e: Error) => setError(e.message))
  }, [date])

  return (
    <div className="p-4 flex flex-col gap-3 max-w-md mx-auto">
      <HomeLink />
      <RudyLine />
      {error && <p role="alert" className="text-red-400">{error}</p>}
      {!items && !error && <p className="text-gray-400">Loading...</p>}
      {items && <h1 className="font-semibold">{puzzleDay(date)}</h1>}
      {items?.length === 0 && <p className="text-gray-400">Nothing on this day.</p>}
      {items?.map((item, i) => {
        const { to, name } = itemLink(item, date)
        return (
          <Link key={i} to={to} className="flex justify-between gap-3 rounded-xl bg-gray-800 p-3">
            <strong>{name}</strong>
            <span className={`shrink-0 ${STATUS[item.status].style}`}>{STATUS[item.status].name}</span>
          </Link>
        )
      })}
    </div>
  )
}
