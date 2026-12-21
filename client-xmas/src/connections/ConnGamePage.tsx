import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import HintBox from '../HintBox'
import HomeLink from '../HomeLink'
import TrialBar from '../admin/TrialBar'
import DecoderBox from '../decoder/DecoderBox'
import { livePlay, trialPlay, type ConnPuzzle } from './api'
import { garble, grumbleSet, idleShuffler, keepOrder, rudyShuffles, shuffle, tapGuard, tileFontSize } from './logic'
import { pickLine } from '../pickLine'
import { RETRY_BUTTON } from '../retryButton'
import '../words/words.css'
import './connections.css'

const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
// The tiles fly apart for SCATTER, then slide back for SLIDE (connections.css).
const SCATTER_MS = 450
const SLIDE_MS = 400
// Rudy's own shuffle is slower, and his line shows a moment before it.
const RUDY_LEAD_MS = 300
const RUDY_SCATTER_MS = 1100
const RUDY_SLIDE_MS = 900

/** `trial` is the admin's "Try it": the same game, with nothing saved. */
export default function ConnGamePage({ viewAs, trial, onRestart }: { viewAs?: number; trial?: boolean; onRestart?: () => void }) {
  const { id = '' } = useParams()
  const [play] = useState(() => (trial ? trialPlay(id) : livePlay(id, viewAs)))
  const back = trial ? '/groups' : '/connections'
  const [puzzle, setPuzzle] = useState<ConnPuzzle>()
  const [order, setOrder] = useState<string[]>([])
  const [picked, setPicked] = useState<string[]>([])
  const [message, setMessage] = useState('')
  const [shudder, setShudder] = useState(false)
  const [scatter, setScatter] = useState(false)
  const [slow, setSlow] = useState(false)
  const [flicker, setFlicker] = useState<{ word: string; as: string }>()
  const [corrupt, setCorrupt] = useState<string>()
  const [now, setNow] = useState(Date.now())
  // How far the server's fake clock is from the page's (development only).
  const skew = useMemo(() => (puzzle?.devNow ? Date.parse(puzzle.devNow) - Date.now() : 0), [puzzle])
  const [busy, setBusy] = useState(false)
  const corrupted = useRef(false)
  const [guard] = useState(tapGuard)
  const pressed = useRef(new Map<string, number>())
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])

  const show = (next: ConnPuzzle) => {
    // A found group leaving (or coming back) moves the tiles under the player.
    if (puzzle && puzzle.tiles.length !== next.tiles.length) guard.move(0)
    setPuzzle(next)
    setOrder((o) => keepOrder(o, next.tiles))
    // Now and then a board opens with one tile lost in static until tapped.
    if (!corrupted.current && next.tiles.length) {
      corrupted.current = true
      const whole = next.tiles.filter((w) => w !== next.lostTile)
      if (!calm() && Math.random() < 0.3) setCorrupt(whole[Math.floor(Math.random() * whole.length)])
    }
  }

  useEffect(() => {
    play.load().then(show, (e: Error) => setMessage(e.message))
  }, [])

  const playing = puzzle !== undefined && puzzle.playable && !puzzle.solved && !puzzle.failed

  // Every so often one tile garbles for a blink.
  useEffect(() => {
    if (!playing || calm()) return
    let restore: ReturnType<typeof setTimeout>
    const timer = setInterval(() => {
      const whole = order.filter((w) => w !== puzzle.lostTile)
      const word = whole[Math.floor(Math.random() * whole.length)]
      if (!word) return
      setFlicker({ word, as: garble(word) })
      restore = setTimeout(() => setFlicker(undefined), 350)
    }, 7000)
    return () => {
      clearInterval(timer)
      clearTimeout(restore)
      setFlicker(undefined)
    }
  }, [playing, order])

  // Counts down the lockout.
  useEffect(() => {
    if (!puzzle?.failed) return
    setNow(Date.now())
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [puzzle?.failed])

  const stopMoving = () => timers.current.forEach(clearTimeout)
  useEffect(() => stopMoving, [])

  /** Every shuffle, with taps on tiles ignored until it has settled. */
  const move = (lead: number, scatterMs: number, slideMs: number) => {
    stopMoving()
    guard.move(lead + scatterMs + slideMs)
    setScatter(false)
    setSlow(scatterMs === RUDY_SCATTER_MS)
    const run = () => {
      setOrder((o) => shuffle(o))
      if (!scatterMs) return
      setScatter(true)
      timers.current = [
        setTimeout(() => setScatter(false), scatterMs),
        setTimeout(() => setSlow(false), scatterMs + slideMs),
      ]
    }
    if (lead) timers.current = [setTimeout(run, lead)]
    else run()
  }

  const rudyShuffle = useRef(() => {})
  rudyShuffle.current = () => {
    if (puzzle) setMessage(`RUDY: ${pickLine(puzzle.taunts.reorganizing)}`)
    if (calm()) move(RUDY_LEAD_MS, 0, 0)
    else move(RUDY_LEAD_MS, RUDY_SCATTER_MS, RUDY_SLIDE_MS)
  }

  // Now and then, when the player is here but idle, Rudy shuffles the grid himself.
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

  // Chosen when the board is solved or locked, so they stay put while it shows.
  const solvedLine = useMemo(() => puzzle && pickLine(puzzle.taunts.solved), [puzzle?.solved])
  const failedLine = useMemo(() => puzzle && pickLine(puzzle.taunts.failed), [puzzle?.failed])

  if (!puzzle) {
    return (
      <div className="p-4 text-center">
        <p className="text-gray-400">{message || 'Loading...'}</p>
        <Link to={back} className="underline">All grids</Link>
      </div>
    )
  }

  const tap = (word: string, clicks: number) => {
    // A keyboard click (no clicks counted) has no press to go back to.
    const pressedAt = clicks ? pressed.current.get(word) : undefined
    pressed.current.delete(word)
    if (!guard.allows(pressedAt)) return
    if (word === corrupt) return setCorrupt(undefined)
    setMessage('')
    setPicked((p) => (p.includes(word) ? p.filter((w) => w !== word) : p.length < 4 ? [...p, word] : p))
  }

  const mix = () => {
    // Sometimes the tiles fly apart and slide back.
    if (!calm() && Math.random() < 0.25) move(0, SCATTER_MS, SLIDE_MS)
    else move(0, 0, 0)
  }

  const submit = async () => {
    setBusy(true)
    setMessage('')
    try {
      const { result, puzzle: next } = await play.send(picked)
      if (result === 'right') setPicked([])
      else {
        setShudder(true)
        setTimeout(() => setShudder(false), 500)
        setMessage(`${result === 'one-away' ? 'One away... ' : ''}RUDY: ${pickLine(grumbleSet(next.taunts, next.mistakes))}`)
        if (next.failed) setPicked([])
      }
      show(next)
    } catch (err) {
      setMessage((err as Error).message)
    }
    setBusy(false)
  }

  const retry = async () => {
    setBusy(true)
    try {
      show(await play.retry())
      setPicked([])
      setMessage('')
    } catch (err) {
      setMessage((err as Error).message)
    }
    setBusy(false)
  }

  const wait = puzzle.retryAt ? Math.max(0, Math.ceil((Date.parse(puzzle.retryAt) - now - skew) / 1000)) : 0
  const button = 'flex-1 rounded-lg border border-gray-500 py-3 font-bold disabled:opacity-40'

  return (
    <div className="wg p-3 flex flex-col gap-3 max-w-md mx-auto">
      {trial && <TrialBar onRestart={onRestart} />}
      <div className="flex items-baseline justify-between gap-2">
        <h1 className="wg-title">{puzzle.name}</h1>
        <div className="flex gap-3 shrink-0">
          <Link to={back} className="text-sm underline">All grids</Link>
          <HomeLink />
        </div>
      </div>
      {playing && <p className="text-sm text-gray-400">Find four groups of four.</p>}
      {puzzle.solved && <p className="wg-rudy">RUDY: {solvedLine}</p>}
      {!trial && <DecoderBox game={puzzle.id} solved={puzzle.solved} viewAs={viewAs} />}

      {puzzle.clue && (
        <div className="rounded-lg border border-green-500 p-3">
          <div className="text-sm text-gray-400">UNLOCKED</div>
          <div className="whitespace-pre-wrap break-words">{puzzle.clue}</div>
        </div>
      )}

      {puzzle.found.map((g) => (
        <div key={g.level} className={`cn-group cn-level-${g.level}`}>
          <div className="font-bold">{g.name}</div>
          <div className="text-sm">{g.words.join(', ')}</div>
        </div>
      ))}

      <div className={`cn-grid ${shudder ? 'cn-shudder' : ''} ${scatter ? 'cn-scatter' : ''} ${slow ? 'cn-slow' : ''}`}>
        {order.map((word) => {
          const text = flicker?.word === word ? flicker.as : word
          // Broken for the whole game: picked like any tile, but its word never shows.
          if (word === puzzle.lostTile) {
            return (
              <button
                key={word}
                className={`cn-tile cn-static cn-lost ${picked.includes(word) ? 'cn-picked' : ''}`}
                aria-label="Tile lost"
                aria-pressed={picked.includes(word)}
                disabled={!playing}
                onPointerDown={() => pressed.current.set(word, Date.now())}
                onClick={(e) => tap(word, e.detail)}
              >
                <span className="cn-repair">TILE LOST</span>
              </button>
            )
          }
          return word === corrupt && playing ? (
            <button
              key={word}
              className="cn-tile cn-static"
              aria-label="Corrupted tile: tap to repair"
              onPointerDown={() => pressed.current.set(word, Date.now())}
              onClick={(e) => tap(word, e.detail)}
            >
              <span className="cn-repair">TAP TO REPAIR</span>
            </button>
          ) : (
            <button
              key={word}
              className={`cn-tile ${picked.includes(word) ? 'cn-picked' : ''}`}
              style={{ fontSize: tileFontSize(word) }}
              aria-label={word}
              aria-pressed={picked.includes(word)}
              disabled={!playing}
              onPointerDown={() => pressed.current.set(word, Date.now())}
              onClick={(e) => tap(word, e.detail)}
            >
              {text}
            </button>
          )
        })}
      </div>

      {message && <p role="status" className="text-center text-amber-300">{message}</p>}

      {puzzle.playable && !puzzle.solved && (
        <p className="text-center text-sm" aria-label={`${puzzle.maxMistakes - puzzle.mistakes} mistakes left`}>
          Mistakes left: {'● '.repeat(puzzle.maxMistakes - puzzle.mistakes) || 'none'}
        </p>
      )}
      {playing && (
        <div className="flex gap-2">
          <button className={button} onClick={mix}>Shuffle</button>
          <button className={button} disabled={picked.length === 0} onClick={() => setPicked([])}>Deselect</button>
          <button className={`${button} bg-green-700`} disabled={picked.length !== 4 || busy || viewAs !== undefined} onClick={submit}>
            Submit
          </button>
        </div>
      )}
      {puzzle.failed && (
        <>
          <p className="wg-rudy">RUDY: {failedLine}</p>
          <button className={`${RETRY_BUTTON} self-center`} disabled={wait > 0 || busy || viewAs !== undefined} onClick={retry}>
            {wait > 0 ? `Try again in ${Math.floor(wait / 60)}:${String(wait % 60).padStart(2, '0')}` : 'Try again'}
          </button>
        </>
      )}
      {puzzle.solvedBy.length > 0 && <p className="text-sm">Solved by: {puzzle.solvedBy.join(', ')}</p>}
      {!trial && <HintBox game="connections" id={id} viewAs={viewAs} />}
    </div>
  )
}
