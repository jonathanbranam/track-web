// A puzzle step on the TV and the phones; what `data` holds is
// src/utils/xmasPuzzleStep.ts. A phone types an answer at a GIFTNET prompt.
import { useEffect, useState } from 'react'
import type { PhoneProps, TvProps } from './kinds'
import { useFit } from './RoundViews'
import { SymbolArt, symbolName } from './symbols'
import './finale.css'

export interface PuzzleData {
  text: string
  puzzles: {
    symbol: string
    solved: boolean
    by: string | null
    /** Takes a typed answer. */
    typed: boolean
    clue: string
    hints: string[]
    /** Null until solved. */
    gives: string | null
  }[]
  /** On the TV only. */
  jeer?: { n: number; line: string } | null
  /** On a phone only. */
  wrong?: string | null
  waitSeconds?: number
}

type Puzzle = PuzzleData['puzzles'][number]

const solvedLine = ({ by }: Puzzle) => (by ? `Solved by ${by}` : 'Solved!')

export function PuzzleTv({ data, solved }: TvProps) {
  const d = data as PuzzleData
  const fit = useFit()
  return (
    <div className="tv-round" ref={fit}>
      {d.text && !solved && <p className="tv-puzzle-text">{d.text}</p>}
      {solved && d.puzzles.length > 1 && <p className="tv-tally" role="status">All solved!</p>}
      {/* Keyed by the wrong answer's number, so he laughs again each time. */}
      {d.jeer && <p key={d.jeer.n} className="tv-laugh tv-jeer" role="status">{d.jeer.line}</p>}
      <ul className={`tv-puzzles${d.puzzles.length === 1 ? ' tv-puzzles-one' : d.puzzles.length > 4 ? ' tv-puzzles-many' : ''}`}>
        {d.puzzles.map((p) => (
          <li key={p.symbol} className={p.solved ? 'tv-puzzle-solved' : ''}>
            <SymbolArt symbol={p.symbol} className="tv-symbol" />
            <span className="tv-puzzle-name">{symbolName(p.symbol)}</span>
            {p.solved ? (
              <>
                <span className="tv-puzzle-by">{solvedLine(p)}</span>
                {p.gives && <span className="tv-puzzle-gives">{p.gives}</span>}
              </>
            ) : (
              <>
                {p.clue && <span className="tv-puzzle-clue">{p.clue}</span>}
                {p.hints.map((h, i) => (
                  <span key={i} className="tv-puzzle-hint">Hint: {h}</span>
                ))}
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}

// The wait the server told of, counted down here between polls.
function useCountdown(seconds: number) {
  const [left, setLeft] = useState(seconds)
  useEffect(() => setLeft(seconds), [seconds])
  useEffect(() => {
    if (left <= 0) return
    const timer = setTimeout(() => setLeft(left - 1), 1000)
    return () => clearTimeout(timer)
  }, [left])
  return left
}

function Prompt({ data, send, busy }: { data: PuzzleData; send: (value: string) => void; busy: boolean }) {
  const open = data.puzzles.filter((p) => p.typed && !p.solved)
  const [chosen, setChosen] = useState<string | null>(null)
  const [answer, setAnswer] = useState('')
  const wait = useCountdown(data.waitSeconds ?? 0)
  // One open puzzle needs no choosing.
  const symbol = open.length === 1 ? open[0].symbol : (open.find((p) => p.symbol === chosen)?.symbol ?? null)
  if (!open.length) return null
  return (
    <form
      className="puzzle-prompt"
      onSubmit={(e) => {
        e.preventDefault()
        if (!symbol || !answer.trim() || wait > 0 || busy) return
        send(`${symbol}:${answer.trim()}`)
        setAnswer('')
      }}
    >
      {open.length > 1 && (
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2">GIFTNET&gt; Which puzzle?</legend>
          <div className="grid grid-cols-2 gap-2">
            {open.map((p) => (
              <label key={p.symbol} className={`flex items-center gap-2 rounded-lg border-2 px-2 py-2 ${symbol === p.symbol ? 'border-green-400 bg-green-900' : 'border-gray-600'}`}>
                <input type="radio" name="puzzle" className="sr-only" checked={symbol === p.symbol} onChange={() => setChosen(p.symbol)} />
                <SymbolArt symbol={p.symbol} className="size-7 shrink-0" />
                <span className="min-w-0 break-words">{symbolName(p.symbol)}</span>
              </label>
            ))}
          </div>
        </fieldset>
      )}
      <label htmlFor="puzzle-answer">GIFTNET&gt; {symbol ? `Answer for ${symbolName(symbol)}:` : 'Pick a symbol first.'}</label>
      <div className="flex gap-2">
        <input
          id="puzzle-answer"
          className="min-w-0 flex-1 rounded-lg border border-green-700 bg-black px-3 py-2 text-lg"
          maxLength={100}
          autoComplete="off"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
        />
        <button type="submit" className="shrink-0 rounded-lg bg-green-700 px-4 py-2 font-bold text-white disabled:opacity-50" disabled={busy || wait > 0 || !symbol || !answer.trim()}>
          Send
        </button>
      </div>
      {data.wrong && (
        <p role="status" className="font-bold text-red-400">
          {symbolName(data.wrong)}: that's not it.{wait > 0 ? ` Wait ${wait}s.` : ' Try again.'}
        </p>
      )}
    </form>
  )
}

/** `readOnly` where nothing can be sent: the page a scan opens. */
export function PuzzlePhone({ data, solved, send, busy, readOnly }: PhoneProps) {
  const d = data as PuzzleData
  return (
    <>
      {d.text && <p className="whitespace-pre-wrap break-words">{d.text}</p>}
      {!solved && !readOnly && <Prompt data={d} send={send} busy={busy} />}
      <ul className="flex flex-col gap-2 text-left">
        {d.puzzles.map((p) => (
          <li key={p.symbol} className={`flex gap-3 rounded-lg border-2 p-3 ${p.solved ? 'border-green-400 bg-green-900' : 'border-gray-600'}`}>
            <SymbolArt symbol={p.symbol} className="size-10 shrink-0" />
            <div className="min-w-0 flex-1 break-words">
              <p className="font-bold">{symbolName(p.symbol)}</p>
              {p.solved ? (
                <>
                  <p role="status">{solvedLine(p)}</p>
                  {p.gives && <p className="whitespace-pre-wrap text-lg font-bold">{p.gives}</p>}
                </>
              ) : (
                <>
                  {p.clue && <p className="whitespace-pre-wrap">{p.clue}</p>}
                  {p.hints.map((h, i) => (
                    <p key={i} className="text-amber-300">Hint: {h}</p>
                  ))}
                </>
              )}
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}
