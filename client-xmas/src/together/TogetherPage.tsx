import { useRef, useState } from 'react'
import HomeLink from '../HomeLink'
import { ReadyPhone } from '../finale/GetReady'
import { usePolled } from '../player/poll'
import { getTogether, pressTogether, type MyTogether, type Press } from './api'
import { useCount } from './count'

const size = (s: string | null) => (s ? `size ${s}` : 'size not noted')

/** The phones' page for a set being opened together: `/together`. */
export default function TogetherPage({ viewAs }: { viewAs?: number }) {
  // An answer to a press, shown until the next poll's.
  const [pressed, setPressed] = useState(0)
  const { data, error } = usePolled(() => getTogether(viewAs), `${viewAs} ${pressed}`, 1000)
  // How the last one seen ended, once it has.
  const last = useRef<MyTogether>(undefined)
  if (data) last.current = data

  if (data === undefined) {
    return <p className="p-4 text-center text-gray-400" role="status">{error || 'Loading...'}</p>
  }
  if (data === null) {
    const opened = last.current?.stage === 'open'
    return (
      <div className="p-4 flex flex-col gap-4 items-center text-center max-w-md mx-auto">
        <h1 className="text-2xl font-bold">
          {opened ? 'The whole set is marked opened. Enjoy!' : last.current ? 'Opening together has ended' : 'Nobody is opening together now'}
        </h1>
        {last.current && !opened && <p className="text-gray-400">It was cancelled or left too long. Nothing was marked opened by it.</p>}
        <HomeLink className="text-violet-400 underline" />
      </div>
    )
  }
  return <Event key={data.id} event={data} lost={!!error} viewAs={viewAs} onPressed={() => setPressed((n) => n + 1)} />
}

function Event({ event, lost, viewAs, onPressed }: { event: MyTogether; lost: boolean; viewAs?: number; onPressed: () => void }) {
  const [busy, setBusy] = useState(false)
  const [asking, setAsking] = useState<'start' | 'cancel'>()
  const [error, setError] = useState('')
  const count = useCount(event)
  const { people, me } = event
  const mine = people.find((p) => p.mine)
  const others = people.filter((p) => !p.mine)

  const press = async (what: Press) => {
    setBusy(true)
    setError('')
    try {
      await pressTogether(event.id, what, viewAs)
    } catch (e) {
      setError((e as Error).message)
    }
    setAsking(undefined)
    setBusy(false)
    onPressed()
  }

  const button = 'w-full rounded-lg py-3 font-semibold disabled:opacity-50'
  const confirm = (what: 'start' | 'cancel', question: string, yes: string) => (
    <div role="group" aria-label={question} className="flex flex-col gap-2">
      <p className="text-center font-semibold">{question}</p>
      <button className={`${button} bg-red-700 text-white`} disabled={busy} onClick={() => press(what)}>{yes}</button>
      <button className={`${button} bg-gray-700`} disabled={busy} onClick={() => setAsking(undefined)}>Go back</button>
    </div>
  )
  const cancel = me.canCancel && count !== 'open' && (asking === 'cancel'
    ? confirm('cancel', 'Stop opening together for everyone?', 'Yes, stop')
    : !asking && (
        <button className="self-center px-3 py-2 text-gray-400 underline" onClick={() => setAsking('cancel')}>
          Cancel opening together
        </button>
      ))
  const problems = (
    <>
      {error && <p role="alert" className="text-center text-red-400">{error}</p>}
      {lost && <p role="status" className="text-center text-amber-300">No signal. Trying again...</p>}
    </>
  )

  if (count !== undefined) {
    return (
      <div className="p-4 flex flex-col gap-6 text-center max-w-md mx-auto">
        {count === 'open' ? (
          <h1 className="py-16 text-7xl font-bold text-green-400">OPEN!</h1>
        ) : (
          <>
            <h1 className="pt-6 text-3xl font-bold">Look at the TV!</h1>
            <p role="timer" className="text-9xl font-bold tabular-nums">{count === 'ready' ? '...' : count}</p>
          </>
        )}
        {problems}
        {cancel}
        {count === 'open' && <HomeLink className="text-violet-400 underline" />}
      </div>
    )
  }

  const waiting = people.filter((p) => p.ready === false)
  return (
    <div className="p-4 flex flex-col gap-4 max-w-md mx-auto">
      <h1 className="text-center text-2xl font-bold">Open together</h1>

      {mine && (
        <section aria-label="Your gifts to find" className="flex flex-col gap-2">
          <h2 className="text-lg font-semibold">Find your {mine.gifts.length === 1 ? 'gift' : `${mine.gifts.length} gifts`}</h2>
          <ul className="flex flex-col gap-2">
            {mine.gifts.map((g) => (
              <li key={g.boxId} className="rounded-xl border-2 border-yellow-300 p-3">
                <div className="text-3xl font-mono font-bold">{g.boxId}</div>
                <div className="text-xl font-bold break-words">{g.paper ? `${g.paper} paper` : 'Paper not noted'}</div>
                <div>{size(g.size)}</div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {me.ready !== null && (
        <div className="flex flex-col text-center">
          <ReadyPhone me={me.ready} busy={busy} send={() => press('ready')} />
        </div>
      )}
      {problems}

      <section aria-label="Everyone else" className="flex flex-col gap-2">
        <h2 className="text-lg font-semibold">{mine ? 'Everyone else' : 'Who needs what'}</h2>
        {others.map((p) => (
          <div key={p.name ?? ''} className="rounded-xl bg-gray-800 p-3">
            <div className="flex justify-between gap-3">
              <h3 className="min-w-0 break-words font-bold">{p.name ?? 'No name'}</h3>
              {p.ready !== null && (
                <span className={`shrink-0 ${p.ready ? 'font-bold text-green-400' : 'text-gray-400'}`}>{p.ready ? 'READY' : 'Not ready yet'}</span>
              )}
            </div>
            <ul>
              {p.gifts.map((g) => (
                <li key={g.boxId} className="break-words">
                  <span className="font-mono font-bold">{g.boxId}</span>, {g.paper ? `${g.paper} paper` : 'paper not noted'}, {size(g.size)}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      {me.canStart && asking !== 'cancel' && (asking === 'start'
        ? confirm('start', `Start without waiting for ${waiting.map((p) => p.name).join(', ')}?`, 'Yes, start the countdown')
        : (
            <button className={`${button} bg-gray-700`} onClick={() => setAsking('start')}>
              Start anyway
            </button>
          ))}
      {cancel}
    </div>
  )
}
