import { useState } from 'react'
import { usePolled } from '../player/poll'
import { OnTv } from './OnTv'
import { remoteRequest, type RemoteGame, type RemoteView, type Status } from './remoteApi'
import { SymbolArt, puzzleName } from './symbols'

const POLL_MS = 2_000

const KIND_NAMES = { message: 'Message', 'roll-call': 'Roll call', quiz: 'Quiz', 'how-well': 'How well do you know', 'scan-order': 'Scan in order', 'scan-together': 'Scan together', 'first-scan': 'First to scan', puzzle: 'Puzzle' }
const STATUS_NAMES: Record<Status, string> = {
  'not-played': 'Not played',
  running: 'Running',
  solved: 'Solved',
  'ended-early': 'Ended early',
  skipped: 'Skipped',
}
const STATUS_COLORS: Record<Status, string> = {
  'not-played': 'bg-gray-700',
  running: 'bg-blue-700',
  solved: 'bg-green-700',
  'ended-early': 'bg-amber-700',
  skipped: 'bg-gray-600',
}

const PLAIN = 'rounded-lg bg-gray-700 px-3 py-2 disabled:opacity-40'
const MAIN = 'rounded-lg bg-violet-600 px-3 py-2 font-semibold disabled:opacity-40'
const GOOD = 'rounded-lg bg-green-700 px-3 py-2 font-semibold text-white disabled:opacity-40'
const BAD = 'rounded-lg bg-red-700 px-3 py-2 font-semibold text-white disabled:opacity-40'

// The step of a game still getting ready, which can't be finished.
const notBegun = (game: RemoteGame) => game.step === -2

const over = (game: RemoteGame) => game.status === 'solved' || game.status === 'ended-early'

const Badge = ({ status }: { status: Status }) => (
  <span className={`rounded px-2 py-0.5 text-xs text-white ${STATUS_COLORS[status]}`}>{STATUS_NAMES[status]}</span>
)

const QUIET = 'rounded-lg border border-gray-600 px-3 py-1 text-sm text-gray-300 disabled:opacity-40'

// How the game on the TV ends. A message has nothing to solve: one button moves on.
export function EndButtons({ game, last, finish, end, disabled }: {
  game: RemoteGame
  last: boolean
  finish: () => void
  end: (what: 'end' | 'end-and-next') => void
  disabled: boolean
}) {
  if (game.kind === 'message') {
    return (
      <div className="flex flex-col gap-4">
        <button type="button" className={`${MAIN} py-5 text-2xl`} disabled={disabled} onClick={() => end('end-and-next')}>
          {last ? 'Done' : 'Next'}
        </button>
        {!last && (
          <button type="button" className={`${QUIET} self-end`} disabled={disabled} onClick={() => end('end')}>End early</button>
        )}
      </div>
    )
  }
  return (
    <div className="grid grid-cols-2 gap-2">
      {!notBegun(game) && <button type="button" className={GOOD} disabled={disabled} onClick={finish}>Finish (solved)</button>}
      <button type="button" className={`${BAD} ${notBegun(game) ? 'col-span-2' : ''}`} disabled={disabled} onClick={() => end('end')}>End early</button>
      <button type="button" className={`${BAD} col-span-2`} disabled={disabled} onClick={() => end('end-and-next')}>
        End and go to the next
      </button>
    </div>
  )
}

// The running game's step: who is still to answer, and moving it on.
function RoundControls({ round, now, move, addTime, disabled }: {
  round: NonNullable<RemoteView['round']>
  now: number
  move: () => void
  addTime: () => void
  disabled: boolean
}) {
  const reveal = round.phase === 'reveal'
  const left = round.endsAt ? Math.max(0, Math.ceil((Date.parse(round.endsAt) - now) / 1000)) : null
  const label = !reveal
    ? round.phase === 'pick' ? 'End round (skip this question)' : 'End round and reveal'
    : round.number < round.total ? 'Next question' : 'Final scores'
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm text-gray-300">
        Question {round.number} of {round.total}: {reveal ? 'revealed' : `waiting for ${round.waiting.join(', ')}`}
        {left !== null && `, about ${left}s left`}
      </p>
      <button type="button" className={`${MAIN} py-3`} disabled={disabled} onClick={move}>{label}</button>
      {round.endsAt && (
        <button type="button" className={PLAIN} disabled={disabled} onClick={addTime}>Add 30 seconds</button>
      )}
    </div>
  )
}

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`

// Scan together: the clock, its limit, and each player.
function TogetherControls({ together, running, mark, excuse, setLimit, disabled }: {
  together: NonNullable<RemoteView['together']>
  running: boolean
  mark: (userId: number) => void
  excuse: (userId: number) => void
  setLimit: (seconds: number) => void
  disabled: boolean
}) {
  const [draft, setDraft] = useState<string | null>(null)
  const seconds = Number(draft ?? together.limit)
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm text-gray-300">
        Try {together.tries}:{' '}
        {together.secondsLeft === null ? `the clock (${clock(together.limit)}) starts at the first scan` : `${clock(together.secondsLeft)} left`}
      </p>
      <form
        className="flex flex-wrap items-center gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          setLimit(seconds)
          setDraft(null)
        }}
      >
        <label className="flex items-center gap-2 text-sm text-gray-300">
          Time limit (seconds)
          <input
            type="number"
            min={5}
            max={3600}
            required
            className="w-24 rounded-lg border border-gray-600 bg-gray-900 p-2 text-base text-white"
            value={draft ?? String(together.limit)}
            onChange={(e) => setDraft(e.target.value)}
          />
        </label>
        <button type="submit" className={PLAIN} disabled={disabled || seconds === together.limit}>Change</button>
      </form>
      <ul className="flex flex-col gap-2">
        {together.players.map((p) => (
          <li key={p.userId} className="flex items-center justify-between gap-2">
            <span className="min-w-0 break-words">
              {p.name}
              <span className="text-sm text-gray-400">: {p.excused ? 'excused' : p.in ? 'in' : 'missing'}</span>
            </span>
            {running && !p.excused && !p.in && (
              <span className="flex shrink-0 gap-1">
                <button type="button" className={MAIN} aria-label={`Mark ${p.name} done`} disabled={disabled} onClick={() => mark(p.userId)}>Done</button>
                <button type="button" className={PLAIN} aria-label={`Excuse ${p.name}`} disabled={disabled} onClick={() => excuse(p.userId)}>Excuse</button>
              </span>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}

// First to scan: the round, its hints, and moving it on.
function FirstControls({ first, running, start, hint, skip, disabled }: {
  first: NonNullable<RemoteView['first']>
  running: boolean
  start: () => void
  hint: () => void
  skip: () => void
  disabled: boolean
}) {
  const { number, total, phase } = first
  const state = phase === 'open' ? 'waiting for a scan' : phase === 'found' ? `found by ${first.winner}` : 'skipped'
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm text-gray-300">
        {phase === 'ready' ? `Not started: ${total} ${total === 1 ? 'round' : 'rounds'}` : `Round ${number} of ${total}: ${state}`}
      </p>
      {first.clue && <p className="whitespace-pre-wrap break-words">{first.clue}</p>}
      {first.hints.map((h, i) => (
        <p key={i} className="text-sm break-words text-amber-300">Hint {i + 1}: {h}</p>
      ))}
      {running && phase === 'open' && (
        <>
          {first.nextHint && (
            <>
              <p className="text-sm break-words text-gray-400">Next hint: {first.nextHint}</p>
              <button type="button" className={`${MAIN} py-3`} disabled={disabled} onClick={hint}>Show the next hint</button>
            </>
          )}
          <button type="button" className={PLAIN} disabled={disabled} onClick={skip}>Skip this round</button>
        </>
      )}
      {running && phase !== 'open' && number < total && (
        <button type="button" className={`${MAIN} py-3`} disabled={disabled} onClick={start}>Start round {number + 1}</button>
      )}
    </div>
  )
}

const SOLVE_BY = { answer: 'a typed answer', scan: 'a scan', test: 'the service panel', remote: 'your button' }

// A hint in the Remote's own words. The box empties only once it was sent.
function OwnHint({ name, send, disabled }: { name: string; send: (text: string) => Promise<boolean>; disabled: boolean }) {
  const [draft, setDraft] = useState('')
  return (
    <form
      className="flex flex-col gap-1"
      onSubmit={async (e) => {
        e.preventDefault()
        const sending = draft
        // Anything typed since stays.
        if (await send(sending)) setDraft((now) => (now === sending ? '' : now))
      }}
    >
      <label className="flex flex-col gap-1 text-sm text-gray-300">
        Your own hint
        <textarea
          aria-label={`Your own hint for ${name}`}
          className="rounded-lg border border-gray-600 bg-gray-900 p-2 text-base text-white"
          rows={2}
          maxLength={300}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
        />
      </label>
      <button type="submit" className={`${MAIN} self-start`} aria-label={`Send your own hint for ${name}`} disabled={disabled || !draft.trim()}>Send</button>
    </form>
  )
}

// A puzzle step: each puzzle, and every answer tried.
function PuzzleControls({ puzzle, running, solve, hint, disabled }: {
  puzzle: NonNullable<RemoteView['puzzle']>
  running: boolean
  solve: (symbol: string) => void
  hint: (symbol: string, what: { hint: number } | { text: string }) => Promise<boolean>
  disabled: boolean
}) {
  const nameOf = (symbol: string) => puzzleName(puzzle.puzzles.find((p) => p.symbol === symbol) ?? { symbol })
  return (
    <div className="flex flex-col gap-2">
      <ul className="flex flex-col gap-2">
        {puzzle.puzzles.map((p) => (
          <li key={p.symbol} className="flex flex-col gap-1 rounded-lg border border-gray-600 p-2">
            <p className="flex items-center gap-2">
              <SymbolArt symbol={p.symbol} className="size-6 shrink-0" />
              <span className="font-semibold">{puzzleName(p)}</span>
              <span className={`text-sm ${p.solved ? 'text-green-400' : 'text-gray-400'}`}>
                {p.solved
                  ? p.by ? `solved by ${p.by}` : 'solved'
                  : p.waiting.length
                    ? `not open yet, waits for ${p.waiting.map(nameOf).join(', ')}`
                    : `open, solved by ${SOLVE_BY[p.solve]}`}
              </span>
            </p>
            {p.clue && <p className="text-sm whitespace-pre-wrap break-words">{p.clue}</p>}
            {running && !p.solved && !p.waiting.length ? (
              <>
                {p.written.length > 0 && (
                  <ol aria-label={`Hints for ${puzzleName(p)}`} className="flex flex-col gap-2">
                    {p.written.map((h, i) => (
                      <li key={i} className="flex items-start justify-between gap-2 text-sm">
                        <span className={`min-w-0 break-words ${h.sent ? 'text-amber-300' : 'text-gray-200'}`}>
                          {i + 1}. {h.text}
                        </span>
                        {h.sent ? (
                          <span className="shrink-0 text-amber-300">Sent</span>
                        ) : (
                          <span className="flex shrink-0 items-center gap-2">
                            <span className="text-gray-400">Not sent</span>
                            <button type="button" className={MAIN} aria-label={`Send hint ${i + 1} for ${puzzleName(p)}`} disabled={disabled} onClick={() => hint(p.symbol, { hint: i })}>Send</button>
                          </span>
                        )}
                      </li>
                    ))}
                  </ol>
                )}
                {p.hints.length > 0 && (
                  <>
                    <p className="text-sm font-semibold">Sent, as the players see them</p>
                    {p.hints.map((h, i) => (
                      <p key={i} className="text-sm break-words text-amber-300">Hint {i + 1}: {h}</p>
                    ))}
                  </>
                )}
                <OwnHint name={puzzleName(p)} disabled={disabled} send={(text) => hint(p.symbol, { text })} />
              </>
            ) : (
              p.hints.map((h, i) => (
                <p key={i} className="text-sm break-words text-amber-300">Hint {i + 1}: {h}</p>
              ))
            )}
            {running && !p.solved && (
              <button type="button" className={`${GOOD} self-start`} aria-label={`Mark ${puzzleName(p)} solved`} disabled={disabled} onClick={() => solve(p.symbol)}>They solved it</button>
            )}
          </li>
        ))}
      </ul>
      <p className="text-sm font-semibold">Answers tried{puzzle.attempts.length === 0 && ': none yet'}</p>
      <ul className="flex max-h-48 flex-col gap-1 overflow-y-auto text-sm">
        {puzzle.attempts.map((a, i) => (
          <li key={puzzle.attempts.length - i} className="break-words">
            <span className={a.right ? 'text-green-400' : 'text-red-400'}>{a.right ? 'Right' : 'Wrong'}</span>
            {`: ${a.name ?? 'Someone'}, ${nameOf(a.symbol)}: `}
            <span className="font-mono">{a.answer}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

const load = async () => {
  const [view, pass] = await Promise.all([
    remoteRequest<RemoteView>('/finale'),
    remoteRequest<{ terminals: unknown[] }>('/terminal'),
  ])
  return { view, screens: pass.terminals.length }
}

// The words of a message game, typed or changed while it is up or before.
function MessageText({ game, save, busy }: { game: RemoteGame; save: (text: string) => void; busy: boolean }) {
  const [draft, setDraft] = useState<string | null>(null)
  const text = draft ?? game.text
  return (
    <div className="flex flex-col gap-1">
      <label className="flex flex-col gap-1 text-sm text-gray-300">
        Words on the TV
        <textarea
          className="rounded-lg border border-gray-600 bg-gray-900 p-2 text-base text-white"
          rows={3}
          maxLength={2000}
          value={text}
          onChange={(e) => setDraft(e.target.value)}
        />
      </label>
      <button type="button" className={`${PLAIN} self-start`} disabled={busy || text.trim() === game.text} onClick={() => save(text)}>
        Save words
      </button>
    </div>
  )
}

/** The finale's Remote: the switch, what the TV shows and the list of games. */
export default function RemotePage() {
  const [round, setRound] = useState(0)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const { data, error } = usePolled(load, round, POLL_MS)

  if (!data) return <p className="p-4">{error || 'Loading...'}</p>
  const { view, screens } = data
  const { on, games, screen } = view
  const current = games.find((g) => g.id === view.currentGameId)
  const next = games.find((g) => g.id === view.nextGameId)
  const offScreen = games.filter((g) => g.status === 'running' && g.id !== view.currentGameId)
  const currentRunning = current?.status === 'running'

  const run = async (path: string, method = 'POST', body?: unknown) => {
    setBusy(true)
    setMessage('')
    let ok = true
    try {
      await remoteRequest(path, method, body)
    } catch (e) {
      ok = false
      setMessage((e as Error).message)
    }
    setRound((n) => n + 1)
    setBusy(false)
    return ok
  }
  const act = (game: RemoteGame, what: string) => run(`/finale/games/${game.id}/${what}`)
  const ask = (question: string, then: () => void) => window.confirm(question) && then()

  const notRestored = (game: RemoteGame, doing: string) => `"${game.title}" restores the system when solved. ${doing} will NOT restore it.`
  const finish = (game: RemoteGame) =>
    game.restoreSystem ? ask(`Finish "${game.title}" as solved? This RESTORES THE SYSTEM.`, () => act(game, 'finish')) : act(game, 'finish')
  const end = (game: RemoteGame, what: 'end' | 'end-and-next') =>
    game.restoreSystem ? ask(`${notRestored(game, 'Ending it early')} End it?`, () => act(game, what)) : act(game, what)
  const skip = (game: RemoteGame) =>
    game.restoreSystem ? ask(`${notRestored(game, 'Skipping it')} Skip it?`, () => act(game, 'skip')) : act(game, 'skip')
  const skipAhead = (game: RemoteGame) => {
    const marked = games.slice(0, games.indexOf(game)).find((g) => g.status === 'not-played' && g.restoreSystem)
    return marked ? ask(`${notRestored(marked, 'Skipping it')} Skip ahead?`, () => act(game, 'skip-ahead')) : act(game, 'skip-ahead')
  }
  const restart = (game: RemoteGame) => ask(`Start "${game.title}" over? Its progress is lost.`, () => act(game, 'restart'))
  const move = (from: number, to: number) => {
    const ids = games.map((g) => g.id)
    ids.splice(to, 0, ...ids.splice(from, 1))
    run('/finale/games/order', 'PUT', { ids })
  }
  const saveText = (game: RemoteGame, text: string) => run(`/finale/games/${game.id}`, 'PUT', { text })
  const off = busy || !on

  const onTv = view.repair
    ? `the repair animation for ${puzzleName(view.repair)}`
    : view.test?.up
    ? 'the test mode'
    : view.picture
    ? `the picture for ${puzzleName(view.pictures.find((p) => p.gameId === view.picture!.gameId && p.symbol === view.picture!.symbol) ?? view.picture)}`
    : screen === 'off'
      ? 'the status board (the finale is off)'
      : screen === 'begun'
        ? '"The finale has begun"'
        : screen === 'board'
          ? 'the status board, saying the finale is on'
          : screen === 'restore'
            ? 'the restore progress screen'
            : `"${current?.title}"`

  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-4 p-4">
      <h1 className="text-xl font-bold">Remote</h1>
      <label className={`flex items-center gap-3 rounded-lg border-2 p-3 ${on ? 'border-green-400 bg-green-900' : 'border-gray-600 bg-gray-800'}`}>
        <input
          type="checkbox"
          role="switch"
          className="size-5"
          checked={on}
          disabled={busy}
          onChange={() =>
            ask(
              on
                ? 'Turn the finale off? Phones lose it and the TV goes back to the status board. Progress is kept.'
                : 'Start the finale? Phones get the banner and the TV says it has begun. No game starts.',
              () => run('/finale', 'PUT', { on: !on })
            )
          }
        />
        <span>
          <span className="block font-semibold">The finale is {on ? 'on' : 'off'}</span>
          <span className="block text-sm text-gray-300">{on ? 'The family can play.' : 'The family sees nothing of it.'}</span>
        </span>
      </label>

      <p>
        On the TV: <strong>{onTv}</strong>. System restore: <strong>{view.restorePercent}%</strong>
      </p>
      {(message || error) && (
        <p role="alert" className="sticky top-0 z-10 rounded-lg bg-amber-400 p-3 text-gray-900">
          {message || `Not up to date: ${error}`}
        </p>
      )}

      {offScreen.map((game) => (
        <section key={game.id} className="flex flex-col gap-2 rounded-lg border-2 border-amber-400 p-3">
          <p className="font-semibold text-amber-300">Still running, NOT on the TV: {game.title}</p>
          <p className="text-sm text-gray-300">Next never goes back to it.</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={MAIN} disabled={off} onClick={() => act(game, 'start')}>Back to it</button>
            {game.kind !== 'message' && !notBegun(game) && <button type="button" className={GOOD} disabled={off} onClick={() => finish(game)}>Finish (solved)</button>}
            <button type="button" className={game.kind === 'message' ? QUIET : BAD} disabled={off} onClick={() => end(game, 'end')}>End early</button>
          </div>
        </section>
      ))}

      {on && view.repair && (
        <section aria-label="Repair animation" className="flex flex-col gap-2 rounded-lg border-2 border-blue-400 p-3">
          <h2 className="font-semibold">Repair animation: {puzzleName(view.repair)}</h2>
          <button type="button" className={`${PLAIN} py-3`} disabled={off} onClick={() => run('/finale/repair/skip', 'POST', { gameId: view.repair!.gameId, symbol: view.repair!.symbol })}>
            Skip the animation
          </button>
        </section>
      )}

      {on && view.test && (
        <section aria-label="Test mode" className="flex flex-col gap-2 rounded-lg border border-gray-600 p-3">
          <h2 className="font-semibold">Test mode</h2>
          <button type="button" className={view.test.up ? PLAIN : MAIN} disabled={off} onClick={() => run('/finale/test', 'POST', { on: !view.test!.up })}>
            {view.test.up
              ? 'Stop the test'
              : !view.puzzle || view.puzzle.puzzles.some((p) => p.solve === 'test' && p.solved)
                ? 'Show the display screen'
                : 'Show the display screen and solve SELF-TEST'}
          </button>
        </section>
      )}

      {on && view.pictures.length > 0 && (
        <OnTv pictures={view.pictures} testUp={view.test?.up} waiting={view.tvWaiting} disabled={off} pick={(body) => run('/finale/picture', 'POST', body)} />
      )}

      {on && current && (
        <section aria-label="Current game" className="flex flex-col gap-3 rounded-lg border-2 border-blue-400 bg-gray-800 p-3">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-bold">{current.title}</h2>
            <Badge status={current.status} />
            <span className="text-sm text-gray-300">{KIND_NAMES[current.kind]}</span>
          </div>
          {current.systems.length > 0 && <p className="text-sm break-words text-gray-300">Repairs: {current.systems.join(', ')}</p>}
          {!current.playable && <p className="text-sm text-amber-300">This kind can't be played yet: the TV shows only its title.</p>}
          {current.restoreSystem && (
            <p className="text-sm text-amber-300">Solving or finishing this game restores the system. Ending or skipping it does not.</p>
          )}
          {current.kind === 'message' && <MessageText key={current.id} game={current} busy={busy} save={(t) => saveText(current, t)} />}
          {view.ready && (
            <div className="flex flex-col gap-2">
              <p className="text-sm text-gray-300">
                Getting ready: {view.ready.waiting.length ? `waiting for ${view.ready.waiting.join(', ')}` : 'everyone is ready'}
              </p>
              <button type="button" className={`${MAIN} py-3`} disabled={off} onClick={() => act(current, 'start-now')}>
                Start now
              </button>
            </div>
          )}
          {view.scan && (
            <div className="flex flex-col gap-2">
              <p className="text-sm text-gray-300">
                {view.scan.right} of {view.scan.total} done, try {view.scan.tries}
                {currentRunning && view.scan.next && `. Next: ${view.scan.next}`}
              </p>
              {view.scan.decoys.length > 0 && <p className="text-sm text-gray-300">Wrong modules: {view.scan.decoys.join(', ')}</p>}
              {currentRunning && (
                <button
                  type="button"
                  className={`${MAIN} py-3`}
                  disabled={off}
                  onClick={() => run(`/finale/games/${current.id}/mark`, 'POST', { right: view.scan!.right })}
                >
                  Mark the next item done
                </button>
              )}
            </div>
          )}
          {view.puzzle && (
            <PuzzleControls
              key={current.id}
              puzzle={view.puzzle}
              running={currentRunning}
              disabled={off}
              solve={(symbol) => run(`/finale/games/${current.id}/mark`, 'POST', { puzzle: symbol })}
              hint={(symbol, what) => run(`/finale/games/${current.id}/hint`, 'POST', { puzzle: symbol, ...what })}
            />
          )}
          {view.first && (
            <FirstControls
              first={view.first}
              running={currentRunning}
              disabled={off}
              start={() => run(`/finale/games/${current.id}/advance`, 'POST', { step: view.first!.number })}
              hint={() => run(`/finale/games/${current.id}/hint`, 'POST', { step: view.first!.number, shown: view.first!.hints.length })}
              skip={() => ask('Skip this round? Nobody gets the point.', () => run(`/finale/games/${current.id}/skip-round`, 'POST', { step: view.first!.number }))}
            />
          )}
          {view.together && (
            <TogetherControls
              key={current.id}
              together={view.together}
              running={currentRunning}
              disabled={off}
              mark={(userId) => run(`/finale/games/${current.id}/mark`, 'POST', { userId })}
              excuse={(userId) => {
                const name = view.together!.players.find((p) => p.userId === userId)?.name
                ask(`Excuse ${name}? They are not needed until this game is started over.`, () =>
                  run(`/finale/games/${current.id}/excuse`, 'POST', { userId })
                )
              }}
              setLimit={(seconds) => run(`/finale/games/${current.id}/time-limit`, 'POST', { seconds })}
            />
          )}
          {currentRunning && view.round && (
            <RoundControls
              round={view.round}
              now={Date.now()}
              disabled={off}
              move={() => run(`/finale/games/${current.id}/advance`, 'POST', { step: current.step })}
              addTime={() => run(`/finale/games/${current.id}/add-time`, 'POST', { step: current.step, endsAt: view.round!.endsAt })}
            />
          )}
          {currentRunning && (
            <EndButtons game={current} last={!next} disabled={off} finish={() => finish(current)} end={(what) => end(current, what)} />
          )}
          <button type="button" className={`${PLAIN} self-start`} disabled={off} onClick={() => restart(current)}>Start over</button>
        </section>
      )}

      <div className="flex flex-col gap-2">
        {on && view.after && (
          <p role="status" className="rounded-lg border-2 border-green-400 bg-green-900 p-3 font-semibold text-white">
            {view.after.done}{' '}
            {view.after.next === null
              ? 'Nothing is left.'
              : view.after.seconds !== null
                ? `${view.after.next} starts in ${view.after.seconds} s, or press Next to start it now.`
                : `Press Next for: ${view.after.next}`}
          </p>
        )}
        {/* A message on the TV has its own Next above: not two of them. */}
        {!(on && currentRunning && current?.kind === 'message') && (
          <>
            <button type="button" className={`${MAIN} py-4 text-lg`} disabled={off || !next || currentRunning} onClick={() => run('/finale/next')}>
              {next ? `Next: ${next.title}` : 'No more games to play'}
            </button>
            {on && currentRunning && next && <p className="text-sm text-gray-400">Next waits until the game on the TV is over.</p>}
          </>
        )}
        <button type="button" className={PLAIN} disabled={off || screen === 'board'} onClick={() => run('/finale/board')}>
          Show the status board
        </button>
      </div>

      <section className="flex flex-col gap-2">
        <h2 className="font-semibold">Games, in order</h2>
        {games.length === 0 && <p className="text-gray-400">No games yet. They are built through the admin API.</p>}
        <ol className="flex flex-col gap-2">
          {games.map((game, i) => (
            <li key={game.id} className={`flex flex-col gap-2 rounded-lg border p-3 ${game.id === view.currentGameId ? 'border-blue-400' : 'border-gray-700'}`}>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-semibold break-words">{i + 1}. {game.title}</p>
                  <p className="flex flex-wrap items-center gap-2 text-sm text-gray-400">
                    <Badge status={game.status} />
                    {KIND_NAMES[game.kind]}
                    {!game.playable && <span className="text-amber-300">not playable yet</span>}
                    {game.restoreSystem && <span className="text-amber-300">restores the system</span>}
                    {!game.counts && <span>just for fun</span>}
                    {game.systems.length > 0 && <span className="break-words">repairs {game.systems.join(', ')}</span>}
                  </p>
                </div>
                <div className="flex shrink-0 gap-1">
                  <button type="button" className={PLAIN} aria-label={`Move ${game.title} up`} disabled={busy || i === 0} onClick={() => move(i, i - 1)}>Up</button>
                  <button type="button" className={PLAIN} aria-label={`Move ${game.title} down`} disabled={busy || i === games.length - 1} onClick={() => move(i, i + 1)}>Down</button>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 text-sm">
                {over(game) && <button type="button" className={PLAIN} disabled={off} onClick={() => restart(game)}>Start over</button>}
                {(game.status === 'not-played' || game.status === 'skipped') && (
                  <>
                    <button type="button" className={MAIN} disabled={off} onClick={() => act(game, 'start')}>Start</button>
                    {game.status === 'skipped' ? (
                      <button type="button" className={PLAIN} disabled={off} onClick={() => act(game, 'unskip')}>Bring back</button>
                    ) : (
                      <button type="button" className={PLAIN} disabled={off} onClick={() => skip(game)}>Skip</button>
                    )}
                    {game.id !== view.nextGameId && (
                      <button type="button" className={PLAIN} disabled={off} onClick={() => skipAhead(game)}>Skip to here</button>
                    )}
                  </>
                )}
              </div>
              {game.kind === 'message' && game.id !== view.currentGameId && (
                <details>
                  <summary className="text-sm text-gray-300">Words</summary>
                  <MessageText game={game} busy={busy} save={(t) => saveText(game, t)} />
                </details>
              )}
            </li>
          ))}
        </ol>
      </section>

      <section className="flex flex-col gap-2 border-t border-gray-700 pt-4">
        <a href="/terminal/preview" target="_blank" rel="noreferrer" className="rounded-lg border border-gray-600 px-3 py-2 text-center">
          Preview the TV in a new tab
        </a>
        <button
          type="button"
          className={BAD}
          disabled={busy}
          onClick={() =>
            ask(
              `Start everything over? Every game goes back to not played.${view.restoredByFinale ? ' The system restore, which the finale turned on, is turned off again.' : ''}`,
              () => run('/finale/reset')
            )
          }
        >
          Start everything over
        </button>
        <p className="text-sm text-gray-400">{screens === 0 ? 'No TV is connected.' : screens === 1 ? 'A TV is connected.' : `${screens} screens are connected.`}</p>
        <button
          type="button"
          className={PLAIN}
          disabled={busy || !screens}
          onClick={() => ask('End every TV pass? Each screen goes back to a code.', () => run('/terminal', 'DELETE'))}
        >
          End all TV passes
        </button>
      </section>
    </main>
  )
}
