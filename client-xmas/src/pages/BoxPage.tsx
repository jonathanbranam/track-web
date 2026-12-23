import { useParams } from 'react-router-dom'
import PresentPage from '../player/PresentPage'
import ScanPage from '../player/ScanPage'
import { usePhase } from '../player/usePhase'

// The typed box ID of a present with no tag: what opening its tag would show.
export default function BoxPage({ viewAs }: { viewAs?: number }) {
  const { boxId = '' } = useParams()
  const phase = usePhase(viewAs)

  if (!phase) return <p className="p-4 text-center text-gray-400">Loading...</p>
  // As on a tag, present opening records nothing.
  if (phase.opening) return <PresentPage presentKey={{ boxId }} viewAs={viewAs} />
  return <ScanPage scanKey={{ boxId }} viewAs={viewAs} />
}
