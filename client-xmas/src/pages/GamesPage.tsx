import { Link } from 'react-router-dom'
import { DecoderLink, Games } from '../player/Games'

// The way to the games in present opening, when the home page is about presents.
export default function GamesPage({ viewAs }: { viewAs?: number }) {
  return (
    <div className="p-4 flex flex-col gap-3 max-w-md mx-auto">
      <Link to="/" className="block rounded-xl border border-gray-600 p-3 text-center font-semibold">
        Back to presents
      </Link>
      <DecoderLink viewAs={viewAs} />
      <Games viewAs={viewAs} />
    </div>
  )
}
