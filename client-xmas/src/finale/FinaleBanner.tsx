import { Link } from 'react-router-dom'

/** Sends a player to the finale's page while it is on. `fun`: for a game that is not the finale's. */
export default function FinaleBanner({ fun }: { fun?: boolean }) {
  return (
    <Link to="/play" role="status" className="m-3 block rounded-xl border-2 border-yellow-300 bg-red-700 px-4 py-4 text-center text-lg font-bold text-white">
      {fun ? 'A game is on! Tap to play.' : 'The finale is on! Tap to play.'}
    </Link>
  )
}
