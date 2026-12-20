// Before every game but a message and roll call: the family says it is ready.
import type { TvReady } from './api'

export function ReadyTv({ ready }: { ready: TvReady }) {
  const { questions, players } = ready
  return (
    <>
      <p className="tv-say tv-say-small">
        {questions !== null && `${questions} ${questions === 1 ? 'question' : 'questions'}. `}Get ready!
      </p>
      <p className="tv-tally" role="status">
        {players.filter((p) => p.ready).length} of {players.length} ready
      </p>
      <ul className="tv-roll">
        {players.map((p) => (
          <li key={p.name} className={p.ready ? 'tv-roll-here' : ''}>
            <span className="tv-name">{p.name}</span>
            <span>{p.ready ? 'READY' : '...'}</span>
          </li>
        ))}
      </ul>
    </>
  )
}

export function ReadyPhone({ me, busy, send }: { me: boolean; busy: boolean; send: () => void }) {
  return me ? (
    <p role="status" className="rounded-xl border-2 border-green-400 p-6 text-xl font-bold">
      Waiting for the others
    </p>
  ) : (
    <button type="button" className="rounded-2xl bg-red-700 py-12 text-3xl font-bold text-white disabled:opacity-50" disabled={busy} onClick={send}>
      I'm ready
    </button>
  )
}
