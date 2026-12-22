// The pinball machine's service panel on a phone: its test mode. The presses are
// kept here until sent; only the server knows the sequence.
import { useState } from 'react'
import { sendTest, type TestButton, type TestPanel } from './api'

const BUTTONS: [TestButton, string][] = [
  ['left', 'Left flipper'],
  ['right', 'Right flipper'],
  ['start', 'Start'],
  ['coin', 'Coin'],
]
const BUTTON = 'rounded-lg border-2 px-3 py-4 text-lg font-bold uppercase disabled:opacity-50'

export default function ServicePanel({ test, changed }: { test: TestPanel; changed: () => void }) {
  const [pressed, setPressed] = useState<TestButton[]>([])
  const [busy, setBusy] = useState(false)
  const [said, setSaid] = useState('')

  const send = async (body: Parameters<typeof sendTest>[0]) => {
    setBusy(true)
    setSaid('')
    try {
      if (await sendTest(body)) setSaid('SELF-TEST: wrong sequence. Try again.')
      setPressed([])
    } catch {
      setSaid("That didn't get through. Try again.")
    }
    setBusy(false)
    changed()
  }

  return (
    <section aria-label="Service panel" className="flex flex-col gap-3 rounded-xl border-2 border-amber-400 p-3">
      <h2 className="text-lg font-bold">Service panel</h2>
      {test.up ? (
        <>
          <p role="status" className="font-bold text-amber-300">The test is running: look at the TV.</p>
          <button type="button" className={`${BUTTON} border-green-400 bg-green-900`} disabled={busy} onClick={() => send({ off: true })}>
            Back to the systems
          </button>
          <button type="button" className={`${BUTTON} border-gray-500`} disabled={busy} onClick={() => send({ again: true })}>
            Run it again
          </button>
        </>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-2">
            {BUTTONS.map(([id, name]) => (
              <button
                key={id}
                type="button"
                className={`${BUTTON} border-gray-500 bg-gray-800 active:bg-gray-600`}
                disabled={busy || pressed.length >= 12}
                onClick={() => {
                  setSaid('')
                  setPressed((now) => [...now, id])
                }}
              >
                {name}
              </button>
            ))}
          </div>
          <p className="min-h-6 break-words" aria-live="polite">
            {pressed.length ? `Entered: ${pressed.map((id) => BUTTONS.find(([b]) => b === id)![1]).join(', ')}` : 'Nothing entered.'}
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" className={`${BUTTON} border-gray-500`} disabled={busy || !pressed.length} onClick={() => setPressed([])}>
              Clear
            </button>
            <button type="button" className={`${BUTTON} border-green-400 bg-green-900`} disabled={busy || !pressed.length} onClick={() => send({ pressed })}>
              Run test
            </button>
          </div>
        </>
      )}
      {said && <p role="status" className="font-bold text-red-400">{said}</p>}
    </section>
  )
}
