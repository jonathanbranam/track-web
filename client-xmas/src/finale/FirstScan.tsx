// "First to scan" on the TV and the phones; what `data` holds is
// src/utils/xmasFirstScan.ts. It never says which thing is to be scanned.
import type { PhoneProps, TvProps } from './kinds'
import './finale.css'
import { signed } from './signed'

export interface FirstData {
  text: string
  /** The round on show; 0 before the first. */
  number: number
  total: number
  phase: 'ready' | 'open' | 'found' | 'skipped'
  clue: string | null
  hints: string[]
  winner: string | null
  /** Once the game is over. */
  scores: { name: string; points: number }[] | null
}

const closedLine = ({ phase, winner }: FirstData) =>
  phase === 'found' ? `${winner} found it!` : phase === 'skipped' ? 'Nobody gets this one.' : null

const roundLine = ({ number, total }: FirstData) => (total > 1 ? `Round ${number} of ${total}` : null)

export function FirstTv({ data, solved }: TvProps) {
  const d = data as FirstData
  const closed = closedLine(d)
  return (
    <div className="tv-round">
      {solved ? (
        <>
          {closed && <p className="tv-tally" role="status">{closed}</p>}
          <ol className="tv-board">
            {d.scores?.map((s, i) => (
              <li key={s.name} className={s.points > 0 && s.points === d.scores![0].points ? 'tv-first' : ''}>
                <span>{i + 1}.</span>
                <span>{s.name}</span>
                <span>{s.points}</span>
              </li>
            ))}
          </ol>
        </>
      ) : d.phase === 'ready' ? (
        <>
          {d.text && <p className="tv-say">{signed(d.text)}</p>}
          <p className="tv-tally">Get ready...</p>
        </>
      ) : (
        <>
          {roundLine(d) && <p>{roundLine(d)}</p>}
          <p className="tv-question whitespace-pre-wrap">{d.clue}</p>
          {d.hints.map((h, i) => (
            <p key={i} className="tv-hint">Hint: {h}</p>
          ))}
          {closed ? <p className="tv-tally" role="status">{closed}</p> : <p className="tv-doing">First to scan it wins!</p>}
        </>
      )}
    </div>
  )
}

export function FirstPhone({ data, solved }: Pick<PhoneProps, 'data' | 'solved'>) {
  const d = data as FirstData
  const closed = closedLine(d)
  return (
    <>
      {d.phase === 'ready' && !solved ? (
        <>
          {d.text && <p className="whitespace-pre-wrap">{signed(d.text)}</p>}
          <p className="text-lg font-bold">Get ready...</p>
        </>
      ) : (
        <>
          {roundLine(d) && <p className="text-sm text-gray-400">{roundLine(d)}</p>}
          {d.clue && <p className="text-xl font-bold whitespace-pre-wrap break-words">{d.clue}</p>}
          {d.hints.map((h, i) => (
            <p key={i} className="break-words text-amber-300">Hint: {h}</p>
          ))}
          {closed && <p role="status" className="rounded-xl border-2 border-green-400 p-6 text-xl font-bold">{closed}</p>}
          {d.phase === 'open' && !solved && <p>First to scan it with their phone wins!</p>}
        </>
      )}
      {solved && (
        <ol className="flex flex-col gap-2 text-left text-lg">
          {d.scores?.map((s) => (
            <li key={s.name} className="flex justify-between gap-3 rounded-lg border-2 border-gray-600 px-3 py-2">
              <span className="min-w-0 break-words">{s.name}</span>
              <span className="shrink-0">{s.points}</span>
            </li>
          ))}
        </ol>
      )}
    </>
  )
}
