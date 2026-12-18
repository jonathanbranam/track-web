import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { adminApi } from './api'

/** The GIFTNET Terminal: the status board on the TV. */
export default function TerminalSetting() {
  const dialog = useRef<HTMLDialogElement>(null)
  const navigate = useNavigate()
  // Undefined until known.
  const [connectedAt, setConnectedAt] = useState<string | null>()
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    adminApi.terminal().then(
      (r) => setConnectedAt(r.connectedAt),
      (e: Error) => setMessage(e.message)
    )
  }, [])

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

  const disconnect = async () => {
    if (!window.confirm('Disconnect the Terminal? Its screen goes blank.')) return
    setBusy(true)
    setMessage('')
    try {
      setConnectedAt((await adminApi.disconnectTerminal()).connectedAt)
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
      {connectedAt !== undefined && (
        <p>
          {connectedAt
            ? `A Terminal is connected, since ${new Date(connectedAt).toLocaleString('en-US', { timeZone: 'America/New_York', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}.`
            : 'No Terminal is connected.'}
        </p>
      )}
      <button type="button" className="py-2 rounded-lg bg-violet-600 disabled:opacity-50" disabled={busy} onClick={() => dialog.current?.showModal()}>
        Use this browser as the GIFTNET Terminal
      </button>
      {connectedAt && (
        <button type="button" className="py-2 rounded-lg bg-gray-700 disabled:opacity-50" disabled={busy} onClick={disconnect}>
          Disconnect the Terminal
        </button>
      )}
      <a href="/terminal/preview" target="_blank" rel="noreferrer" className="py-2 rounded-lg border border-gray-600 text-center">
        Preview the board in a new tab
      </a>
      {message && <p role="status" className="text-amber-300">{message}</p>}
      <dialog ref={dialog} className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-lg border border-gray-600 bg-gray-800 p-4 text-white backdrop:bg-black/70">
        <h2 className="font-semibold">Use this browser as the Terminal?</h2>
        <p className="mt-2 text-sm text-gray-300">
          This signs this browser out. It will only be able to show the status board. Your other devices stay signed in.
          {connectedAt && ' The Terminal connected now will stop.'}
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
