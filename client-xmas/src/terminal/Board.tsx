import { useEffect, useState } from 'react'
import { calendarCells } from '../calendar/logic'
import { puzzleDay } from '../words/logic'
import type { Board as BoardData, BoardDay } from './api'
import { countdownWords, messageAt, puzzleName, STATUS, type Message } from './logic'

type Games = NonNullable<BoardData['games']>

const PANEL_MS = 20_000
const FIRST_MESSAGE_MS = 4_000
const MESSAGE_GAP_MS = 25_000
const MESSAGE_HOLD_MS = 15_000
const TYPE_MS = 70

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

function useRotation(count: number): number {
  const [tick, setTick] = useState(0)
  useEffect(() => {
    const timer = setInterval(() => setTick((n) => n + 1), PANEL_MS)
    return () => clearInterval(timer)
  }, [])
  return tick % count
}

// Now and then a line is typed out, stays a while, and goes.
function Messages({ games, restored }: { games: Games; restored: boolean }) {
  const [n, setN] = useState(0)
  const [chars, setChars] = useState<number | null>(null)
  // Kept while it shows, so a poll or a new stage does not change it midway.
  const [message, setMessage] = useState<Message>()

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>
    if (chars === null) {
      timer = setTimeout(
        () => {
          const next = messageAt(n, games.goodAiName, games.lines, restored)
          setMessage(next)
          setChars(reducedMotion() ? next.text.length : 0)
        },
        n === 0 ? FIRST_MESSAGE_MS : MESSAGE_GAP_MS
      )
    } else if (message && chars < message.text.length) {
      timer = setTimeout(() => setChars(chars + 1), TYPE_MS)
    } else {
      timer = setTimeout(() => {
        setChars(null)
        setN(n + 1)
      }, MESSAGE_HOLD_MS)
    }
    return () => clearTimeout(timer)
  }, [n, chars])

  return (
    <footer className="tv-footer">
      {chars !== null && message && (
        <p className={message.rogue ? 'tv-message tv-rogue' : 'tv-message'}>
          <strong>{message.from}:</strong> <span className="sr-only">{message.text}</span>
          <span aria-hidden="true">
            {message.text.slice(0, chars)}_
          </span>
        </p>
      )}
    </footer>
  )
}

function Countdown({ daysLeft }: { daysLeft: number }) {
  if (daysLeft === 0) return <p className="tv-countdown">Merry Christmas!</p>
  return (
    <p className="tv-countdown">
      <strong>{daysLeft}</strong> <span>{countdownWords(daysLeft)}</span>
    </p>
  )
}

function Calendar({ games, today }: { games: Games; today: string }) {
  const cells = calendarCells(games.calendar)
  const weeks = cells.length / 7
  const cell = (day: BoardDay) => {
    const all = day.state === 'open' && day.done === games.familySize
    return (
      <div
        key={day.date}
        role="img"
        aria-label={`${puzzleDay(day.date)}${day.state === 'open' ? `: ${day.done} of ${games.familySize} finished` : ''}`}
        className={`tv-day tv-day-${day.state}${all ? ' tv-day-all' : ''}${day.date === today ? ' tv-today' : ''}`}
      >
        <span className="tv-date">{Number(day.date.slice(8))}</span>
        <span className="tv-done">{day.state === 'open' ? `${day.done}/${games.familySize}` : ''}</span>
      </div>
    )
  }
  return (
    <section className={`tv-box tv-calendar${weeks > 4 ? ' tv-calendar-long' : ''}`}>
      <h2>Days finished</h2>
      <div className="tv-weekdays" aria-hidden="true">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
          <span key={d}>{d}</span>
        ))}
      </div>
      <div className="tv-grid" style={{ gridTemplateRows: `repeat(${weeks}, minmax(0, 1fr))` }}>
        {cells.map((day, i) => (day ? cell(day) : <div key={i} />))}
      </div>
    </section>
  )
}

function Leaderboard({ games }: { games: Games }) {
  return (
    <section className="tv-box">
      <h2>Leaderboard</h2>
      <table className="tv-table">
        <thead>
          <tr>
            <th />
            <th />
            <th>Games</th>
            <th>Gifts</th>
          </tr>
        </thead>
        <tbody>
          {games.leaderboard.map((p, i) => (
            <tr key={p.name}>
              <td>{i + 1}</td>
              <td className="tv-name">{p.name}</td>
              <td>{p.games}%</td>
              <td>{p.gifts}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}

function Puzzles({ games }: { games: Games }) {
  return (
    <section className="tv-box">
      <h2>Solved today</h2>
      {games.puzzles.length === 0 && <p className="tv-muted">No puzzles today.</p>}
      {games.puzzles.map((puzzle) => (
        <div key={puzzleName(puzzle)} className="tv-puzzle">
          <h3>{puzzleName(puzzle)}</h3>
          <p className={puzzle.solvers.length ? '' : 'tv-muted'}>{puzzle.solvers.join(', ') || 'Nobody yet'}</p>
        </div>
      ))}
    </section>
  )
}

function Gifts({ board }: { board: BoardData }) {
  const progress = board.games?.progress
  return (
    <section className="tv-box">
      <h2>Gifts registered</h2>
      {progress && (
        <div className="tv-progress">
          <p>
            Family: {progress.found} of {progress.total}
          </p>
          <div className="tv-bar" role="progressbar" aria-label="Family progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress.percent}>
            <div style={{ width: `${progress.percent}%` }} />
          </div>
        </div>
      )}
      <ul className="tv-counts">
        {board.players.map((p) => (
          <li key={p.name}>
            <span className="tv-name">{p.name}</span>
            <span>{p.gifts}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

function Clues({ games }: { games: Games }) {
  const { found, latest, shared } = games.clues
  return (
    <section className="tv-box">
      <h2>Clues</h2>
      <p>
        <strong className="tv-big">{found}</strong> found by the family
      </p>
      {latest && (
        <p>
          Latest: <span className="tv-name">{latest.name ?? 'several of you'}</span>
        </p>
      )}
      {shared.length > 0 && (
        <>
          <h3>Everyone has</h3>
          {shared.map((text, i) => (
            <p key={i} className="tv-clue">
              {text}
            </p>
          ))}
        </>
      )}
    </section>
  )
}

/** The status board. Nothing on it takes input, and nothing scrolls: the panels take turns. */
export default function Board({ board, offline }: { board: BoardData; offline: boolean }) {
  const { games, stage, daysLeft } = board
  const panels = games
    ? [
        <Calendar key="calendar" games={games} today={board.today} />,
        <div key="family" className="tv-columns">
          <Leaderboard games={games} />
          <Puzzles games={games} />
        </div>,
        <div key="gifts" className="tv-columns">
          <Gifts board={board} />
          <Clues games={games} />
        </div>,
      ]
    : []
  const shown = useRotation(Math.max(1, panels.length))

  return (
    <main className={`tv tv-stage${stage}`}>
      <header className="tv-header">
        <div>
          <h1 className="tv-title">{board.systemName}</h1>
          <p className="tv-status">{STATUS[stage]}</p>
        </div>
        {games && <Countdown daysLeft={daysLeft} />}
      </header>

      {games ? (
        <div className="tv-main">{panels[shown % panels.length]}</div>
      ) : (
        <div className="tv-main tv-waiting">
          <Countdown daysLeft={daysLeft} />
          {board.remaining !== null && (
            <p className="tv-remaining">
              {board.remaining} {board.remaining === 1 ? 'present' : 'presents'} remaining to open
            </p>
          )}
          <Gifts board={board} />
        </div>
      )}

      {games ? <Messages games={games} restored={stage === 4} /> : <footer />}
      <div className="tv-marks">
        {offline && <p role="status">No signal: showing the last picture</p>}
        {panels.length > 1 && (
          <p aria-hidden="true">
            {panels.map((_, i) => (
              <span key={i} className={i === shown ? 'tv-dot tv-dot-on' : 'tv-dot'} />
            ))}
          </p>
        )}
      </div>
      {stage !== 4 && <div className="tv-scanlines" aria-hidden="true" />}
    </main>
  )
}
