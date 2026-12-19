import { useRef, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { usePolled } from '../player/poll'
import { adminApi, type Terminal } from './api'

const when = (iso: string) =>
  new Date(iso).toLocaleString('en-US', { timeZone: 'America/New_York', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })

// The server notes a sighting at most once a minute.
const seen = (iso: string | null) =>
  !iso ? 'Not seen yet' : Date.now() - new Date(iso).getTime() < 2 * 60_000 ? 'Seen just now' : `Seen ${when(iso)}`

/** The GIFTNET Terminal: the status board on the TV. */
export default function TerminalSetting() {
  const dialog = useRef<HTMLDialogElement>(null)
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [code, setCode] = useState('')
  // Bumped to ask for the list again at once.
  const [changes, setChanges] = useState(0)
  const { data, error } = usePolled(() => adminApi.terminals(), changes)

  const connect = async () => {
    dialog.current?.close()
    // Asked in the press itself, or the browser refuses it. Not every browser has it.
    document.documentElement.requestFullscreen?.()?.catch(() => {})
    setBusy(true)
    setMessage('')
    try {
      await adminApi.connectTerminal()
      // Without reloading the page, which would leave full screen.
      navigate('/terminal', { replace: true })
    } catch (err) {
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {})
      setMessage(`Not connected: ${(err as Error).message}`)
      setBusy(false)
    }
  }

  const approve = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setMessage('')
    try {
      await adminApi.approveTerminal(code)
      setCode('')
      setMessage('Approved. The screen shows the board in a few seconds.')
    } catch (err) {
      setMessage(`Not connected: ${(err as Error).message}`)
    } finally {
      setBusy(false)
    }
  }

  const disconnect = async (terminal: Terminal) => {
    if (!window.confirm(`Disconnect the Terminal connected ${when(terminal.connectedAt)}? Its screen goes back to a code.`)) return
    setBusy(true)
    setMessage('')
    try {
      await adminApi.disconnectTerminal(terminal.id)
      setChanges((n) => n + 1)
    } catch (err) {
      setMessage(`Not disconnected: ${(err as Error).message}`)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <h1 className="font-semibold">GIFTNET Terminal</h1>
      <p className="text-sm text-gray-300">A family status board for the TV. It shows no passwords and nothing about any gift.</p>
      {data && data.terminals.length === 0 && <p>No Terminal is connected.</p>}
      {data && data.terminals.length > 0 && (
        <ul aria-label="Connected Terminals" className="flex flex-col gap-2">
          {data.terminals.map((t) => (
            <li key={t.id} className="flex items-center justify-between gap-3 rounded-lg border border-gray-600 px-3 py-2">
              <div>
                <p>Connected {when(t.connectedAt)}</p>
                <p className="text-sm text-gray-300">{seen(t.lastSeenAt)}</p>
              </div>
              <button
                type="button"
                className="shrink-0 rounded-lg bg-gray-700 px-3 py-2 disabled:opacity-50"
                disabled={busy}
                aria-label={`Disconnect the Terminal connected ${when(t.connectedAt)}`}
                onClick={() => disconnect(t)}
              >
                Disconnect
              </button>
            </li>
          ))}
        </ul>
      )}
      <form className="flex flex-col gap-1" onSubmit={approve}>
        <label htmlFor="terminal-code">Connect a screen</label>
        <p className="text-sm text-gray-300">Open xmas.branam.us/terminal on it and type the code it shows.</p>
        <div className="flex gap-2">
          <input
            id="terminal-code"
            className="min-w-0 flex-1 rounded-lg border border-gray-600 bg-gray-800 px-3 py-2 uppercase"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            maxLength={20}
          />
          <button className="shrink-0 rounded-lg bg-violet-600 px-4 py-2 disabled:opacity-50" disabled={busy || !code.trim()}>
            Connect
          </button>
        </div>
      </form>
      <button type="button" className="py-2 rounded-lg bg-violet-600 disabled:opacity-50" disabled={busy} onClick={() => dialog.current?.showModal()}>
        Use this browser as the GIFTNET Terminal
      </button>
      <a href="/terminal/preview" target="_blank" rel="noreferrer" className="py-2 rounded-lg border border-gray-600 text-center">
        Preview the board in a new tab
      </a>
      {(message || error) && <p role="status" className="text-amber-300">{message || error}</p>}
      <dialog ref={dialog} className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-lg border border-gray-600 bg-gray-800 p-4 text-white backdrop:bg-black/70">
        <h2 className="font-semibold">Use this browser as the Terminal?</h2>
        <p className="mt-2 text-sm text-gray-300">
          This signs this browser out. It will only be able to show the status board. Your other devices stay signed in.
        </p>
        <form method="dialog" className="mt-4 flex justify-end gap-2">
          <button className="rounded-lg bg-gray-600 px-4 py-2">Cancel</button>
          <button type="button" className="rounded-lg bg-red-700 px-4 py-2 font-semibold" onClick={connect}>
            Sign out and use as Terminal
          </button>
        </form>
      </dialog>
    </>
  )
}
