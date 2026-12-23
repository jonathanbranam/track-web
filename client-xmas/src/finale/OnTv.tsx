// "On the TV": the machine or a system's page, picked with one tap. The phones
// and the Remote have the same one.
import { useEffect, useState } from 'react'
import { useWait } from '../wait'
import { sendPictureChoice, type PhoneHold, type PhonePicture } from './api'
import { SymbolArt, puzzleName } from './symbols'

type Choice = Parameters<typeof sendPictureChoice>[0]

interface Props {
  pictures: PhonePicture[]
  /** A test has the TV: nothing is marked. */
  testUp?: boolean
  /** The pick waits for a repair animation or a story screen. */
  waiting?: boolean
  disabled: boolean
  pick: (body: Choice) => void
}

export function OnTv({ pictures, testUp, waiting, disabled, pick }: Props) {
  const machine = !testUp && !pictures.some((p) => p.shown)
  const button = (on: boolean) =>
    `flex items-center gap-1.5 rounded-lg border-2 px-2.5 py-2 text-sm font-bold disabled:opacity-50 ${on ? 'border-green-400 bg-green-800 text-white' : 'border-gray-500 bg-gray-800 text-white'}`
  return (
    <section aria-label="On the TV" className="flex flex-col gap-1.5 text-left">
      <h2 className="text-sm font-bold uppercase">On the TV</h2>
      <div className="flex flex-wrap gap-1.5">
        <button type="button" className={button(machine)} aria-pressed={machine} disabled={disabled} onClick={() => pick({ off: true })}>
          {machine && <span aria-hidden="true">&#10003;</span>}
          The machine
        </button>
        {pictures.map((p) => (
          <button key={`${p.gameId}:${p.symbol}`} type="button" className={button(p.shown)} aria-pressed={p.shown} disabled={disabled} onClick={() => pick({ gameId: p.gameId, symbol: p.symbol })}>
            {p.shown && <span aria-hidden="true">&#10003;</span>}
            <SymbolArt symbol={p.symbol} className="size-5 shrink-0" />
            {puzzleName(p)}
          </button>
        ))}
      </div>
      {waiting && <p role="status" className="text-sm font-bold text-amber-300">It comes up when the TV is done.</p>}
    </section>
  )
}

/** A phone's presses of the TV's switch, and what the last one was told. */
export function useTvPick(changed: () => void) {
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState('')
  // A refusal is soon out of date: the self-test ends by itself.
  useEffect(() => {
    if (!failed) return
    const timer = setTimeout(() => setFailed(''), 8_000)
    return () => clearTimeout(timer)
  }, [failed])
  const pick = async (body: Choice) => {
    setBusy(true)
    setFailed('')
    try {
      setFailed((await sendPictureChoice(body)) ?? '')
    } catch {
      setFailed("That didn't get through. Try again.")
    }
    setBusy(false)
    changed()
  }
  return { busy, failed, pick }
}

/**
 * Who has the TV, counting down. `held`: another player does, so this phone's
 * switch is off until the count is out.
 */
export function useHold(hold: PhoneHold | undefined, from: unknown) {
  const left = useWait(hold?.seconds, from)
  if (!hold || !left) return { held: false, line: '' }
  const line = !hold.mine
    ? `${hold.by} is showing ${hold.showing ?? 'the machine'}: ${left} s`
    : hold.open
      ? `Others can take the TV now. You can hold it again in ${left} s`
      : `You have the TV: ${left} s`
  return { held: !hold.mine, line }
}

export function PhoneOnTv({ changed, hold, from, ...props }: Omit<Props, 'disabled' | 'pick'> & { changed: () => void; hold?: PhoneHold; from: unknown }) {
  const { busy, failed, pick } = useTvPick(changed)
  const { held, line } = useHold(hold, from)
  return (
    <div className="flex flex-col gap-1">
      <OnTv {...props} disabled={busy || held} pick={pick} />
      {line && <p className="text-sm font-bold text-amber-300">{line}</p>}
      {failed && <p role="status" className="text-amber-300">{failed}</p>}
    </div>
  )
}
