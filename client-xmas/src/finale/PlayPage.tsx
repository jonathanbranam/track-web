import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import CodeForm from '../player/CodeForm'
import { usePolled } from '../player/poll'
import { getPlay, sendAction, type PlayView } from './api'
import { OverPhone, type OverData } from './GameOver'
import { PhoneOnTv } from './OnTv'
import { ReadyPhone } from './GetReady'
import { KIND_VIEWS } from './kinds'
import RestoreBar from './RestoreBar'
import StoryLog from './StoryLog'
import ServicePanel from './ServicePanel'
import { signed } from './signed'
import Systems from './Systems'
import SystemsPhone, { showsSystems } from './SystemsPhone'
import './finale.css'

const WATCHING_MS = 10_000
const PLAYING_MS = 2_000

/** The family's phones during the finale: what they can do now, or look at the TV. */
export default function PlayPage({ typeCode }: { typeCode?: boolean }) {
  // Bumped to ask again at once.
  const [round, setRound] = useState(0)
  const [ms, setMs] = useState(PLAYING_MS)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState('')
  // Why the last answer or self-test was not taken, until the repair is over.
  const [blocked, setBlocked] = useState('')
  const { data, error } = usePolled(
    async () => {
      const view = await getPlay()
      // Slower while there is nothing to do, but soon enough to catch the next game.
      setMs(view?.screen === 'game' && !view.solved && !view.over ? PLAYING_MS : WATCHING_MS / 2)
      return view
    },
    `${round}:${ms}`,
    ms
  )

  useEffect(() => {
    if (data && !data.repairing) setBlocked('')
  }, [data])

  if (data === null) return <Navigate to="/" replace />
  if (data === undefined) return <p className="p-4">{error ? 'Waiting for signal...' : 'Connecting...'}</p>

  const send = async (view: Extract<PlayView, { screen: 'game' }>, value: string) => {
    setBusy(true)
    setFailed('')
    try {
      setBlocked((await sendAction(view, value)) ?? '')
    } catch {
      setFailed("That didn't get through. Try again.")
    }
    setBusy(false)
    setRound((n) => n + 1)
  }

  const Game = data.screen === 'game' ? KIND_VIEWS[data.kind]?.Phone : undefined
  // Near the top, by the answer box.
  const changed = () => setRound((n) => n + 1)
  const onTv = data.pictures && <PhoneOnTv pictures={data.pictures} testUp={data.test?.up} waiting={data.tvWaiting} hold={data.hold} from={data} changed={changed} />
  const game = data.screen === 'game' && Game && (
    <>
      <h1 className="text-2xl font-bold">{data.title}</h1>
      {onTv}
      {data.over ? (
        <OverPhone data={data.data as OverData} />
      ) : data.ready ? (
        <ReadyPhone me={data.ready.me} busy={busy} send={() => send(data, 'ready')} />
      ) : (
        <Game key={`${data.gameId}:${data.run}:${data.step}`} data={data.data} solved={data.solved} busy={busy} send={(value) => send(data, value)} />
      )}
    </>
  )
  const trouble = (failed || error) && <p role="status" className="text-amber-300">{failed || 'No signal. Still trying...'}</p>
  const page = 'mx-auto flex max-w-md flex-col gap-4 p-4 text-center'
  // Just for fun: the game and nothing of the finale.
  const { restore } = data
  if (!restore) {
    return (
      <main className={page}>
        {game}
        {trouble}
      </main>
    )
  }
  const notice = blocked && <p role="status" className="font-bold text-amber-300">{blocked}</p>
  // "Repair the GIFTNET" has a page of its own, a system at a time.
  const systems = showsSystems(data) ? data : null
  const log = data.log && <StoryLog entries={data.log} />
  const code = typeCode && <CodeForm label="Type the code from a present or a clue" />
  const closing = restore.closing && (
    <p role="status" className="whitespace-pre-wrap break-words rounded-xl border-2 border-green-400 p-4 text-2xl font-bold">
      {signed(restore.closing)}
    </p>
  )
  const presents = data.presents?.map((p) => (
    <section key={p.boxId} aria-label="Your present" className="rounded-xl border-4 border-yellow-300 p-4">
      <h2 className="text-lg font-bold uppercase text-yellow-300">Your present</h2>
      <p className="text-2xl font-bold">
        Box <span className="font-mono">{p.boxId}</span>
      </p>
      {p.paper && <p className="text-sm">in the {p.paper} paper</p>}
      <p className="mt-2 whitespace-pre-wrap break-words text-lg">{p.text}</p>
    </section>
  ))
  // All over: the closing words and one's own present, and the log.
  if (data.closed) {
    return (
      <main className={page}>
        {closing}
        {presents}
        {trouble}
        {code}
        {log}
      </main>
    )
  }
  return (
    <main className={page}>
      <RestoreBar percent={restore.percent} band={restore.band} />
      {closing}
      {presents}
      {systems ? (
        <SystemsPhone view={systems} busy={busy} send={(value) => send(systems, value)} notice={notice} refused={setBlocked} changed={changed} log={log} extra={code} />
      ) : game ? (
        game
      ) : (
        <>
          {onTv}
          <p className="py-12 text-2xl font-bold">Look at the TV.</p>
        </>
      )}
      {!systems && (
        <>
          {data.test ? <ServicePanel test={data.test} changed={changed} refused={setBlocked} notice={notice} /> : notice}
          {/* What each repaired system gave is in the log below, once. */}
          {restore.systems && <Systems rows={restore.systems.map((r) => ({ ...r, gives: null }))} />}
        </>
      )}
      {trouble}
      {!systems && (
        <>
          {code}
          {log}
        </>
      )}
    </main>
  )
}
