import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { calendarCells } from '../calendar/logic'
import { puzzleDay } from '../words/logic'
import type { Board as BoardData, BoardDay } from './api'
import DebugInfo from './DebugInfo'
import { JustOpened, OpenTogether, PresentsLeft, WhoseTurn } from './Opening'
import { useFilledRows, useFittedClues } from './fit'
import {
  barMs,
  bestDetail,
  countdownWords,
  messageAt,
  puzzleName,
  solveClock,
  solveWhen,
  startTurns,
  STATUS,
  togglePause,
  turnBy,
  turnEnded,
  wrongTries,
  type Message,
} from './logic'

type Games = NonNullable<BoardData['games']>

const FIRST_MESSAGE_MS = 4_000
const MESSAGE_GAP_MS = 25_000
const MESSAGE_HOLD_MS = 15_000
const TYPE_MS = 70

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// The screens take turns, and can be changed by hand or with the arrow keys.
function useTurns(keys: string[]) {
  const count = keys.length
  const [turns, setTurns] = useState(() => startTurns(Date.now()))
  // New data may add or drop a screen: the one up stays up.
  const before = useRef(keys)
  useLayoutEffect(() => {
    const key = before.current[turns.shown % Math.max(1, before.current.length)]
    before.current = keys
    const at = keys.indexOf(key)
    if (at >= 0 && at !== turns.shown) setTurns((t) => ({ ...t, shown: at }))
  }, [keys.join()])
  const several = count > 1
  useEffect(() => {
    if (!several) return
    const timer = setTimeout(() => setTurns((t) => turnEnded(t, count, Date.now())), Math.max(0, turns.until - Date.now()))
    return () => clearTimeout(timer)
  }, [turns, count])
  const step = (by: 1 | -1) => setTurns((t) => turnBy(t, by, count, Date.now()))
  useEffect(() => {
    if (!several) return
    const onKey = (e: KeyboardEvent) => {
      // Alt and Command with an arrow are the browser's own.
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
      e.preventDefault()
      step(e.key === 'ArrowLeft' ? -1 : 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [count])
  return {
    shown: turns.shown % Math.max(1, count),
    paused: turns.paused,
    barMs: barMs(turns),
    // New with every turn, so the bar starts from empty.
    turn: turns.until,
    step,
    pause: () => setTurns((t) => togglePause(t, Date.now())),
  }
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
      <table className="tv-table tv-rows">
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
              <td className="tv-name tv-fit">{p.name}</td>
              <td>{p.games}%</td>
              <td>{p.gifts}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}

function DailyGames({ games }: { games: Games }) {
  return (
    <section className="tv-box">
      <h2>Daily games solved today</h2>
      <div className="tv-rows">
        {games.puzzles.length === 0 && <p className="tv-muted">No games today.</p>}
        {games.puzzles.map((puzzle) => (
          <div key={puzzleName(puzzle)} className="tv-puzzle">
            <h3>{puzzleName(puzzle)}</h3>
            <p className={puzzle.solvers.length ? '' : 'tv-muted'}>{puzzle.solvers.join(', ') || 'Nobody yet'}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

// Story puzzles, by number only: not everyone has solved them.
export function StoryPuzzles({ puzzles }: { puzzles: Games['storyPuzzles'] }) {
  const ref = useFilledRows(0.6, 1.8)
  return (
    <div className="tv-box tv-story" ref={ref}>
      <h2>
        Puzzles unlocked: <span className="tv-big">{puzzles.numbers.length}</span>
      </h2>
      <table className="tv-table tv-solves tv-rows">
        <thead>
          <tr>
            <th />
            {puzzles.numbers.map((n) => (
              <th key={n} scope="col" className="tv-fit">
                <span className="sr-only">Puzzle </span>
                {n}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {puzzles.players.map((p) => (
            <tr key={p.name}>
              <th scope="row" className="tv-name tv-fit">
                {p.name}
              </th>
              {puzzles.numbers.map((n) => (
                <td key={n}>
                  {p.solved.includes(n) ? (
                    <span className="tv-solved" role="img" aria-label="Solved">
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M5 13l5 5 9-11" />
                      </svg>
                    </span>
                  ) : (
                    <span className="tv-unsolved" role="img" aria-label="Not solved" />
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function TodaysBest({ games }: { games: Games }) {
  const ref = useFilledRows(0.6, 1.7)
  return (
    <div className="tv-box tv-story" ref={ref}>
      <h2>Today&apos;s best</h2>
      {games.best.length === 0 ? (
        <p className="tv-muted">No games today.</p>
      ) : (
        <table className="tv-table tv-rows tv-records tv-best">
          <thead>
            <tr>
              <th scope="col">Game</th>
              <th scope="col">First</th>
              <th scope="col">Best</th>
            </tr>
          </thead>
          <tbody>
            {games.best.map((game) => (
              <tr key={puzzleName(game)}>
                <th scope="row">{puzzleName(game)}</th>
                {game.first ? (
                  <>
                    <td>
                      <span className="tv-nowrap">{game.first.name}</span>{' '}
                      <span className="tv-detail tv-nowrap">{solveClock(game.first.at)}</span>
                    </td>
                    <td>
                      {game.best.map((solver) => (
                        <span key={solver.name} className="tv-winner">
                          <span className="tv-nowrap">{solver.name}</span>{' '}
                          <span className="tv-detail">{bestDetail(game.kind, solver)}</span>
                        </span>
                      ))}
                    </td>
                  </>
                ) : (
                  <td colSpan={2} className="tv-muted">
                    Nobody yet
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}

// By number only, as on "Puzzles unlocked". The oldest are left off when they don't fit.
function FirstToSolve({ solves, today }: { solves: Games['firstSolves']; today: string }) {
  const ref = useFilledRows(0.8, 1.8)
  return (
    <div className="tv-box tv-story" ref={ref}>
      <h2>First to solve</h2>
      <table className="tv-table tv-rows tv-records tv-firsts">
        <tbody>
          {solves.map((s) => (
            <tr key={s.number} data-trim>
              <th scope="row">Puzzle {s.number}</th>
              <td className="tv-nowrap">{s.name}</td>
              <td className="tv-nowrap">{solveWhen(s.at, today)}</td>
              <td className="tv-detail">{wrongTries(s.wrong)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

// Two boxes side by side, their rows sized together.
function Columns({ children }: { children: ReactNode }) {
  const ref = useFilledRows(0.8, 1.7)
  return (
    <div className="tv-columns" ref={ref}>
      {children}
    </div>
  )
}

function Gifts({ board }: { board: BoardData }) {
  const progress = board.games?.progress
  return (
    <section className="tv-box">
      <h2>Gifts registered</h2>
      <div className="tv-rows">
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
              <span className="tv-name tv-fit">{p.name}</span>
              <span>{p.gifts}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function Clues({ games }: { games: Games }) {
  const { found, latest, shared } = games.clues
  const ref = useFittedClues()
  return (
    <section className="tv-box tv-clues">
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
          <div className="tv-clue-list" ref={ref}>
            {shared.map((text, i) => (
              <p key={i} className="tv-clue">
                {text}
              </p>
            ))}
          </div>
        </>
      )}
    </section>
  )
}

const ICONS = {
  previous: <path d="M15 5l-7 7 7 7" />,
  next: <path d="M9 5l7 7-7 7" />,
  pause: <path d="M9 5v14M15 5v14" />,
  play: <path className="tv-fill" d="M8 5l11 7-11 7z" />,
}

function ScreenButton({ label, icon, onClick }: { label: string; icon: keyof typeof ICONS; onClick: () => void }) {
  return (
    <button type="button" className="tv-button" aria-label={label} title={label} onClick={onClick}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        {ICONS[icon]}
      </svg>
    </button>
  )
}

/** The status board. Nothing scrolls: the screens take turns, or are changed by hand. */
export default function Board({ board, offline }: { board: BoardData; offline: boolean }) {
  const { games, stage, daysLeft, opening } = board
  const panels = opening
    ? [
        // A server from before the turns sends `next` with no items.
        ...(opening.next[0]?.items ? [<WhoseTurn key="next" turns={opening.next} />] : []),
        <PresentsLeft key="left" opening={opening} remaining={board.remaining ?? 0} />,
        ...(opening.together.length ? [<OpenTogether key="together" sets={opening.together} />] : []),
        ...(opening.latest.length ? [<JustOpened key="latest" latest={opening.latest} />] : []),
      ]
    : games
    ? [
        <Calendar key="calendar" games={games} today={board.today} />,
        <Columns key="family">
          <Leaderboard games={games} />
          <DailyGames games={games} />
        </Columns>,
        <TodaysBest key="best" games={games} />,
        <Columns key="gifts">
          <Gifts board={board} />
          <Clues games={games} />
        </Columns>,
        // Last, so that their coming does not renumber the others.
        ...(games.storyPuzzles.numbers.length ? [<StoryPuzzles key="story" puzzles={games.storyPuzzles} />] : []),
        ...(games.firstSolves.length ? [<FirstToSolve key="firsts" solves={games.firstSolves} today={board.today} />] : []),
      ]
    : []
  const { shown, paused, barMs, turn, step, pause } = useTurns(panels.map((panel) => String(panel.key)))

  return (
    <main className={`tv tv-stage${stage}${offline ? ' tv-offline' : ''}`}>
      <header className="tv-header">
        <div>
          <h1 className="tv-title">{board.systemName}</h1>
          <p className="tv-status">{STATUS[stage]}</p>
        </div>
        {(games || opening) && <Countdown daysLeft={daysLeft} />}
      </header>

      {panels.length ? (
        <div className="tv-main">{panels[shown]}</div>
      ) : (
        <div className="tv-main tv-waiting">
          <Countdown daysLeft={daysLeft} />
          <Gifts board={board} />
        </div>
      )}

      {games ? <Messages games={games} restored={stage === 4} /> : <footer />}
      <div className="tv-marks">
        {offline && <p role="status" className="tv-lost">No signal: showing the last picture</p>}
        {panels.length > 1 && (
          <div className="tv-controls">
            <DebugInfo />
            <div className="tv-where">
              <p role="status">{paused ? 'Paused' : ''}</p>
              <p aria-hidden="true">
                {panels.map((_, i) => (
                  <span key={i} className={i === shown ? 'tv-dot tv-dot-on' : 'tv-dot'} />
                ))}
              </p>
            </div>
            <ScreenButton label="Previous screen" icon="previous" onClick={() => step(-1)} />
            <ScreenButton label={paused ? 'Play' : 'Pause'} icon={paused ? 'play' : 'pause'} onClick={pause} />
            <ScreenButton label="Next screen" icon="next" onClick={() => step(1)} />
          </div>
        )}
      </div>
      {panels.length > 1 && barMs !== null && (
        <div key={turn} className="tv-turn" style={{ animationDuration: `${barMs}ms` }} aria-hidden="true" />
      )}
      {stage !== 4 && <div className="tv-scanlines" aria-hidden="true" />}
    </main>
  )
}
