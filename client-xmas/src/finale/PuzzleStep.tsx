// A puzzle step on the TV and the phones; what `data` holds is
// src/utils/xmasPuzzleStep.ts. A phone types an answer at a GIFTNET prompt.
import { useEffect, useRef, useState } from 'react'
import type { PhoneProps, TvProps } from './kinds'
import { useWait, WaitLine } from '../wait'
import { useFit } from './RoundViews'
import type { SystemRow } from './api'
import { SymbolArt, puzzleName } from './symbols'
import './finale.css'
import { signed } from './signed'

export interface PuzzleData {
  text: string
  puzzles: {
    symbol: string
    system?: string
    /** Waits on other puzzles: nothing of it is sent. */
    locked?: boolean
    solved: boolean
    by: string | null
    /** Takes a typed answer, once open. */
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

const state = (p: { solved: boolean; locked?: boolean }) => (p.solved ? 'OK' : p.locked ? 'NOT OPEN' : 'FAULT')

export const solvedLine = ({ by }: Puzzle) => (by ? `Solved by ${by}` : 'Solved!')

// A card on the TV has room for only the start of what a repair gave.
export const firstSentence = (text: string) => /^[\s\S]*?[.!?](?=\s|$)/.exec(text)?.[0] ?? text

/** `extra`: systems repaired elsewhere than in this step, each a card of its own. */
export function PuzzleTv({ data, solved, extra = [] }: TvProps & { extra?: SystemRow[] }) {
  const d = data as PuzzleData
  const fit = useFit()
  const cards = d.puzzles.length + extra.length
  return (
    <div className="tv-round" ref={fit}>
      {d.text && !solved && <p className="tv-puzzle-text">{signed(d.text)}</p>}
      {solved && d.puzzles.length > 1 && <p className="tv-tally" role="status">All solved!</p>}
      {/* Keyed by the wrong answer's number, so he laughs again each time. */}
      {d.jeer && <p key={d.jeer.n} className="tv-laugh tv-jeer" role="status">{d.jeer.line}</p>}
      <ul className={`tv-puzzles${cards === 1 ? ' tv-puzzles-one' : cards > 4 ? ' tv-puzzles-many' : ''}`}>
        {d.puzzles.map((p) => (
          <li key={p.symbol} className={p.solved ? 'tv-puzzle-solved' : ''}>
            <SymbolArt symbol={p.symbol} className="tv-symbol" />
            <span className="tv-puzzle-name">{puzzleName(p)}</span>
            {p.system && <span className="tv-puzzle-system">{state(p)}</span>}
            {p.locked && !p.system && <span>Not open yet</span>}
            {p.solved ? (
              <>
                <span className="tv-puzzle-by">{solvedLine(p)}</span>
                {p.gives && <span className="tv-puzzle-gives">{p.system ? firstSentence(p.gives) : p.gives}</span>}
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
        {extra.map((r) => (
          <li key={r.id} className={r.ok ? 'tv-puzzle-solved' : ''}>
            {/* No symbol: the space keeps its name level with the others. */}
            <span className="tv-symbol" />
            <span className="tv-puzzle-name">{r.name}</span>
            <span className="tv-puzzle-system">{state({ solved: r.ok, locked: r.locked })}</span>
            {r.ok && r.gives && <span className="tv-puzzle-gives">{firstSentence(r.gives)}</span>}
          </li>
        ))}
      </ul>
    </div>
  )
}

function Prompt({ data, send, busy }: { data: PuzzleData; send: (value: string) => void; busy: boolean }) {
  const open = data.puzzles.filter((p) => p.typed && !p.solved && !p.locked)
  const [chosen, setChosen] = useState<string | null>(null)
  const [answer, setAnswer] = useState('')
  const wait = useWait(data.waitSeconds, data)
  // One open puzzle needs no choosing.
  const picked = open.length === 1 ? open[0] : open.find((p) => p.symbol === chosen)
  const symbol = picked?.symbol ?? null
  // What was typed stays after a wrong answer, but never goes over to another puzzle.
  const typedFor = useRef(symbol)
  useEffect(() => {
    if (typedFor.current && typedFor.current !== symbol) setAnswer('')
    typedFor.current = symbol
  }, [symbol])
  if (!open.length) return null
  const wrong = data.puzzles.find((p) => p.symbol === data.wrong)
  return (
    <form
      className="puzzle-prompt"
      onSubmit={(e) => {
        e.preventDefault()
        if (!symbol || !answer.trim() || wait > 0 || busy) return
        send(`${symbol}:${answer.trim()}`)
      }}
    >
      {open.length > 1 && (
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2">GIFTNET&gt; Which puzzle?</legend>
          <div className="grid grid-cols-2 gap-2">
            {open.map((p) => (
              <button
                key={p.symbol}
                type="button"
                aria-pressed={symbol === p.symbol}
                className={`flex cursor-pointer items-center gap-2 rounded-lg border-2 border-b-4 px-3 py-3 text-left font-bold active:translate-y-px active:border-b-2 ${
                  symbol === p.symbol ? 'border-green-300 bg-green-700 text-white' : 'border-gray-400 bg-gray-700 text-white hover:bg-gray-600'
                }`}
                onClick={() => setChosen(p.symbol)}
              >
                <SymbolArt symbol={p.symbol} className="size-7 shrink-0" />
                <span className="min-w-0 break-words">{puzzleName(p)}</span>
              </button>
            ))}
          </div>
        </fieldset>
      )}
      <label htmlFor="puzzle-answer">GIFTNET&gt; {picked ? `Answer for ${puzzleName(picked)}:` : 'Pick a puzzle first.'}</label>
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
        <button type="submit" className="shrink-0 cursor-pointer rounded-lg bg-green-700 px-4 py-2 font-bold text-white disabled:cursor-default disabled:opacity-50" disabled={busy || wait > 0 || !symbol || !answer.trim()}>
          Send
        </button>
      </div>
      {wrong && (
        <p role="status" className="font-bold text-red-400">
          {puzzleName(wrong)}: that's not it.{wait > 0 ? '' : ' Try again.'}
        </p>
      )}
      {wait > 0 && <WaitLine wait={wait} />}
    </form>
  )
}

/** `readOnly` where nothing can be sent: the page a scan opens. */
export function PuzzlePhone({ data, solved, send, busy, readOnly }: PhoneProps) {
  const d = data as PuzzleData
  return (
    <>
      {d.text && <p className="whitespace-pre-wrap break-words">{signed(d.text)}</p>}
      {!solved && !readOnly && <Prompt data={d} send={send} busy={busy} />}
      <ul className="flex flex-col gap-2 text-left">
        {d.puzzles.map((p) => (
          <li key={p.symbol} className={`flex gap-3 rounded-lg border-2 p-3 ${p.solved ? 'border-green-400 bg-green-900' : 'border-gray-600'}`}>
            <SymbolArt symbol={p.symbol} className="size-10 shrink-0" />
            <div className="min-w-0 flex-1 break-words">
              <p className="font-bold">{puzzleName(p)}</p>
              {p.system && <p className={p.solved ? 'font-semibold' : 'font-semibold text-amber-300'}>{state(p)}</p>}
              {p.locked && !p.system && <p className="text-gray-400">Not open yet</p>}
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
