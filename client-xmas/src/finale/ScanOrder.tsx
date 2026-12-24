// "Scan in order" on the TV and the phones; what `data` holds is
// src/utils/xmasScanOrder.ts. It never says which thing is which.
import type { PhoneProps, TvProps } from './kinds'
import MemoryModules from './MemoryModules'
import { useFit } from './RoundViews'
import './finale.css'
import { signed } from './signed'

export interface OrderData {
  text: string
  total: number
  right: number
  tries: number
  /** `name` is null when it was marked from the Remote. */
  last: { name: string | null; result: 'right' | 'wrong' } | null
  elf: string
  /** Rudy's line as the last light came on. */
  line?: string
  /** TV only: what Rudy says of this wrong scan, instead of laughing. */
  laugh?: string
  /** 'MEMORY' draws the machine's modules on the TV. */
  system?: string
}

const DONE = 'All lights green. You did it!'

const lastLine = ({ last }: OrderData) =>
  !last
    ? null
    : last.result === 'right'
      ? `${last.name ?? 'Marked as done'}${last.name ? ': right!' : ''}`
      : `${last.name}: wrong. Start again from the first.`

function Lights({ total, right, className }: { total: number; right: number; className: string }) {
  return (
    <ol className={`lights ${className}`} aria-label={`${right} of ${total} right`}>
      {Array.from({ length: total }, (_, i) => (
        <li key={i} className={i < right ? 'light-on' : ''} />
      ))}
    </ol>
  )
}

export function OrderTv({ data, solved }: TvProps) {
  const d = data as OrderData
  const fit = useFit()
  const wrong = d.last?.result === 'wrong' && !solved
  // Shrunk to fit: the systems list under it leaves little room.
  return (
    <div className="tv-round" ref={fit}>
      {d.text && !d.last && !solved && <p className="tv-say tv-say-small">{signed(d.text)}</p>}
      {d.system === 'MEMORY' ? (
        <MemoryModules total={d.total} right={d.right} solved={solved} />
      ) : (
        <Lights total={d.total} right={d.right} className="tv-lights" />
      )}
      {d.line && !solved && <p className="tv-say tv-say-small" role="status">RUDY: {d.line}</p>}
      {solved ? (
        <p className="tv-tally" role="status">{d.elf}: {DONE}</p>
      ) : (
        d.last && <p className={wrong ? 'tv-doing' : 'tv-tally'} role="status">{lastLine(d)}</p>
      )}
      {/* Keyed by the try, so he laughs again each time. */}
      {wrong && <p key={d.tries} className="tv-laugh">RUDY: {d.laugh ?? 'Ha! Ha! Ha!'}</p>}
      <p>{d.right} of {d.total} - try {d.tries}</p>
    </div>
  )
}

/** Under the machine, while the memory modules come out (TvFinale). */
export function MemoryWords({ data: d, solved }: { data: OrderData; solved: boolean }) {
  const wrong = d.last?.result === 'wrong' && !solved
  return (
    <>
      {d.text && !d.last && !solved && <p className="tv-machine-say">{signed(d.text)}</p>}
      {d.line && !solved && <p className="tv-machine-say" role="status">RUDY: {d.line}</p>}
      {solved && <p className="tv-machine-say" role="status">{d.elf}: {DONE}</p>}
      {/* Keyed by the try, so he laughs again each time. */}
      {wrong && <p key={d.tries} className="tv-machine-say tv-laugh">RUDY: {d.laugh ?? 'Ha! Ha! Ha!'}</p>}
      <p className="tv-machine-count" role="status">
        {!solved && d.last && `${lastLine(d)} - `}
        {d.right} of {d.total} - try {d.tries}
      </p>
    </>
  )
}

export function OrderPhone({ data, solved }: Pick<PhoneProps, 'data' | 'solved'>) {
  const d = data as OrderData
  return (
    <>
      {d.text && <p className="whitespace-pre-wrap">{signed(d.text)}</p>}
      <Lights total={d.total} right={d.right} className="justify-center" />
      {solved ? (
        <p role="status" className="rounded-xl border-2 border-green-400 p-6 text-xl font-bold">{d.elf}: {DONE}</p>
      ) : (
        <>
          {d.last && <p role="status" className="text-lg font-bold">{lastLine(d)}</p>}
          {d.system === 'MEMORY' ? (
            <p>
              Scan the modules one by one, in the order the manual gives. {d.right} of {d.total} are out.
            </p>
          ) : (
            <p>Find the next thing and scan it with your phone.</p>
          )}
          <p className="text-sm text-gray-400">{d.right} of {d.total} - try {d.tries}</p>
        </>
      )}
    </>
  )
}
