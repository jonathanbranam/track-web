import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import HintBox from '../HintBox'
import HomeLink from '../HomeLink'
import TrialBar from '../admin/TrialBar'
import DecoderBox from '../decoder/DecoderBox'
import { livePlay, trialPlay, type Puzzle } from './api'
import { letterMarks, puzzleDay, tauntSet, type Mark } from './logic'
import { pickLine } from '../pickLine'
import { RETRY_BUTTON } from '../retryButton'
import './words.css'

const KEY_ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm']
const MARK_WORDS: Record<Mark, string> = { hit: 'right place', near: 'wrong place', miss: 'not in the word' }

/** `trial` is the admin's "Try it": the same game, with nothing saved. */
export default function WordGamePage({ viewAs, trial, onRestart }: { viewAs?: number; trial?: boolean; onRestart?: () => void }) {
  const { date = '' } = useParams()
  const [play] = useState(() => (trial ? trialPlay(date) : livePlay(date, viewAs)))
  const back = trial ? '/puzzles' : '/words'
  const [puzzle, setPuzzle] = useState<Puzzle>()
  const [typed, setTyped] = useState('')
  const [message, setMessage] = useState('')
  const busy = useRef(false)

  useEffect(() => {
    play.load().then(setPuzzle, (e: Error) => setMessage(e.message))
  }, [])

  const playing = puzzle !== undefined && puzzle.playable && !puzzle.over

  const press = async (key: string) => {
    if (!playing || busy.current) return
    if (key === 'Backspace') {
      setTyped((t) => t.slice(0, -1))
      setMessage('')
    } else if (key === 'Enter') {
      if (typed.length !== puzzle.length) return setMessage(`Enter ${puzzle.length} letters`)
      busy.current = true
      try {
        setPuzzle(await play.guess(typed))
        setTyped('')
        setMessage('')
      } catch (err) {
        setMessage((err as Error).message)
      }
      busy.current = false
    } else if (/^[a-z]$/i.test(key)) {
      setTyped((t) => (t.length < puzzle.length ? t + key.toLowerCase() : t))
      setMessage('')
    }
  }

  const retry = async () => {
    if (!play.retry || busy.current) return
    busy.current = true
    try {
      setPuzzle(await play.retry())
      setTyped('')
      setMessage('')
    } catch (err) {
      setMessage((err as Error).message)
    }
    busy.current = false
  }

  // A hardware keyboard works too.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      // Otherwise Enter would also press whichever button has focus.
      if (e.key === 'Enter') e.preventDefault()
      press(e.key)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  // A new line with each change to the game, not with each key typed.
  const taunt = useMemo(
    () => puzzle && pickLine(tauntSet(puzzle.taunts, puzzle.guesses.length, puzzle.solved, puzzle.over)),
    [puzzle]
  )

  if (!puzzle) {
    return (
      <div className="p-4 text-center">
        <p className="text-gray-400">{message || 'Loading...'}</p>
        <Link to={back} className="underline">All passwords</Link>
      </div>
    )
  }

  const used = letterMarks(puzzle.guesses)
  const empty = Math.max(0, puzzle.maxGuesses - puzzle.guesses.length - (playing ? 1 : 0))
  const rowStyle = { maxWidth: `calc(${puzzle.length} * min(3.25rem, 5.8dvh))`, margin: '0 auto', width: '100%' }
  const tile = (key: number, letter = '', extra = '', label?: string) => (
    <div key={key} className={`wg-tile flex-1 ${extra}`} aria-label={label}>
      {letter}
    </div>
  )

  return (
    <div className="wg p-3 flex flex-col gap-3 max-w-md mx-auto">
      {trial && <TrialBar onRestart={onRestart} />}
      <div className="flex items-baseline justify-between gap-2">
        <h1 className="wg-title">PASSWORD CRACKER</h1>
        <div className="flex gap-3 shrink-0">
          <Link to={back} className="text-sm underline">All days</Link>
          <HomeLink />
        </div>
      </div>
      <div>
        <p className="text-sm text-gray-400">
          {puzzleDay(puzzle.date)}: {puzzle.length} letters, {puzzle.maxGuesses} tries.
        </p>
        {puzzle.rudyMayLie && !puzzle.over && (
          <p className="font-bold text-red-400 underline">Warning: Rudy may lie about one letter today.</p>
        )}
      </div>
      <p className="wg-rudy" aria-live="polite">RUDY: {taunt}</p>
      {!trial && <DecoderBox game={puzzle.date} solved={puzzle.solved} viewAs={viewAs} />}

      {puzzle.clue && (
        <div className="rounded-lg border border-green-500 p-3">
          <div className="text-sm text-gray-400">UNLOCKED</div>
          <div className="whitespace-pre-wrap break-words">{puzzle.clue}</div>
        </div>
      )}

      {play.retry && puzzle.playable && puzzle.over && !puzzle.solved && (
        <div className="text-center">
          <button className={RETRY_BUTTON} onClick={retry}>Try again</button>
          {message && <p role="alert" className="mt-2 text-amber-300">{message}</p>}
        </div>
      )}

      <div className="flex flex-col gap-1" aria-label="Guesses">
        {puzzle.guesses.map((row, r) => (
          <div key={r} className="wg-row" style={rowStyle}>
            {row.marks.map((mark, i) =>
              tile(
                i,
                row.guess[i],
                `wg-${mark}${row.lied === i ? ' wg-lied' : ''}`,
                `${row.guess[i]}: ${MARK_WORDS[mark]}${row.lied === i ? ', Rudy lied here' : ''}`
              )
            )}
          </div>
        ))}
        {playing && (
          <div className="wg-row" style={rowStyle}>
            {Array.from({ length: puzzle.length }, (_, i) => tile(i, typed[i]))}
          </div>
        )}
        {Array.from({ length: empty }, (_, r) => (
          <div key={`empty-${r}`} className="wg-row" style={rowStyle}>
            {Array.from({ length: puzzle.length }, (_, i) => tile(i))}
          </div>
        ))}
      </div>

      {puzzle.guesses.some((g) => g.lied !== null) && (
        <p className="text-sm text-red-300">The red-ringed letter is where Rudy lied. It shows its true color now.</p>
      )}
      {puzzle.solvedBy.length > 0 && <p className="text-sm">Cracked by: {puzzle.solvedBy.join(', ')}</p>}

      {playing && (
        <div className="wg-keys flex flex-col gap-1.5" aria-label="Keyboard">
          {message && <p role="alert" className="text-center text-amber-300">{message}</p>}
          {KEY_ROWS.map((letters, r) => (
            <div key={letters} className="flex gap-1">
              {r === 2 && (
                <button className="wg-key" style={{ flex: 1.8 }} onClick={() => press('Enter')}>Enter</button>
              )}
              {[...letters].map((letter) => (
                <button
                  key={letter}
                  className={`wg-key ${used[letter] ? `wg-${used[letter]}` : ''}`}
                  aria-label={used[letter] ? `${letter}, ${MARK_WORDS[used[letter]]}` : letter}
                  onClick={() => press(letter)}
                >
                  {letter}
                </button>
              ))}
              {r === 2 && (
                <button className="wg-key" style={{ flex: 1.8 }} onClick={() => press('Backspace')}>Del</button>
              )}
            </div>
          ))}
        </div>
      )}
      {!trial && <HintBox game="words" id={date} viewAs={viewAs} />}
    </div>
  )
}
