import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import HomeLink from '../HomeLink'
import TrialBar from '../admin/TrialBar'
import { pickLine } from '../pickLine'
import { puzzleDay } from '../words/logic'
import { livePlay, trialPlay, type SnowPuzzle } from './api'
import { refusal, shuffled } from './logic'
import '../words/words.css'
import './snowflake.css'

// Where the six outer hexagons sit, in percent, clockwise from the top.
const PLACES = [[50, 19.5], [76.4, 34.75], [76.4, 65.25], [50, 80.5], [23.6, 65.25], [23.6, 34.75]]

/** `trial` is the admin's "Try it": the same game, with nothing saved. */
export default function SnowflakePage({ viewAs, trial, onRestart }: { viewAs?: number; trial?: boolean; onRestart?: () => void }) {
  const { date = '' } = useParams()
  const [play] = useState(() => (trial ? trialPlay(date) : livePlay(date, viewAs)))
  const back = trial ? '/snowflakes' : '/snowflake'
  const [puzzle, setPuzzle] = useState<SnowPuzzle>()
  const [outer, setOuter] = useState<string[]>([])
  const [typed, setTyped] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    play.load().then(
      (p) => {
        setPuzzle(p)
        setOuter(p.outer)
      },
      (e: Error) => setMessage(e.message)
    )
  }, [])

  const solvedLine = useMemo(() => puzzle && pickLine(puzzle.taunts.solved), [puzzle?.solved])

  const add = (letter: string) => {
    setMessage('')
    setTyped((t) => (t.length < 30 ? t + letter : t))
  }
  const erase = () => setTyped((t) => t.slice(0, -1))

  const submit = async () => {
    if (!puzzle || !typed || busy || viewAs !== undefined) return
    const word = typed
    setBusy(true)
    setMessage('')
    try {
      const { result, puzzle: next } = await play.send(word)
      const shout = word.toUpperCase()
      const blizzard = next.blizzards.includes(word) ? 'BLIZZARD! ' : ''
      if (result === 'clue') setMessage(`${blizzard}${shout} is a clue word!`)
      else if (result === 'bonus') setMessage(`${blizzard}${shout} is a bonus word.`)
      else setMessage(`${refusal(result, next.centre)} RUDY: ${pickLine(next.taunts.wrong)}`)
      setPuzzle(next)
      setTyped('')
    } catch (err) {
      setMessage((err as Error).message)
    }
    setBusy(false)
  }

  // A real keyboard works too.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      if (e.key === 'Enter' && typed) {
        // Not also a click on whichever button has the focus.
        e.preventDefault()
        submit()
      } else if (e.key === 'Backspace') erase()
      else if (/^[a-z]$/i.test(e.key)) add(e.key.toLowerCase())
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  if (!puzzle) {
    return (
      <div className="p-4 text-center">
        <p className="text-gray-400">{message || 'Loading...'}</p>
        <Link to={back} className="underline">All snowflakes</Link>
      </div>
    )
  }

  const askHint = async () => {
    try {
      setPuzzle(await play.hint())
    } catch (err) {
      setMessage((err as Error).message)
    }
  }

  const hex = (letter: string, x: number, y: number, centre = false) => (
    <button
      key={letter}
      className={`sf-hex ${centre ? 'sf-centre' : ''}`}
      style={{ left: `${x}%`, top: `${y}%` }}
      aria-label={centre ? `${letter} (centre)` : letter}
      onClick={() => add(letter)}
    >
      {letter}
    </button>
  )
  const button = 'flex-1 rounded-lg border border-gray-500 py-3 font-bold disabled:opacity-40'
  const list = (title: string, words: string[]) => (
    <div>
      <h2 className="text-sm text-gray-400">{title}</h2>
      <ul className="flex flex-wrap gap-x-3 gap-y-1 uppercase">
        {words.map((word) => (
          <li key={word} className={puzzle.blizzards.includes(word) ? 'font-bold' : ''}>
            {word}
            {puzzle.blizzards.includes(word) && ' *'}
          </li>
        ))}
      </ul>
    </div>
  )

  return (
    <div className="wg p-3 flex flex-col gap-3 max-w-md mx-auto">
      {trial && <TrialBar onRestart={onRestart} />}
      <div className="flex items-baseline justify-between gap-2">
        <h1 className="wg-title">SNOWFLAKE</h1>
        <div className="flex gap-3 shrink-0">
          <Link to={back} className="text-sm underline">All snowflakes</Link>
          <HomeLink />
        </div>
      </div>
      <p className="text-sm text-gray-400">
        {puzzleDay(puzzle.date)}. Words of 4 letters or more, always using the centre letter. Letters can repeat.
      </p>
      <p className="font-bold text-center">
        Found {puzzle.clueWords.length} of {puzzle.total} clue words
      </p>

      {puzzle.solved && <p className="wg-rudy">RUDY: {solvedLine}</p>}
      {puzzle.unlock && (
        <div className="rounded-lg border border-green-500 p-3">
          <div className="text-sm text-gray-400">UNLOCKED</div>
          <div className="whitespace-pre-wrap break-words">{puzzle.unlock}</div>
        </div>
      )}

      <div className="sf-entry text-center" aria-label="Your word">
        {[...typed].map((letter, i) => (
          <span key={i} className={letter === puzzle.centre ? 'sf-mid' : ''}>{letter}</span>
        ))}
      </div>
      <p role="status" className="text-center text-amber-300 min-h-6">{message}</p>

      <div className="sf-flake">
        {hex(puzzle.centre, 50, 50, true)}
        {outer.map((letter, i) => hex(letter, PLACES[i][0], PLACES[i][1]))}
      </div>
      <div className="flex gap-2">
        <button className={button} disabled={!typed} onClick={erase}>Delete</button>
        <button className={button} onClick={() => setOuter((o) => shuffled(o))}>Shuffle</button>
        <button className={`${button} bg-green-700`} disabled={!typed || busy || viewAs !== undefined} onClick={submit}>
          Enter
        </button>
      </div>

      {puzzle.hint === null && !puzzle.solved && (
        <button className="self-center underline text-sm" disabled={viewAs !== undefined} onClick={askHint}>
          Hint: how long are the clue words?
        </button>
      )}
      {puzzle.hint && puzzle.hint.length > 0 && (
        <p className="text-center text-sm">Clue words still hidden have {puzzle.hint.join(', ')} letters.</p>
      )}

      {puzzle.clueWords.length > 0 && list('Clue words', puzzle.clueWords)}
      {puzzle.bonusWords.length > 0 && list(`Bonus words (${puzzle.bonusWords.length})`, puzzle.bonusWords)}
      {puzzle.blizzards.length > 0 && <p className="text-sm text-gray-400">* Blizzard: uses all seven letters.</p>}
      {puzzle.solvedBy.length > 0 && <p className="text-sm">Solved by: {puzzle.solvedBy.join(', ')}</p>}
    </div>
  )
}
