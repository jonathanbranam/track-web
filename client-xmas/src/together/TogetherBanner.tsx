import { Link } from 'react-router-dom'
import { usePolled } from '../player/poll'
import { getTogether } from './api'

/** On every page in Present opening: sends whoever is in the event to its page. */
export default function TogetherBanner({ viewAs }: { viewAs?: number }) {
  const { data } = usePolled(() => getTogether(viewAs), viewAs, 3000)
  if (!data?.me.canCancel) return null
  return (
    <Link to="/together" role="status" className="m-3 block rounded-xl border-2 border-yellow-300 bg-red-700 px-4 py-4 text-center text-lg font-bold text-white">
      Gift opening together: tap here
    </Link>
  )
}
