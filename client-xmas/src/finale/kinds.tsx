// The screens of each playable game kind, matching the server's
// src/utils/xmasFinaleKinds.ts, which says what `data` holds. A kind with no
// entry can't be played yet: the TV shows its title and nothing else.
import type { ComponentType } from 'react'
import type { Kind } from './api'
import { FirstPhone, FirstTv } from './FirstScan'
import { RoundPhone, RoundTv, useFit } from './RoundViews'
import { PuzzlePhone, PuzzleTv } from './PuzzleStep'
import { OrderPhone, OrderTv } from './ScanOrder'
import { TogetherPhone, TogetherTv } from './ScanTogether'
import { signed } from './signed'

export interface TvProps {
  data: any
  solved: boolean
}

export interface PhoneProps extends TvProps {
  /** Send this player's action for the step on show. */
  send: (value: string) => void
  busy: boolean
  /** Nothing can be sent from where this is shown. */
  readOnly?: boolean
}

interface KindViews {
  Tv: ComponentType<TvProps>
  Phone: ComponentType<PhoneProps>
}

// Shrunk to fit: the systems list under it leaves less room.
function MessageTv({ data }: TvProps) {
  const fit = useFit()
  return (
    <div className="tv-round" ref={fit}>
      <p className="tv-say">{signed(data.text)}</p>
    </div>
  )
}

function MessagePhone() {
  return <p className="text-lg">Look at the TV.</p>
}

function RollCallTv({ data, solved }: TvProps) {
  const players = data.players as { name: string; here: boolean }[]
  return (
    <>
      {data.text && <p className="tv-say tv-say-small">{signed(data.text)}</p>}
      <p className="tv-tally" role="status">
        {solved ? 'Everyone is here!' : `${players.filter((p) => p.here).length} of ${players.length} here`}
      </p>
      <ul className="tv-roll">
        {players.map((p) => (
          <li key={p.name} className={p.here ? 'tv-roll-here' : ''}>
            <span className="tv-name">{p.name}</span>
            <span>{p.here ? 'HERE' : '...'}</span>
          </li>
        ))}
      </ul>
    </>
  )
}

function RollCallPhone({ data, solved, send, busy }: PhoneProps) {
  return (
    <>
      {data.text && <p className="whitespace-pre-wrap">{signed(data.text)}</p>}
      {data.here || solved ? (
        <p role="status" className="rounded-xl border-2 border-green-400 p-6 text-xl font-bold">
          {solved ? 'Everyone is here!' : "You're in. Watch your name light up on the TV."}
        </p>
      ) : (
        <button type="button" className="rounded-2xl bg-red-700 py-12 text-3xl font-bold text-white disabled:opacity-50" disabled={busy} onClick={() => send('here')}>
          I'm here
        </button>
      )}
    </>
  )
}

export const KIND_VIEWS: Partial<Record<Kind, KindViews>> = {
  message: { Tv: MessageTv, Phone: MessagePhone },
  'roll-call': { Tv: RollCallTv, Phone: RollCallPhone },
  quiz: { Tv: RoundTv, Phone: RoundPhone },
  'how-well': { Tv: RoundTv, Phone: RoundPhone },
  'scan-order': { Tv: OrderTv, Phone: OrderPhone },
  'scan-together': { Tv: TogetherTv, Phone: TogetherPhone },
  'first-scan': { Tv: FirstTv, Phone: FirstPhone },
  puzzle: { Tv: PuzzleTv, Phone: PuzzlePhone },
}
