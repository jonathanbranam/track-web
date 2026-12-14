import { useCallback, useEffect, useRef, useState } from 'react'
import './broken.css'
import {
  errorLine,
  fillLine,
  flickerName,
  recoveryAt,
  statusPanels,
  swapLetters,
  type Glitch,
  type SystemPage,
} from './system'

const REDUCED = '(prefers-reduced-motion: reduce)'
// The recipient changes often, so it waits this long before replacing another error.
const ERROR_HOLD = 1200

type Report = (glitch: Glitch) => void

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
function Title({ text, moving, report }: { text: string; moving: boolean; report: Report }) {
  const tick = useTick(450, moving)
  const [shown, setShown] = useState(text)
  useEffect(() => {
    const swap = moving && tick % 12 === 11
    setShown(swap ? swapLetters(text) : text)
    if (swap) report('title')
  }, [tick, text, moving, report])
  return (
    <h1 className="xb-title" aria-label={text}>
      <span aria-hidden="true">{shown}</span>
    </h1>
  )
}

function Recipient({ names, moving, report }: { names: string[]; moving: boolean; report: Report }) {
  const tick = useTick(1200, moving)
  const [shown, setShown] = useState('#######')
  useEffect(() => {
    setShown(moving ? flickerName(names) : '#######')
    if (moving) report('recipient')
  }, [tick, moving, report])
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
function Rogue({ lines, moving, report }: { lines: string[]; moving: boolean; report: Report }) {
  const [at, setAt] = useState({ line: 0, chars: 0 })
  const line = lines[at.line % lines.length]

  useEffect(() => {
    if (moving && at.chars === 1) report('rogue')
  }, [at, moving, report])

  useEffect(() => {
    if (!moving) return
    const done = at.chars >= line.length
    const timer = setTimeout(
      () => setAt(done ? { line: at.line + 1, chars: 0 } : { ...at, chars: at.chars + 1 }),
      done ? 4000 : 83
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

// The Gift registry's block bar, forever trying to recover.
function Recovery({ stage, moving }: { stage: SystemPage['stage']; moving: boolean }) {
  const tick = useTick(900, moving)
  const [shown, setShown] = useState(() => recoveryAt(stage, 0))
  useEffect(() => setShown(recoveryAt(stage, moving ? tick : 0)), [stage, tick, moving])
  return <span className={`xb-recovery ${stage === 4 ? 'xb-ok' : 'xb-bad'}`}>{shown}</span>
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

  // Last error says what just glitched.
  const [lastError, setLastError] = useState('')
  const heldUntil = useRef(0)
  const report = useCallback<Report>(
    (glitch) => {
      if (glitch !== 'recipient') heldUntil.current = Date.now() + ERROR_HOLD
      else if (Date.now() < heldUntil.current) return
      setLastError(errorLine(stage, glitch))
    },
    [stage]
  )
  const wasRebooting = useRef(false)
  useEffect(() => {
    if (wasRebooting.current && !rebooting) report('reboot')
    wasRebooting.current = rebooting
  }, [rebooting, report])

  return (
    <section
      className={`xb xb-stage${stage}${moving ? ' xb-moving' : ''}`}
      // The CSS glitches come at the end of each cycle, so this is just after one.
      onAnimationIteration={(e) => {
        if (e.animationName === 'xb-split') report('title')
        if (e.animationName === 'xb-tear') report('tear')
      }}
    >
      {stage === 3 && <div className="xb-eye" role="img" aria-label="A glowing eye is watching" />}
      <Title text={systemName} moving={moving} report={report} />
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
              <div key={panel.label} className={panel.label === 'Last error' ? 'xb-panel xb-error' : 'xb-panel'}>
                <span className="xb-label">{panel.label}</span>
                {panel.label === 'Gift registry' ? (
                  <Recovery stage={stage} moving={moving} />
                ) : (
                  <span className={panel.bad ? 'xb-bad' : 'xb-ok'}>
                    {panel.label === 'Last error' && moving && lastError ? lastError : panel.value}
                  </span>
                )}
              </div>
            ))}
            {!restored && <Recipient names={page.names} moving={moving} report={report} />}
          </>
        )}
      </div>

      {!restored && lines.length > 0 && <Rogue lines={lines} moving={moving} report={report} />}
      {!restored && <div className="xb-scanlines" aria-hidden="true" />}
    </section>
  )
}
