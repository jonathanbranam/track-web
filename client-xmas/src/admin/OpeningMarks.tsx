import { useEffect, useRef, useState } from 'react'
import { TurnItems } from '../player/TurnBox'
import { howMany, whoseTurn } from '../player/turns'
import type { Turn } from '../terminal/api'
import type { Gift } from './api'
import { describeGift, markOpened, undoOpened, type Marked } from './markOpened'

const KEPT = 8
const BOX_ID_LENGTH = 4
/** A turn just come up takes no tap for this long: the thumb was on the one before. */
const SETTLE_MS = 1000

interface Mark {
  key: number
  gifts: Gift[]
  warnings: string[]
  undone?: boolean
  error?: string
}

/** What went wrong or was left alone; '' when all was marked. */
const problems = ({ already, unknown, error }: Marked) =>
  [
    ...unknown.map((id) => `No present has the box ID ${id}.`),
    ...already.map((id) => `${id} was already opened.`),
    ...(error ? [`Not saved: ${error}. Try again.`] : []),
  ].join(' ')

function TurnNow({ turn, busy, onOpened }: { turn: Turn; busy: boolean; onOpened: (boxIds: string[]) => void }) {
  const [settled, setSettled] = useState(false)
  useEffect(() => {
    const timer = setTimeout(() => setSettled(true), SETTLE_MS)
    return () => clearTimeout(timer)
  }, [])
  return (
    <section aria-label="Turn now" className="rounded-xl p-3 border-4 border-yellow-300 bg-green-700">
      <h2 className="text-2xl font-bold">
        {whoseTurn(turn.name)} <span className="text-base font-normal">{howMany(turn)}</span>
      </h2>
      <TurnItems
        items={turn.items}
        action={(item) => (
          <button
            className="mt-2 w-full rounded-lg bg-yellow-300 px-4 py-3 text-xl font-bold text-black disabled:opacity-50"
            disabled={busy || !settled}
            onClick={() => onOpened(item.map((p) => p.boxId))}
          >
            {item.length > 1 ? `Opened all ${item.length}` : 'Opened it'}
          </button>
        )}
      />
    </section>
  )
}

/** The turn now with its "Opened it", a box ID to mark, and the last marks with Undo. */
export default function OpeningMarks({ turn, onChange }: { turn?: Turn; onChange: () => void }) {
  const [boxId, setBoxId] = useState('')
  const [marks, setMarks] = useState<Mark[]>([])
  const [busy, setBusy] = useState(false)
  const [turnNote, setTurnNote] = useState('')
  const [boxNote, setBoxNote] = useState('')
  // At once, where the state would let a second tap through before the next render.
  const working = useRef(false)
  const lastKey = useRef(0)
  const input = useRef<HTMLInputElement>(null)

  const run = async (work: () => Promise<void>) => {
    if (working.current) return
    working.current = true
    setBusy(true)
    setTurnNote('')
    setBoxNote('')
    await work()
    working.current = false
    setBusy(false)
    onChange()
  }

  const mark = async (boxIds: string[]) => {
    const result = await markOpened(boxIds)
    const { gifts, warnings } = result
    if (gifts.length) setMarks((all) => [{ key: ++lastKey.current, gifts, warnings }, ...all].slice(0, KEPT))
    return result
  }

  const markTurn = (boxIds: string[]) => run(async () => setTurnNote(problems(await mark(boxIds))))

  const markBox = (id: string) => {
    input.current?.focus()
    if (!id) return
    void run(async () => {
      const result = await mark([id])
      setBoxNote(problems(result))
      if (result.gifts.length) setBoxId('')
      // Left there to be read; the next one typed takes its place.
      else input.current?.select()
    })
  }

  const undo = ({ key, gifts }: Mark) =>
    run(async () => {
      const { left, error } = await undoOpened(gifts)
      setMarks((all) =>
        all.map((m) => (m.key !== key ? m : left.length ? { ...m, gifts: left, error } : { ...m, undone: true, error: undefined }))
      )
    })

  return (
    <>
      {turn && <TurnNow key={turn.items.flat().map((p) => p.boxId).join()} turn={turn} busy={busy} onOpened={markTurn} />}
      {turnNote && <p role="alert" className="text-red-400">{turnNote}</p>}

      <form
        className="flex flex-col gap-2 rounded-xl bg-gray-800 p-3"
        onSubmit={(e) => {
          e.preventDefault()
          markBox(boxId)
        }}
      >
        <label htmlFor="opened-box-id" className="font-semibold">Mark any box opened</label>
        <div className="flex gap-2">
          <input
            id="opened-box-id"
            ref={input}
            className="min-w-0 flex-1 rounded-lg bg-gray-900 border border-gray-600 px-3 py-2 font-mono text-xl uppercase"
            placeholder="Box ID"
            autoComplete="off"
            autoCapitalize="characters"
            autoCorrect="off"
            spellCheck={false}
            value={boxId}
            onChange={(e) => {
              if (working.current) return
              const id = e.target.value.replace(/\s/g, '').slice(0, BOX_ID_LENGTH)
              setBoxId(id)
              if (id.length === BOX_ID_LENGTH && id !== boxId) markBox(id)
            }}
          />
          <button className="shrink-0 rounded-lg bg-green-700 px-4 py-2 font-semibold disabled:opacity-50" disabled={busy || !boxId}>
            Opened
          </button>
        </div>
        {boxNote && <p role="alert" className="text-red-400">{boxNote}</p>}
      </form>

      {busy && <p role="status" className="text-gray-400">Saving...</p>}

      {marks.length > 0 && (
        <section aria-label="Just marked" className="flex flex-col gap-2">
          <h2 className="font-bold">Just marked</h2>
          <ul className="flex flex-col gap-2">
            {marks.map((m) => (
              <li key={m.key} className={`flex items-center gap-3 rounded-xl bg-gray-800 p-3 ${m.undone ? 'opacity-60' : ''}`}>
                <div className="min-w-0 flex-1 break-words">
                  {m.gifts.map((g) => <p key={g.id}>{describeGift(g)}</p>)}
                  {!m.undone && m.warnings.map((w) => <p key={w} className="text-sm text-amber-300">{w}</p>)}
                  {m.error && <p role="alert" className="text-red-400">Not undone: {m.error}. Try again.</p>}
                </div>
                {/* It stays in place once undone, so a second tap can't undo the next one. */}
                {m.undone ? <span>Undone</span> : (
                  <button className="shrink-0 rounded-lg bg-gray-700 px-4 py-3 font-semibold disabled:opacity-50" disabled={busy} onClick={() => undo(m)}>
                    Undo
                  </button>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}
