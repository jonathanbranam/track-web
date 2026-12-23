import { useEffect, useRef, useState } from 'react'

/** What /api/version says, as the Admin app reads it. */
interface Version {
  sha: string
  commitTime: string | null
  buildTime: string | null
}

export interface Sizes {
  innerWidth: number
  innerHeight: number
  screen: { width: number; height: number }
  devicePixelRatio: number
}

/** The page first: it is what the board is drawn to. */
export function resolutionRows({ innerWidth, innerHeight, screen, devicePixelRatio: ratio }: Sizes): [string, string][] {
  return [
    ['Page', `${innerWidth} x ${innerHeight}`],
    ['Screen', `${screen.width} x ${screen.height}`],
    ['Pixel ratio', String(Math.round(ratio * 1000) / 1000)],
    ['Page x ratio', `${Math.round(innerWidth * ratio)} x ${Math.round(innerHeight * ratio)}`],
  ]
}

// The Admin app's format (client-admin DeployPage).
export function formatEastern(isoUtc: string | null): string {
  if (!isoUtc) return '-'
  return new Date(isoUtc).toLocaleString('en-US', {
    timeZone: 'America/New_York',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  })
}

const read = () => resolutionRows(window)

// A modal dialog takes the press outside it, so nothing under it is pressed.
function Popup({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const [rows, setRows] = useState(read)
  // Undefined while it is asked for, null when it could not be had.
  const [version, setVersion] = useState<Version | null>()

  useEffect(() => {
    ref.current?.showModal()
    const resized = () => setRows(read())
    window.addEventListener('resize', resized)
    fetch('/api/version', { cache: 'no-store' })
      .then((res) => (res.ok ? (res.json() as Promise<Version>) : null))
      .then(setVersion, () => setVersion(null))
    return () => window.removeEventListener('resize', resized)
  }, [])

  return (
    // The dialog has no padding, so only a press on the backdrop is on itself.
    <dialog
      ref={ref}
      className="tv-debug"
      aria-label="Debug information"
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
    >
      <div>
        <h2>Resolution</h2>
        <dl className="tv-debug-size">
          {rows.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <h2>Version</h2>
        {version ? (
          <dl>
            {[
              ['SHA', version.sha],
              ['Commit time', formatEastern(version.commitTime)],
              ['Build time', formatEastern(version.buildTime)],
            ].map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <p>{version === null ? 'Not available' : 'Asking...'}</p>
        )}
        <p className="tv-debug-agent">{navigator.userAgent}</p>
      </div>
    </dialog>
  )
}

/** A faint (i) that shows what the screen reports, for checking the TV itself. */
export default function DebugInfo() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button type="button" className="tv-info" aria-label="Debug information" title="Debug information" onClick={() => setOpen(true)}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M12 11v5M12 8v.01" />
        </svg>
      </button>
      {open && <Popup onClose={() => setOpen(false)} />}
    </>
  )
}
