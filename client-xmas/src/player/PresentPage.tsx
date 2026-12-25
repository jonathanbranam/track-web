import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import HomeLink from '../HomeLink'
import BeginTogether from '../together/BeginTogether'
import { chosenList, findPresent, myPresents, openPresent, unopenPresent, type Present, type PresentKey, type PresentRef } from './api'
import { usePolled } from './poll'
import Remaining from './Remaining'

const person = (p: PresentRef) => p.recipient ?? 'No name'
const paper = (p: PresentRef) => (p.paper ? `${p.paper} paper` : 'paper not noted')

/**
 * One present: what to look for, the warnings and the button that marks it
 * opened. Warnings never block; opening anyway takes one confirm.
 */
export function PresentCard({ initial, viewAs, onOpened }: { initial: Present; viewAs?: number; onOpened?: () => void }) {
  const [present, setPresent] = useState(initial)
  const [asking, setAsking] = useState(false)
  const [undoing, setUndoing] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState('')
  // The page read its presents again: one may have been opened along with another's set.
  useEffect(() => setPresent(initial), [initial])
  useEffect(() => setUndoing(false), [present.opened])

  const open = async (boxId: string, wholeSet: boolean) => {
    setBusy(true)
    setError('')
    try {
      const result = await openPresent(boxId, wholeSet, viewAs)
      setPresent(result.present)
      onOpened?.()
      setDone(result.recorded ? (wholeSet ? 'The whole set is marked opened.' : 'Marked opened. Enjoy!') : 'Viewing as a player: nothing was marked opened.')
      setAsking(false)
    } catch (e) {
      setError(`Not opened: ${(e as Error).message}`)
    }
    setBusy(false)
  }

  const unopen = async () => {
    setBusy(true)
    setError('')
    try {
      const result = await unopenPresent(present.boxId, viewAs)
      setPresent(result.present)
      onOpened?.()
      setDone(result.recorded ? '' : 'Viewing as a player: nothing was changed.')
      setUndoing(false)
    } catch (e) {
      setError(`Not marked unopened: ${(e as Error).message}`)
    }
    setBusy(false)
  }

  const { openFirst, openWith } = present
  // The ones "We've opened all" would mark: a present still locked for the viewer stays.
  const others = openWith.filter((p) => p !== null)
  const warned = openFirst.length > 0 || openWith.length > 0
  const link = (p: PresentRef) => <Link to={`/present/${p.boxId}`} className="font-mono font-bold underline">{p.boxId}</Link>
  const button = 'w-full rounded-lg py-3 font-semibold disabled:opacity-50'

  return (
    <>
      <section aria-label="Present" className="rounded-xl bg-gray-800 p-4 text-center flex flex-col gap-1">
        <p className="text-gray-400">This present is for</p>
        <h1 className="text-3xl font-bold break-words">{person(present)}</h1>
        <p className="mt-2 text-xl">Box ID <span className="font-mono font-bold">{present.boxId}</span></p>
        <p className="break-words">Wrapping paper: {present.paper ?? 'not noted'}</p>
        <p>Size: {present.size ?? 'not noted'}</p>
      </section>

      {openFirst.map((p) => (
        <p key={p?.boxId ?? ''} role="note" className="rounded-xl border-2 border-yellow-300 p-3">
          {p ? (
            <>
              You need to open box ID {link(p)} first{p.paper && `, wrapped in ${p.paper} paper`}
              {p.size && ` (size ${p.size})`}.
            </>
          ) : (
            'You need to open another present first.'
          )}
        </p>
      ))}
      {openWith.length > 0 && (
        <div role="note" className="rounded-xl border-2 border-yellow-300 p-3">
          <p>This gift should be opened at the same time as the following:</p>
          <ul className="mt-1 list-disc pl-5">
            {openWith.map((p) =>
              p ? (
                <li key={p.boxId}>
                  {person(p)}: box ID {link(p)}, {paper(p)}{p.size && `, size ${p.size}`}
                </li>
              ) : (
                <li key="">another present</li>
              )
            )}
          </ul>
        </div>
      )}

      {done && <p role="status" className="text-center text-amber-300">{done}</p>}
      {error && <p role="alert" className="text-center text-red-400">{error}</p>}

      {present.canBegin && !asking && <BeginTogether boxId={present.boxId} warned={openFirst.length > 0} viewAs={viewAs} />}

      {present.opened ? (
        <>
          <p className="rounded-xl border-2 border-green-400 p-3 text-center font-semibold">Opened</p>
          {!undoing ? (
            <button className="self-center px-3 py-1 text-sm text-gray-400 underline" onClick={() => setUndoing(true)}>
              Mark unopened
            </button>
          ) : (
            <div role="group" aria-label="Confirm marking unopened" className="flex flex-col gap-2">
              <p className="text-center font-semibold">Mark this present unopened?</p>
              <button className={`${button} bg-green-700`} disabled={busy} onClick={unopen}>
                Mark unopened
              </button>
              <button className={`${button} bg-gray-700`} disabled={busy} onClick={() => setUndoing(false)}>
                Cancel
              </button>
            </div>
          )}
        </>
      ) : !asking ? (
        <button className={`${button} bg-green-700 text-lg`} disabled={busy} onClick={() => (warned ? setAsking(true) : open(present.boxId, false))}>
          I've opened it
        </button>
      ) : (
        <div role="group" aria-label="Confirm opening" className="flex flex-col gap-2">
          {others.length > 0 ? (
            <>
              <p className="text-center font-semibold">Mark the whole set opened?</p>
              <button className={`${button} bg-green-700`} disabled={busy} onClick={() => open(present.boxId, true)}>
                We've opened all {others.length + 1}
              </button>
              <button className={`${button} bg-gray-700`} disabled={busy} onClick={() => open(present.boxId, false)}>
                Only this one
              </button>
            </>
          ) : (
            <>
              <p className="text-center font-semibold">Open it anyway?</p>
              <button className={`${button} bg-green-700`} disabled={busy} onClick={() => open(present.boxId, false)}>
                I've opened it anyway
              </button>
            </>
          )}
          <button className={`${button} bg-gray-700`} disabled={busy} onClick={() => setAsking(false)}>
            Cancel
          </button>
        </div>
      )}
    </>
  )
}

// What the list it was opened from says beside a present: Prev and Next in that list's order,
// and the family's count. Mounted only beside a present, so nothing is asked for
// outside present opening. `opened` reads the list again after an opening.
function FromList({ boxId, viewAs, opened }: { boxId: string; viewAs?: number; opened: number }) {
  const { data } = usePolled(() => myPresents(viewAs), `${viewAs} ${opened}`)
  const list = useSearchParams()[0].get('list')
  const search = list ? `?list=${encodeURIComponent(list)}` : ''
  // The list as it last held this present: once opened, its old neighbours still lead on.
  const last = useRef<string[]>([])
  const still = data ? chosenList(data, list).presents.map((p) => p.boxId) : []
  if (still.includes(boxId)) last.current = still
  const at = last.current.indexOf(boxId)
  const prev = at < 0 ? undefined : last.current.slice(0, at).reverse().find((id) => still.includes(id))
  const next = at < 0 ? undefined : last.current.slice(at + 1).find((id) => still.includes(id))
  const button = 'rounded-lg bg-gray-700 px-6 py-3 font-semibold'

  return (
    <>
      {(prev || next) && (
        <nav aria-label="Your presents" className="flex justify-between gap-3">
          {prev && <Link to={`/present/${prev}${search}`} className={button}>Prev</Link>}
          {next && <Link to={`/present/${next}${search}`} className={`${button} ml-auto`}>Next</Link>}
        </nav>
      )}
      {data && data.remaining !== null && <Remaining count={data.remaining} />}
    </>
  )
}

interface Props {
  presentKey: PresentKey
  viewAs?: number
  /** Shown in place of "no present here": the admin's page for the same tag. */
  otherwise?: React.ReactNode
  /** The admin's way back to managing the gift. */
  onManage?: () => void
}

// Present opening: what a scan or a typed box ID lands on.
export default function PresentPage({ presentKey, viewAs, otherwise, onManage }: Props) {
  const [present, setPresent] = useState<Present | 404 | 410 | 'idle'>()
  const [error, setError] = useState('')
  const [opened, setOpened] = useState(0)

  const load = () => {
    setError('')
    findPresent(presentKey, viewAs).then(setPresent, (e: Error) => setError(e.message))
  }
  useEffect(load, [])

  // Back to the list the present was opened from.
  const list = useSearchParams()[0].get('list')
  const back = <HomeLink className="text-violet-400 underline" search={list ? `?list=${encodeURIComponent(list)}` : ''} />

  if (present === undefined) {
    return (
      <div className="p-4 flex flex-col gap-3 items-center">
        {error ? (
          <>
            <p role="alert" className="text-red-400">{error}</p>
            <button className="px-4 py-2 rounded-lg bg-violet-600" onClick={load}>Try again</button>
          </>
        ) : (
          <p className="text-gray-400">Loading...</p>
        )}
      </div>
    )
  }

  if (present === 404 || present === 410 || present === 'idle') {
    if (otherwise) return otherwise
    return (
      <div className="p-4 flex flex-col gap-3 items-center text-center">
        <h1 className="text-xl font-bold">
          {present === 'idle' ? 'There is nothing here right now' : present === 410 ? "This present isn't in use" : 'boxId' in presentKey ? 'No present with that box ID' : 'Not a gift yet'}
        </h1>
        {'boxId' in presentKey && <p className="text-gray-400">Check the ID written on the box and try again.</p>}
        {back}
      </div>
    )
  }

  return (
    <div className="p-4 flex flex-col gap-3 max-w-md mx-auto">
      <PresentCard initial={present} viewAs={viewAs} onOpened={() => setOpened((n) => n + 1)} />

      <FromList boxId={present.boxId} viewAs={viewAs} opened={opened} />

      <div className="flex flex-wrap justify-center gap-4">
        {back}
        {onManage && <button className="text-violet-400 underline" onClick={onManage}>Admin page</button>}
      </div>
    </div>
  )
}
