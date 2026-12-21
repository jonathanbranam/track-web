import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import HintBox from '../HintBox'
import HomeLink from '../HomeLink'
import TrialBar from '../admin/TrialBar'
import DecoderBox from '../decoder/DecoderBox'
import { pickLine } from '../pickLine'
import { puzzleDay } from '../words/logic'
import { livePlay, trialPlay, type SnowPuzzle } from './api'
import { garble, idleShuffler, tapGuard } from '../connections/logic'
import { refusal, rudyShuffles, shuffled } from './logic'
import '../words/words.css'
import '../connections/connections.css'
import './snowflake.css'

// Where the six outer hexagons sit, in percent, clockwise from the top.
const PLACES = [[50, 19.5], [76.4, 34.75], [76.4, 65.25], [50, 80.5], [23.6, 65.25], [23.6, 34.75]]

const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
// Rudy's line shows a moment before the letters slide (snowflake.css).
/** The cost shown on a hint button: nothing on a puzzle where hints are free. */
const cost = (price: number) => (price > 0 ? ` (-${price} points)` : '')

const RUDY_LEAD_MS = 300
const RUDY_SLIDE_MS = 900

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
  const [shudder, setShudder] = useState(false)
  const [sliding, setSliding] = useState(false)
  const [flicker, setFlicker] = useState<{ letter: string; as: string }>()
  const [corrupt, setCorrupt] = useState<string>()
  const [guard] = useState(tapGuard)
  const pressed = useRef(new Map<string, number>())
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])

  useEffect(() => {
    play.load().then(
      (p) => {
        setPuzzle(p)
        setOuter(p.outer)
        // Now and then one letter is lost in static until tapped.
        if (!calm() && Math.random() < 0.3) setCorrupt(p.outer[Math.floor(Math.random() * p.outer.length)])
      },
      (e: Error) => setMessage(e.message)
    )
  }, [])

  // Every so often a letter garbles for a blink.
  useEffect(() => {
    if (!puzzle || calm()) return
    const letters = [puzzle.centre, ...puzzle.outer]
    let restore: ReturnType<typeof setTimeout>
    const timer = setInterval(() => {
      const letter = letters[Math.floor(Math.random() * letters.length)]
      // Always a noise character: a single letter left as it was shows nothing.
      setFlicker({ letter, as: garble(letter, () => Math.random() / 2) })
      restore = setTimeout(() => setFlicker(undefined), 350)
    }, 7000)
    return () => {
      clearInterval(timer)
      clearTimeout(restore)
    }
  }, [puzzle?.date])

  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  // Rudy moves the outer letters, with taps on them ignored until they have settled.
  const rudyShuffle = useRef(() => {})
  rudyShuffle.current = () => {
    const slide = calm() ? 0 : RUDY_SLIDE_MS
    timers.current.forEach(clearTimeout)
    guard.move(RUDY_LEAD_MS + slide)
    setMessage('RUDY: I rearranged your snowflake. You are welcome.')
    timers.current = [
      setTimeout(() => {
        setSliding(slide > 0)
        setOuter((o) => shuffled(o))
        timers.current.push(setTimeout(() => setSliding(false), slide))
      }, RUDY_LEAD_MS),
    ]
  }

  // Now and then, when the player is here but idle. Never in easier mode.
  const rudyActive = puzzle !== undefined && rudyShuffles(puzzle)
  useEffect(() => {
    if (!rudyActive) return
    const idle = idleShuffler(() => rudyShuffle.current(), () => document.hidden)
    const events = ['pointerdown', 'pointermove', 'pointerup', 'keydown', 'scroll', 'visibilitychange']
    events.forEach((e) => window.addEventListener(e, idle.touch, true))
    idle.touch()
    return () => {
      events.forEach((e) => window.removeEventListener(e, idle.touch, true))
      idle.stop()
    }
  }, [rudyActive])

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
      else if (result === 'bonus') setMessage(`${blizzard}${shout} is a bonus word!`)
      else if (result === 'word') setMessage(`${blizzard}${shout}: +${next.score - puzzle.score}`)
      else {
        setMessage(`${refusal(result, next.centre)} RUDY: ${pickLine(next.taunts.wrong)}`)
        if (!calm()) {
          // The board is closed to taps for as long as it shakes.
          guard.move(0)
          setShudder(true)
          setTimeout(() => setShudder(false), 500)
        }
      }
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

  const askPattern = async () => {
    try {
      setPuzzle(await play.pattern())
    } catch (err) {
      setMessage((err as Error).message)
    }
  }

  const askHint = async () => {
    try {
      setPuzzle(await play.hint())
    } catch (err) {
      setMessage((err as Error).message)
    }
  }

  const tap = (letter: string, clicks: number) => {
    // A keyboard click (no clicks counted) has no press to go back to.
    const pressedAt = clicks ? pressed.current.get(letter) : undefined
    pressed.current.delete(letter)
    if (!guard.allows(pressedAt)) return
    if (letter === corrupt) return setCorrupt(undefined)
    add(letter)
  }

  const hex = (letter: string, x: number, y: number, centre = false) => {
    const broken = letter === corrupt
    return (
      <button
        key={letter}
        className={`sf-hex ${centre ? 'sf-centre' : ''} ${broken ? 'cn-static' : ''}`}
        style={{ left: `${x}%`, top: `${y}%` }}
        aria-label={broken ? 'Corrupted letter: tap to repair' : centre ? `${letter} (center)` : letter}
        onPointerDown={() => pressed.current.set(letter, Date.now())}
        onClick={(e) => tap(letter, e.detail)}
      >
        {broken ? <span className="cn-repair">TAP TO REPAIR</span> : flicker?.letter === letter ? flicker.as : letter}
      </button>
    )
  }
  const button = 'flex-1 rounded-lg border border-gray-500 py-3 font-bold disabled:opacity-40'
  const list = (label: string, words: string[]) => (
    <ul aria-label={label} className="flex flex-wrap gap-x-3 gap-y-1 uppercase">
      {words.map((word) => (
        <li key={word} className={puzzle.blizzards.includes(word) ? 'font-bold' : ''}>
          {word}
          {puzzle.blizzards.includes(word) && ' *'}
          {puzzle.clueWords.includes(word) && <span className="normal-case text-sm text-amber-300"> (clue)</span>}
        </li>
      ))}
    </ul>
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
        {puzzleDay(puzzle.date)}. Words of 4 letters or more, always using the center letter. Letters can repeat.
      </p>
      {puzzle.total > 0 ? (
        <>
          <p className="font-bold text-center">
            Found {puzzle.bonusWords.length} of {puzzle.total} bonus words
          </p>
          <p className="text-sm text-center">
            Score: {puzzle.score}
            {puzzle.hintCost > 0 && ` (hints -${puzzle.hintCost})`}
          </p>
        </>
      ) : (
        <p className="font-bold text-center">
          {puzzle.score} of {puzzle.goal} points
        </p>
      )}

      {puzzle.solved && <p className="wg-rudy">RUDY: {solvedLine}</p>}
      {!trial && <DecoderBox game={puzzle.date} solved={puzzle.solved} viewAs={viewAs} />}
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

      <div className={`sf-flake ${shudder ? 'cn-shudder' : ''} ${sliding ? 'sf-sliding' : ''}`}>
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

      {puzzle.total > 0 && puzzle.hint === null && !puzzle.solved && (
        <button className="self-center underline text-sm" disabled={viewAs !== undefined} onClick={askHint}>
          Hint: how long are the bonus words?{cost(puzzle.hintPrice)}
        </button>
      )}
      {puzzle.hint && puzzle.hint.length > 0 && (
        <p className="text-center text-sm">Bonus words still hidden have {puzzle.hint.join(', ')} letters.</p>
      )}
      {puzzle.patterns.length > 0 && (
        <ul className="text-center font-mono tracking-widest" aria-label="Center letters of hidden words">
          {puzzle.patterns.map((p, i) => (
            <li key={`${i}-${p}`}>{[...p].map((l) => l.toUpperCase()).join(' ')}</li>
          ))}
        </ul>
      )}
      {puzzle.hint !== null && puzzle.patternsLeft > 0 && !puzzle.solved && (
        <button className="self-center underline text-sm" disabled={viewAs !== undefined} onClick={askPattern}>
          Show a word&apos;s center letters{cost(puzzle.hintPrice)} ({puzzle.patternsLeft} left)
        </button>
      )}

      {puzzle.bonusWords.length > 0 && (
        <div>
          <h2 className="text-sm text-gray-400">Bonus words</h2>
          {list('Bonus words', puzzle.bonusWords)}
        </div>
      )}
      {puzzle.regularWords.length > 0 && (
        <div className={puzzle.bonusWords.length > 0 ? 'border-t border-gray-700 pt-3' : ''}>
          {list('Words', puzzle.regularWords)}
        </div>
      )}
      {puzzle.blizzards.length > 0 && <p className="text-sm text-gray-400">* Blizzard: uses all seven letters.</p>}
      {puzzle.solvedBy.length > 0 && <p className="text-sm">Solved by: {puzzle.solvedBy.join(', ')}</p>}
      {!trial && <HintBox game="snowflakes" id={date} viewAs={viewAs} />}
    </div>
  )
}
