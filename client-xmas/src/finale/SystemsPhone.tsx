// The phone during "Repair the GIFTNET": the machine, with every system by name
// and state, or one system alone with its clue, hints and answer box. What a
// phone looks at is its own; the TV changes only by "Show on the TV".
import { useEffect, useState, type ReactNode } from 'react'
import { LEFT_SYSTEMS, RIGHT_SYSTEMS } from '../terminal/Machine'
import { useWait, WaitLine } from '../wait'
import type { PlayView, Restore, SystemRow } from './api'
import { useHold, useTvPick } from './OnTv'
import { solvedLine, type PuzzleData } from './PuzzleStep'
import ServicePanel from './ServicePanel'
import { signed } from './signed'
import { SymbolArt } from './symbols'

/** Whether opening a system on a phone also puts it on the TV. */
const PICK_SHOWS_ON_TV = false

/** The TV map's order. */
const ORDER: readonly string[] = [...LEFT_SYSTEMS, ...RIGHT_SYSTEMS]
const place = (row: SystemRow) => {
  const at = ORDER.indexOf(row.name.toUpperCase())
  return at < 0 ? ORDER.length : at
}

type Game = Extract<PlayView, { screen: 'game' }> & { restore: Restore }

/** A puzzle step on a machine of systems, begun and not ended early. */
export function showsSystems(view: PlayView): view is Game {
  return view.screen === 'game' && view.kind === 'puzzle' && !view.over && !view.ready && !!view.restore?.systems && !!(view.data as PuzzleData).puzzles.some((p) => p.system)
}

// Kept over a reload of the page, for this run of the game only.
function useKept<T>(key: string, start: T) {
  const [kept, setKept] = useState<{ key: string; value: T }>(() => ({ key, value: read(key, start) }))
  if (kept.key !== key) setKept({ key, value: read(key, start) })
  useEffect(() => {
    try {
      sessionStorage.setItem(kept.key, JSON.stringify(kept.value))
    } catch {
      // Private browsing: it lasts until a reload.
    }
  }, [kept])
  const set = (change: (value: T) => T) => setKept((now) => ({ ...now, value: change(now.value) }))
  return [kept.value, set] as const
}

function read<T>(key: string, start: T): T {
  try {
    const found = sessionStorage.getItem(key)
    return found ? (JSON.parse(found) as T) : start
  } catch {
    return start
  }
}

const stateOf = (row: SystemRow) => (row.ok ? 'OK' : row.locked ? 'NOT OPEN' : 'FAULT')
const stateColor = (row: SystemRow) => (row.ok ? 'text-green-300' : row.locked ? 'text-gray-400' : 'text-amber-300')
const frame = (row: SystemRow) => (row.ok ? 'border-green-400 bg-green-900' : 'border-gray-500 bg-gray-800')
const BACK = 'rounded-lg border-2 border-gray-400 bg-gray-700 px-4 py-3 font-bold text-white disabled:opacity-50'

interface Props {
  view: Game
  busy: boolean
  send: (value: string) => void
  /** Why the server would not take the last answer or test. */
  notice: ReactNode
  refused: (why: string) => void
  changed: () => void
  /** Behind a button on the machine view. */
  log: ReactNode
  /** Under the machine view. */
  extra: ReactNode
}

export default function SystemsPhone({ view, busy, send, notice, refused, changed, log, extra }: Props) {
  const data = view.data as PuzzleData
  const kept = `xmas-finale:${view.gameId}:${view.run}`
  const [open, setOpen] = useKept<string | null>(`${kept}:open`, null)
  // Each system's own typed text.
  const [typed, setTyped] = useKept<Record<string, string>>(`${kept}:typed`, {})
  const [logUp, setLogUp] = useState(false)
  const tv = useTvPick(changed)
  const { held, line } = useHold(view.hold, view)
  const wait = useWait(data.waitSeconds, data)

  const rows = [...view.restore.systems!].sort((a, b) => place(a) - place(b))
  const puzzleOf = (row: SystemRow) => data.puzzles.find((p) => p.system === row.name)
  const symbolOf = (row: SystemRow) => puzzleOf(row)?.symbol ?? row.name.toLowerCase()
  const pictureOf = (name: string) => view.pictures?.find((p) => p.system === name)
  // A self-test's result has the TV without being one of the pictures.
  const testUp = view.test?.up ? view.test.system : undefined
  const onTv = testUp ?? view.pictures?.find((p) => p.shown)?.system
  const off = tv.busy || held

  const row = rows.find((r) => r.name === open)
  const tvLines = (
    <>
      {line && <p className="text-sm font-bold text-amber-300">{line}</p>}
      {view.tvWaiting && <p className="text-sm font-bold text-amber-300">It comes up when the TV is done.</p>}
      {tv.failed && <p role="status" className="text-amber-300">{tv.failed}</p>}
    </>
  )

  if (!row) {
    return (
      <>
        <h1 className="text-2xl font-bold">{view.title}</h1>
        {data.text && <p className="whitespace-pre-wrap break-words text-sm">{signed(data.text)}</p>}
        {onTv && (
          <div className="flex items-center justify-between gap-2 text-left">
            <p className="font-bold">The TV is showing {onTv}.</p>
            <button type="button" className={`${BACK} shrink-0 py-2 text-sm`} disabled={off} onClick={() => tv.pick({ off: true })}>
              Put the machine back
            </button>
          </div>
        )}
        {tvLines}
        <ul className="grid grid-cols-2 gap-2" aria-label="Systems">
          {rows.map((r) => (
            <li key={r.id}>
              <button
                type="button"
                className={`flex h-full min-h-20 w-full cursor-pointer items-center gap-2 rounded-lg border-2 border-b-4 p-2 text-left text-white active:translate-y-px active:border-b-2 ${frame(r)}`}
                onClick={() => {
                  setOpen(() => r.name)
                  const picture = pictureOf(r.name)
                  if (PICK_SHOWS_ON_TV && picture && !held) tv.pick({ gameId: picture.gameId, symbol: picture.symbol })
                }}
              >
                <SymbolArt symbol={symbolOf(r)} className="size-8 shrink-0" />
                <span className="min-w-0">
                  <span className="block break-words text-sm font-bold">{r.name}</span>
                  <span className={`block font-bold ${stateColor(r)}`}>{stateOf(r)}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
        {log && (
          <button type="button" className={`${BACK} self-center py-2 text-sm`} aria-expanded={logUp} onClick={() => setLogUp((up) => !up)}>
            {logUp ? 'Hide the log' : 'Log'}
          </button>
        )}
        {logUp && log}
        {extra}
      </>
    )
  }

  const puzzle = puzzleOf(row)
  const symbol = symbolOf(row)
  const picture = pictureOf(row.name)
  const shown = !!picture?.shown || testUp === row.name
  const test = view.test && view.test.system === row.name && !row.ok ? view.test : undefined
  const answer = typed[symbol] ?? ''
  const asks = !!puzzle?.typed && !puzzle.solved && !puzzle.locked && !view.solved
  return (
    <>
      <button type="button" className={`${BACK} self-start`} onClick={() => setOpen(() => null)}>
        &larr; Exit to the machine
      </button>
      <section aria-label={row.name} className={`flex flex-col gap-3 rounded-xl border-2 p-3 text-left ${frame(row)}`}>
        <header className="flex items-center gap-3">
          <SymbolArt symbol={symbol} className="size-10 shrink-0" />
          <h2 className="min-w-0 flex-1 break-words text-xl font-bold">{row.name}</h2>
          <p role="status" className={`text-xl font-bold ${stateColor(row)}`}>{stateOf(row)}</p>
        </header>
        {(picture || testUp === row.name) && (
          <label className="flex items-center gap-3 rounded-lg border-2 border-gray-500 bg-black/30 px-3 py-3 font-bold">
            <input
              type="checkbox"
              role="switch"
              className="size-6 accent-green-500"
              checked={shown}
              disabled={off}
              onChange={() => tv.pick(shown || !picture ? { off: true } : { gameId: picture.gameId, symbol: picture.symbol })}
            />
            Show on the TV
          </label>
        )}
        {tvLines}
        {puzzle?.solved ? (
          <>
            <p>{solvedLine(puzzle)}</p>
            {puzzle.gives && <p className="whitespace-pre-wrap break-words text-lg font-bold">{puzzle.gives}</p>}
          </>
        ) : row.ok ? (
          row.gives && <p className="whitespace-pre-wrap break-words text-lg font-bold">{row.gives}</p>
        ) : (
          <>
            {row.locked && <p className="text-gray-300">Not open yet.</p>}
            {(row.note || row.last) && <p className="whitespace-pre-wrap break-words">{row.note ?? 'Can only be repaired when everything else is.'}</p>}
            {puzzle?.clue && <p className="whitespace-pre-wrap break-words">{puzzle.clue}</p>}
            {puzzle?.hints.map((h, i) => (
              <p key={i} className="break-words text-amber-300">Hint: {h}</p>
            ))}
          </>
        )}
        {asks && (
          <form
            className="puzzle-prompt"
            onSubmit={(e) => {
              e.preventDefault()
              if (answer.trim() && !wait && !busy) send(`${symbol}:${answer.trim()}`)
            }}
          >
            <label htmlFor="system-answer">GIFTNET&gt; Answer for {row.name}:</label>
            <div className="flex gap-2">
              <input
                id="system-answer"
                className="min-w-0 flex-1 rounded-lg border border-green-700 bg-black px-3 py-2 text-lg"
                maxLength={100}
                autoComplete="off"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                value={answer}
                onChange={(e) => {
                  const next = e.target.value
                  setTyped((all) => ({ ...all, [symbol]: next }))
                }}
              />
              <button type="submit" className="shrink-0 cursor-pointer rounded-lg bg-green-700 px-4 py-2 font-bold text-white disabled:cursor-default disabled:opacity-50" disabled={busy || wait > 0 || !answer.trim()}>
                Send
              </button>
            </div>
            {data.wrong === symbol && !notice && (
              <p role="status" className="font-bold text-red-400">
                {row.name}: that's not it.{wait > 0 ? '' : ' Try again.'}
              </p>
            )}
            {wait > 0 && <WaitLine wait={wait} />}
          </form>
        )}
        {asks && notice}
      </section>
      {test && <ServicePanel test={test} changed={changed} refused={refused} notice={!asks && notice} />}
      {!asks && !test && notice}
    </>
  )
}
