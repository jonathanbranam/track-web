// The Christmas shapes a puzzle step's puzzles go by, matching PUZZLE_SYMBOLS in
// src/utils/xmasPuzzleStep.ts. Plain line drawings, so the human can copy each
// one onto the paper or box it belongs to.
import type { ReactNode } from 'react'

const SYMBOLS: Record<string, { name: string; art: ReactNode }> = {
  star: { name: 'Star', art: <path d="M12 2.5l2.9 6.2 6.6.8-4.9 4.6 1.3 6.7L12 17.5l-5.9 3.3 1.3-6.7-4.9-4.6 6.6-.8z" /> },
  bell: { name: 'Bell', art: <path d="M5 17h14c-2-2-2-4-2-7a5 5 0 0 0-10 0c0 3 0 5-2 7zM10 20a2 2 0 0 0 4 0M12 2.5V5" /> },
  candle: { name: 'Candle', art: <path d="M9 11h6v11H9zM12 2c2.5 3 2.5 6 0 6.5C9.500 8 9.500 5 12 2zM12 8.500V11" /> },
  tree: { name: 'Tree', art: <path d="M12 2l5 6h-2.5l4 5H16l4.500 5.500h-17L8 13H5.500l4-5H7zM10.500 18.500V22h3v-3.500" /> },
  stocking: { name: 'Stocking', art: <path d="M9 2h8v11l-6 7a4 4 0 0 1-6-5.500L9 11zM9 6h8" /> },
  snowflake: { name: 'Snowflake', art: <path d="M12 2v20M3.300 7l17.400 10M3.300 17L20.700 7M9.500 3.500L12 6l2.500-2.500M9.500 20.500L12 18l2.500 2.500" /> },
  holly: {
    name: 'Holly',
    art: <path d="M11 13C9 11 6 12 2 9c2 0 2-2 2-4 2 1 4 1 4-1 2 2 4 5 3 9zM13 13c2-2 5-1 9-4-2 0-2-2-2-4-2 1-4 1-4-1-2 2-4 5-3 9zM12 14a2 2 0 1 0 .1 0M9 18a2 2 0 1 0 .1 0M15 18a2 2 0 1 0 .1 0" />,
  },
  sleigh: { name: 'Sleigh', art: <path d="M3 6c0 7 3 9 8 9h8V7c-3 0-4 2-4 4-6 0-7-5-12-5zM7 15v4M16 15v4M3 19h15c3 0 3-4 1-4" /> },
  'candy-cane': { name: 'Candy cane', art: <path d="M8 22V8a5 5 0 0 1 10 0v2h-3.500V8a1.500 1.500 0 0 0-3 0v14zM8 12l3.500-2.500M8 18l3.500-2.500" /> },
  // Not a puzzle's symbol: MEMORY's page on the TV.
  memory: { name: 'Memory', art: <path d="M7 4h10v16H7zM10 8h4M10 12h4M10 16h4M3 7h4M3 12h4M3 17h4M17 7h4M17 12h4M17 17h4" /> },
  snowman: { name: 'Snowman', art: <path d="M12 2.500a3.500 3.500 0 1 0 .1 0M12 10a6 6 0 1 0 .1 0M12 13v.1M12 17v.1M3 10l4 3M21 10l-4 3" /> },
}

export const symbolName = (symbol: string) => SYMBOLS[symbol]?.name ?? symbol
/** What a puzzle is called: its system's name, or its symbol's when it has none. */
export const puzzleName = ({ symbol, system }: { symbol: string; system?: string | null }) => system ?? symbolName(symbol)

export function SymbolArt({ symbol, className }: { symbol: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      {SYMBOLS[symbol]?.art}
    </svg>
  )
}
