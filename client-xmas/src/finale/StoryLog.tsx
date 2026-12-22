// The log on a phone: what has been shown of the finale so far, oldest first;
// what `entries` holds is src/utils/xmasStoryLog.ts.
import type { LogEntry } from './api'
import { signed } from './signed'
import { SymbolArt, symbolName } from './symbols'

const WHAT: Record<LogEntry['kind'], string> = { story: '', clue: 'Clue', hint: 'Hint', gives: 'Repaired', rudy: 'Rudy' }

// A puzzle's title is its system's name: then the symbol is shown, not named.
const heading = ({ kind, title, symbol }: LogEntry) =>
  [WHAT[kind], title ?? (symbol && symbolName(symbol))].filter(Boolean).join(' - ')

export default function StoryLog({ entries }: { entries: LogEntry[] }) {
  return (
    <section className="flex flex-col gap-2 text-left" aria-label="Log">
      <h2 className="text-xl font-bold">Log</h2>
      <ol className="flex flex-col gap-2">
        {entries.map((e) => (
          <li key={e.id} className={`break-words rounded-lg border p-3 ${e.kind === 'gives' ? 'border-green-400 bg-green-900' : 'border-gray-600'}`}>
            <p className="flex items-center gap-1.5 text-sm font-semibold text-gray-400">
              {e.symbol && <SymbolArt symbol={e.symbol} className="size-4 shrink-0" />}
              <span className="min-w-0">{heading(e)}</span>
            </p>
            <p className={`whitespace-pre-wrap ${e.kind === 'gives' ? 'text-lg font-bold' : e.kind === 'hint' ? 'text-amber-300' : ''}`}>{signed(e.text)}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}
