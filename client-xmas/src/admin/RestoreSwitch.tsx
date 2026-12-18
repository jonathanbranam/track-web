import { useRef, useState } from 'react'
import { adminApi, type SystemSettings } from './api'

type Saved = { settings: SystemSettings; stage: number }

/** The "Restore the system" switch. Either way asks first; only confirming saves. */
export default function RestoreSwitch({ restored, onSaved }: { restored: boolean; onSaved: (r: Saved) => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  const save = async () => {
    dialog.current?.close()
    setBusy(true)
    setMessage('')
    try {
      onSaved(await adminApi.setRestored(!restored))
    } catch (err) {
      setMessage(`Not saved: ${(err as Error).message}`)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <label className={`flex items-center gap-3 rounded-lg border-2 p-3 ${restored ? 'border-green-400 bg-green-900' : 'border-gray-600 bg-gray-800'}`}>
        <input
          type="checkbox"
          role="switch"
          className="size-5"
          checked={restored}
          disabled={busy}
          onChange={() => dialog.current?.showModal()}
        />
        <span>
          <span className="block font-semibold">Restore the system</span>
          <span className="block text-sm text-gray-300">
            {restored ? 'On: players see the system restored.' : 'Off: players see the broken system. No date turns this on.'}
          </span>
        </span>
      </label>
      {message && <p role="status" className="text-amber-300">{message}</p>}
      <dialog ref={dialog} className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-lg border border-gray-600 bg-gray-800 p-4 text-white backdrop:bg-black/70">
        <h2 className="font-semibold">{restored ? 'Break the system again?' : 'Restore the system?'}</h2>
        <p className="mt-2 text-sm text-gray-300">
          {restored
            ? "Players will see the broken system again, at today's stage by date. Anyone who has seen it restored will remember."
            : 'Players will see "System restored.": a clean page with every panel online and no rogue AI. This reveals the ending to anyone who looks.'}
        </p>
        <form method="dialog" className="mt-4 flex justify-end gap-2">
          {/* First, so it has the focus: Enter does not reveal anything. */}
          <button className="rounded-lg bg-gray-600 px-4 py-2">Cancel</button>
          <button type="button" className="rounded-lg bg-red-700 px-4 py-2 font-semibold" onClick={save}>
            {restored ? 'Turn off' : 'Restore'}
          </button>
        </form>
      </dialog>
    </>
  )
}
