import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { puzzleDay } from '../words/logic'
import { getCalendar, type Calendar, type CalendarDay, type DayState } from './api'
import { calendarCells, countdown, hasDayPage } from './logic'

const STATES: Record<DayState, { name: string; style: string }> = {
  future: { name: 'locked', style: 'border-gray-700 bg-gray-800 text-gray-500' },
  empty: { name: 'nothing', style: 'border-gray-700 text-gray-500' },
  untouched: { name: 'not started', style: 'border-gray-500 bg-gray-800' },
  partial: { name: 'started', style: 'border-green-500 bg-linear-to-t from-green-700 from-50% to-gray-800 to-50%' },
  done: { name: 'complete', style: 'border-green-400 bg-green-700' },
}

// Drawn, not typed, so the themes color them and no font can turn them into emoji.
const MARKS: Record<DayState, React.ReactNode> = {
  future: <path d="M6 11h12v9H6zM9 11V8a3 3 0 0 1 6 0v3" />,
  empty: null,
  untouched: <circle cx="12" cy="12" r="6" />,
  partial: (
    <>
      <circle cx="12" cy="12" r="7" />
      <path d="M12 5a7 7 0 0 1 0 14z" fill="currentColor" />
    </>
  ),
  done: <path d="M5 13l4 4L19 7" strokeWidth={3.5} />,
}

function Cell({ day, today }: { day: CalendarDay; today: string }) {
  const { name, style } = STATES[day.state]
  const isToday = day.date === today
  const label = `${puzzleDay(day.date)}${isToday ? ', today' : ''}: ${name}`
  const className = `flex aspect-square flex-col items-center justify-center gap-1 rounded-lg border ${style} ${isToday ? 'outline-3 outline-offset-1 outline-yellow-300 font-bold' : ''}`
  const content = (
    <>
      <span className="leading-none">{Number(day.date.slice(8))}</span>
      <svg aria-hidden="true" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        {MARKS[day.state]}
      </svg>
    </>
  )
  return hasDayPage(day) ? (
    <Link to={`/day/${day.date}`} aria-label={label} className={className}>
      {content}
    </Link>
  ) : (
    <div role="img" aria-label={label} className={className}>
      {content}
    </div>
  )
}

/** The days to Christmas on the player's home page, each leading to what was released that day. */
export default function AdventCalendar({ viewAs }: { viewAs?: number }) {
  const [calendar, setCalendar] = useState<Calendar>()

  useEffect(() => {
    // A non-family login is refused: no calendar.
    getCalendar(viewAs).then(setCalendar, () => {})
  }, [])

  if (!calendar) return null
  return (
    <section aria-label="Advent calendar" className="flex flex-col gap-2">
      <h1 className="font-semibold">{countdown(calendar.daysLeft)}</h1>
      <div className="grid grid-cols-7 gap-1.5 text-center">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((name) => (
          <div key={name} aria-hidden="true" className="text-xs text-gray-400">
            {name}
          </div>
        ))}
        {calendarCells(calendar.days).map((day, i) =>
          day ? <Cell key={day.date} day={day} today={calendar.today} /> : <div key={i} />
        )}
      </div>
    </section>
  )
}
