// The pinball machine's service panel on a phone: its test mode. The presses are
// kept here until sent; only the server knows the sequence.
import { useEffect, useState, type ReactNode } from 'react'
import { sendTest, type TestButton, type TestPanel } from './api'

const BUTTONS: [TestButton, string][] = [
  ['left', 'Left flipper'],
  ['right', 'Right flipper'],
  ['start', 'Start'],
  ['coin', 'Coin'],
]
const BUTTON = 'rounded-lg border-2 px-3 py-4 text-lg font-bold uppercase disabled:opacity-50'

/** `notice`: why the server would not take it, shown by the button that asked. */
export default function ServicePanel({ test, changed, refused, notice }: { test: TestPanel; changed: () => void; refused: (why: string) => void; notice?: ReactNode }) {
  const [pressed, setPressed] = useState<TestButton[]>([])
  const [busy, setBusy] = useState(false)
  const [said, setSaid] = useState('')
  // What this phone sent, until the TV has shown how it went.
  const [sent, setSent] = useState<{ wrong: boolean; out: number }>()
  const playing = !!sent || !!test.playing

  useEffect(() => {
    if (!sent) return
    const timer = setTimeout(() => {
      if (sent.wrong) setSaid('SELF-TEST: wrong sequence. Try again.')
      setSent(undefined)
      changed()
    }, sent.out)
    return () => clearTimeout(timer)
  }, [sent])

  const send = async (body: Parameters<typeof sendTest>[0]) => {
    setBusy(true)
    setSaid('')
    try {
      const { wrong, busy, out, refused: why } = await sendTest(body)
      if (why) {
        // What was entered is kept.
        refused(why)
      } else if (busy) {
        setSaid('A test is already running on the TV. Try again in a moment.')
      } else {
        if (out) setSent({ wrong, out })
        else if (wrong) setSaid('SELF-TEST: wrong sequence. Try again.')
        setPressed([])
      }
    } catch {
      setSaid("That didn't get through. Try again.")
    }
    setBusy(false)
    changed()
  }

  return (
    <section aria-label="Service panel" className="flex flex-col gap-3 rounded-xl border-2 border-amber-400 p-3">
      <h2 className="text-lg font-bold">Service panel</h2>
      {playing ? (
        <p role="status" className="font-bold text-amber-300">The test is running on the TV.</p>
      ) : test.up ? (
        <>
          <p role="status" className="font-bold text-amber-300">The test is running: look at the TV.</p>
          <button type="button" className={`${BUTTON} border-green-400 bg-green-900`} disabled={busy} onClick={() => send({ off: true })}>
            Back to the systems
          </button>
          <button type="button" className={`${BUTTON} border-gray-500`} disabled={busy} onClick={() => send({ again: true })}>
            Run it again
          </button>
          {notice}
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
          {notice}
          <div className="grid grid-cols-2 gap-2">
            <button type="button" className={`${BUTTON} border-gray-500`} disabled={busy || !pressed.length} onClick={() => setPressed([])}>
              Clear
            </button>
            <button type="button" className={`${BUTTON} border-green-400 bg-green-900`} disabled={busy || test.wait || !pressed.length} onClick={() => send({ pressed })}>
              Run test
            </button>
          </div>
        </>
      )}
      {said && <p role="status" className="font-bold text-red-400">{said}</p>}
    </section>
  )
}
