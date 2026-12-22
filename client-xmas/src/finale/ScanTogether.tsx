// "Scan together" on the TV and the phones; what `data` holds is
// src/utils/xmasScanTogether.ts. It never says which thing is to be scanned.
import type { PhoneProps, TvProps } from './kinds'
import './finale.css'
import { signed } from './signed'

export interface TogetherData {
  text: string
  /** Null until this try's first scan. */
  secondsLeft: number | null
  limit: number
  tries: number
  late: boolean
  players: { name: string; in: boolean; excused: boolean }[]
  elf: string
  /** On a phone only. */
  you?: 'in' | 'missing' | 'out'
}

const DONE = 'Everyone made it!'
const GLOAT = 'RUDY: Too slow! Ha! Ha! Ha!'

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`

export function TogetherTv({ data, solved }: TvProps) {
  const d = data as TogetherData
  return (
    <>
      {d.text && !solved && <p className="tv-say tv-say-small">{signed(d.text)}</p>}
      {solved ? (
        <p className="tv-tally" role="status">{d.elf}: {DONE}</p>
      ) : (
        <p className="tv-countdown" role="timer">{clock(d.secondsLeft ?? d.limit)}</p>
      )}
      {/* Keyed by the try, so he laughs again each time. */}
      {d.late && <p key={d.tries} className="tv-laugh" role="status">{GLOAT}</p>}
      <ul className="tv-roll tv-together">
        {d.players.map((p) => (
          <li key={p.name} className={p.in ? 'tv-roll-here' : ''}>
            <span className="tv-name">{p.name}</span>
            <span>{p.in ? 'IN' : p.excused ? 'EXCUSED' : '...'}</span>
          </li>
        ))}
      </ul>
      {!solved && <p>{d.secondsLeft === null ? 'The first scan starts the clock' : 'Everyone, scan it!'} - try {d.tries}</p>}
    </>
  )
}

export function TogetherPhone({ data, solved }: Pick<PhoneProps, 'data' | 'solved'>) {
  const d = data as TogetherData
  return (
    <>
      {d.text && <p className="whitespace-pre-wrap">{signed(d.text)}</p>}
      {solved ? (
        <p role="status" className="rounded-xl border-2 border-green-400 p-6 text-xl font-bold">{d.elf}: {DONE}</p>
      ) : (
        <>
          <p className="text-5xl font-bold tabular-nums" role="timer">{clock(d.secondsLeft ?? d.limit)}</p>
          {d.late && <p role="status" className="text-lg font-bold text-amber-300">{GLOAT}</p>}
          {d.you === 'in' && <p role="status" className="rounded-xl border-2 border-green-400 p-6 text-xl font-bold">You're in</p>}
          {d.you === 'missing' && (
            <p>Scan it with your phone. {d.secondsLeft === null ? 'The first scan starts the clock.' : 'Hurry!'}</p>
          )}
          {d.you === 'out' && <p>You're sitting this one out.</p>}
        </>
      )}
      <ul className="flex flex-col gap-2 text-left text-lg">
        {d.players.map((p) => (
          <li key={p.name} className={`flex justify-between gap-3 rounded-lg border-2 px-3 py-2 ${p.in ? 'border-green-400 bg-green-900' : 'border-gray-600'}`}>
            <span className="min-w-0 break-words">{p.name}</span>
            <span className="shrink-0">{p.in ? 'IN' : p.excused ? 'excused' : '...'}</span>
          </li>
        ))}
      </ul>
    </>
  )
}
