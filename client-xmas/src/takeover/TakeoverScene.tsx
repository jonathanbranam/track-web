import { useEffect, useState } from 'react'
import { ELF_CUT_OFF, frameAt, rudyClaim } from './logic'
import './takeover.css'

const TICK_MS = 60
const TV_MS = 11_000

interface Props {
  systemName: string
  goodAiName: string
  onDone: () => void
  /** On the TV there is nobody to tap: it ends by itself. */
  tv?: boolean
}

/** The moment Rudy takes over. A still picture with reduced motion. */
export default function TakeoverScene({ systemName, goodAiName, onDone, tv = false }: Props) {
  const [still] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const claim = rudyClaim(systemName)
  const [ms, setMs] = useState(0)
  const frame = still ? ({ step: 'done', elf: ELF_CUT_OFF, rudy: claim } as const) : frameAt(ms, claim)
  const done = frame.step === 'done'

  useEffect(() => {
    if (still || done) return
    const began = Date.now() - ms
    const timer = setInterval(() => setMs(Date.now() - began), TICK_MS)
    return () => clearInterval(timer)
  }, [still, done])

  useEffect(() => {
    if (!tv) return
    const timer = setTimeout(onDone, TV_MS)
    return () => clearTimeout(timer)
  }, [tv])

  const eye = frame.step === 'eye' || frame.step === 'rudy' || done
  return (
    <div
      data-theme="takeover"
      role="dialog"
      aria-modal="true"
      aria-label={`Rudy takes over ${systemName}`}
      className={`tk-scene tk-s-${frame.step}${still ? '' : ' tk-moving'}${tv ? ' tk-tv' : ''}`}
      onClick={done && !tv ? onDone : undefined}
    >
      {!tv && !done && (
        <button type="button" className="tk-button tk-skip" autoFocus onClick={onDone}>
          Skip
        </button>
      )}
      <p className="tk-elf">
        <strong>{goodAiName}:</strong> <span className="sr-only">{ELF_CUT_OFF}</span>
        <span aria-hidden="true">{frame.elf}</span>
      </p>
      <div className={eye ? 'tk-eye tk-eye-big tk-open' : 'tk-eye tk-eye-big'} aria-hidden="true" />
      <p className="tk-rudy">
        <span className="sr-only">Rudy: {claim}</span>
        <span aria-hidden="true">{frame.rudy}</span>
      </p>
      {!tv && (
        <button type="button" className={done ? 'tk-button' : 'tk-button tk-hidden'} onClick={onDone}>
          Tap to go on
        </button>
      )}
    </div>
  )
}
