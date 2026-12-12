import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import TrialBar from '../admin/TrialBar'
import { livePlay, trialPlay, type ConnPuzzle } from './api'
import { garble, grumble, keepOrder, shuffle, tileFontSize } from './logic'
import '../words/words.css'
import './connections.css'

const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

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
  const [flicker, setFlicker] = useState<{ word: string; as: string }>()
  const [corrupt, setCorrupt] = useState<string>()
  const [now, setNow] = useState(Date.now())
  const [busy, setBusy] = useState(false)
  const corrupted = useRef(false)

  const show = (next: ConnPuzzle) => {
    setPuzzle(next)
    setOrder((o) => keepOrder(o, next.tiles))
    // Now and then a board opens with one tile lost in static until tapped.
    if (!corrupted.current && next.tiles.length) {
      corrupted.current = true
      if (!calm() && Math.random() < 0.3) setCorrupt(next.tiles[Math.floor(Math.random() * next.tiles.length)])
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
      const word = order[Math.floor(Math.random() * order.length)]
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

  if (!puzzle) {
    return (
      <div className="p-4 text-center">
        <p className="text-gray-400">{message || 'Loading...'}</p>
        <Link to={back} className="underline">All grids</Link>
      </div>
    )
  }

  const tap = (word: string) => {
    if (word === corrupt) return setCorrupt(undefined)
    setMessage('')
    setPicked((p) => (p.includes(word) ? p.filter((w) => w !== word) : p.length < 4 ? [...p, word] : p))
  }

  const mix = async () => {
    setOrder((o) => shuffle(o))
    // Sometimes the tiles fly apart and slide back.
    if (!calm() && Math.random() < 0.25) {
      setScatter(true)
      await pause(450)
      setScatter(false)
    }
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
        setMessage(`${result === 'one-away' ? 'One away... ' : ''}RUDY: ${grumble(next.mistakes)}`)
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

  const wait = puzzle.retryAt ? Math.max(0, Math.ceil((Date.parse(puzzle.retryAt) - now) / 1000)) : 0
  const button = 'flex-1 rounded-lg border border-gray-500 py-3 font-bold disabled:opacity-40'

  return (
    <div className="wg p-3 flex flex-col gap-3 max-w-md mx-auto">
      {trial && <TrialBar onRestart={onRestart} />}
      <div className="flex items-baseline justify-between gap-2">
        <h1 className="wg-title">GRID {puzzle.id}</h1>
        <Link to={back} className="text-sm underline shrink-0">All grids</Link>
      </div>
      {playing && <p className="text-sm text-gray-400">Find four groups of four.</p>}
      {puzzle.solved && <p className="wg-rudy">RUDY: You sorted my files?! Impossible.</p>}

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

      <div className={`cn-grid ${shudder ? 'cn-shudder' : ''} ${scatter ? 'cn-scatter' : ''}`}>
        {order.map((word) => {
          const text = flicker?.word === word ? flicker.as : word
          return word === corrupt && playing ? (
            <button key={word} className="cn-tile cn-static" aria-label="Corrupted tile: tap to repair" onClick={() => tap(word)} />
          ) : (
            <button
              key={word}
              className={`cn-tile ${picked.includes(word) ? 'cn-picked' : ''}`}
              style={{ fontSize: tileFontSize(word) }}
              aria-label={word}
              aria-pressed={picked.includes(word)}
              disabled={!playing}
              onClick={() => tap(word)}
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
          <p className="wg-rudy">RUDY: Four mistakes. ACCESS DENIED.</p>
          <button className={`${button} flex-none bg-green-700`} disabled={wait > 0 || busy || viewAs !== undefined} onClick={retry}>
            {wait > 0 ? `Try again in ${Math.floor(wait / 60)}:${String(wait % 60).padStart(2, '0')}` : 'Try again'}
          </button>
        </>
      )}
      {puzzle.solvedBy.length > 0 && <p className="text-sm">Solved by: {puzzle.solvedBy.join(', ')}</p>}
    </div>
  )
}
