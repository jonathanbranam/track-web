import { useEffect, useState } from 'react'
import './broken.css'
import { fillLine, flickerName, statusPanels, swapLetters, type SystemPage } from './system'

const REDUCED = '(prefers-reduced-motion: reduce)'

function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() => window.matchMedia(REDUCED).matches)
  useEffect(() => {
    const media = window.matchMedia(REDUCED)
    const update = () => setReduced(media.matches)
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])
  return reduced
}

/** Counts up every `ms` while `on`. */
function useTick(ms: number, on: boolean): number {
  const [tick, setTick] = useState(0)
  useEffect(() => {
    if (!on) return
    const timer = setInterval(() => setTick((n) => n + 1), ms)
    return () => clearInterval(timer)
  }, [ms, on])
  return tick
}

// A title that now and then swaps two letters for a moment.
function Title({ text, moving }: { text: string; moving: boolean }) {
  const tick = useTick(300, moving)
  const [shown, setShown] = useState(text)
  useEffect(() => setShown(moving && tick % 12 === 11 ? swapLetters(text) : text), [tick, text, moving])
  return (
    <h1 className="xb-title" aria-label={text}>
      <span aria-hidden="true">{shown}</span>
    </h1>
  )
}

function Recipient({ names, moving }: { names: string[]; moving: boolean }) {
  const tick = useTick(450, moving)
  const [shown, setShown] = useState('#######')
  useEffect(() => setShown(moving ? flickerName(names) : '#######'), [tick, moving])
  return (
    <div className="xb-panel">
      <span className="xb-label">Recipient</span>
      <span className="xb-bad">
        <span className="sr-only">unreadable</span>
        <span aria-hidden="true">{shown}</span>
      </span>
    </div>
  )
}

// The rogue AI's lines, typed out one after another. All at once with reduced motion.
function Rogue({ lines, moving }: { lines: string[]; moving: boolean }) {
  const [at, setAt] = useState({ line: 0, chars: 0 })
  const line = lines[at.line % lines.length]

  useEffect(() => {
    if (!moving) return
    const done = at.chars >= line.length
    const timer = setTimeout(
      () => setAt(done ? { line: at.line + 1, chars: 0 } : { ...at, chars: at.chars + 1 }),
      done ? 4000 : 55
    )
    return () => clearTimeout(timer)
  }, [at, line, moving])

  return (
    <div className="xb-rogue">
      <span className="xb-label">Incoming message</span>
      {moving ? (
        <p>
          <span className="sr-only">{line}</span>
          <span aria-hidden="true">{line.slice(0, at.chars)}_</span>
        </p>
      ) : (
        lines.map((text, i) => <p key={i}>{text}</p>)
      )}
    </div>
  )
}

/**
 * The gift tracking system, broken. It is given nothing about the gift scanned,
 * only the stage and the admin's names and lines.
 */
export default function BrokenSystem({ page }: { page: SystemPage }) {
  const { stage, systemName } = page
  const restored = stage === 4
  const reduced = useReducedMotion()
  const moving = !reduced && !restored
  // Stage 2: the panels reboot for 3 seconds out of every 20.
  const seconds = useTick(1000, moving && stage === 2)
  const rebooting = moving && stage === 2 && seconds % 20 >= 17
  const lines = page.lines.map((l) => fillLine(l, page))

  return (
    <section className={`xb xb-stage${stage}${moving ? ' xb-moving' : ''}`}>
      {stage === 3 && <div className="xb-eye" role="img" aria-label="A glowing eye is watching" />}
      <Title text={systemName} moving={moving} />
      <p className="xb-sub">Gift Assignment Service v2.4</p>
      <p className={restored ? 'xb-alert xb-ok' : 'xb-alert'}>
        {restored
          ? 'System restored.'
          : stage === 3
            ? `SYSTEM HIJACKED. ${page.goodAiName} has lost control.`
            : 'SYSTEM MALFUNCTION. Gift tracking is broken.'}
      </p>

      <div className="xb-panels">
        {rebooting ? (
          <div role="status">
            <p>REBOOTING {systemName}...</p>
            <p>Checking memory... FAIL</p>
            <p>Loading gift records... FAIL</p>
          </div>
        ) : (
          <>
            {statusPanels(stage).map((panel) => (
              <div key={panel.label} className="xb-panel">
                <span className="xb-label">{panel.label}</span>
                <span className={panel.bad ? 'xb-bad' : 'xb-ok'}>{panel.value}</span>
              </div>
            ))}
            {!restored && <Recipient names={page.names} moving={moving} />}
          </>
        )}
      </div>

      {!restored && lines.length > 0 && <Rogue lines={lines} moving={moving} />}
      {!restored && <div className="xb-scanlines" aria-hidden="true" />}
    </section>
  )
}
