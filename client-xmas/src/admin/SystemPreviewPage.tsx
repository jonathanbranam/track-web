import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import BrokenSystem from '../player/BrokenSystem'
import type { SystemPage } from '../player/system'
import { adminApi } from './api'
import { STAGE_NAMES } from './SystemPage'

export default function SystemPreviewPage() {
  const { stage = '1' } = useParams()
  const [page, setPage] = useState<SystemPage>()
  const [error, setError] = useState('')

  useEffect(() => {
    let live = true
    setPage(undefined)
    setError('')
    adminApi.previewSystem(stage).then(
      (p) => live && setPage(p),
      (e: Error) => live && setError(e.message)
    )
    return () => {
      live = false
    }
  }, [stage])

  return (
    <div className="p-4 flex flex-col gap-3 items-center">
      <nav className="flex flex-wrap justify-center gap-2 text-sm">
        <Link to="/system" className="px-2 py-1 text-violet-400 underline">Settings</Link>
        {STAGE_NAMES.map((name, i) => (
          <Link
            key={name}
            to={`/system/preview/${i + 1}`}
            replace
            className={`px-2 py-1 rounded-lg ${stage === String(i + 1) ? 'bg-violet-600' : 'bg-gray-700'}`}
          >
            {name}
          </Link>
        ))}
      </nav>
      {error && <p role="alert" className="text-red-400">{error}</p>}
      {page && <BrokenSystem key={page.stage} page={page} />}
    </div>
  )
}
