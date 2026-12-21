import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useDecoder } from './useDecoder'

/** On a solved game of the Decoder's day, while it is open: a word date, or a grid's ID. */
export default function DecoderBox({ game, solved, viewAs }: { game: string | number; solved: boolean; viewAs?: number }) {
  const decoder = useDecoder(viewAs, undefined, solved)
  const show = decoder.open && (typeof game === 'number' ? decoder.grids.includes(game) : game === decoder.day)
  const box = useRef<HTMLDivElement>(null)
  // The solving tap may be well down the page.
  useEffect(() => {
    if (show) box.current?.scrollIntoView({ block: 'nearest' })
  }, [show])
  if (!show) return null
  return (
    <div ref={box} role="status" className="flex flex-col items-center gap-3 rounded-xl border-4 border-yellow-300 bg-violet-700 p-4 text-center text-white">
      <p className="text-xl font-bold">ELF: You repaired my Decoder!</p>
      <Link to="/decoder" className="rounded-xl bg-yellow-300 px-6 py-3 text-lg font-bold text-gray-900">
        Open the Decoder
      </Link>
    </div>
  )
}
