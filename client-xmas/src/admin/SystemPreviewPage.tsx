import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useTheme } from '../theme'
import BrokenSystem from '../player/BrokenSystem'
import { RudyLine, TakeoverContext, TakeoverMark } from '../takeover/context'
import TakeoverScene from '../takeover/TakeoverScene'
import type { SystemPage } from '../player/system'
import { adminApi } from './api'
import { STAGE_NAMES } from './SystemPage'

export default function SystemPreviewPage() {
  const { stage = '1' } = useParams()
  const [page, setPage] = useState<SystemPage>()
  const [error, setError] = useState('')
  const theme = useTheme()
  const [scene, setScene] = useState(false)
  const takeover = page?.stage === 3 ? page : null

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
      {page && (
        <div data-theme={takeover ? 'takeover' : theme} className="w-full flex flex-col items-center gap-3 bg-gray-900 text-white">
          {/* What else stage 3 does, while the games are on. */}
          {takeover && (
            <TakeoverContext.Provider value={takeover}>
              <div className="w-full max-w-md flex flex-col gap-3 p-3">
                <div className="flex items-center gap-2 border-b border-gray-700 pb-2">
                  <span className="font-semibold">Xmas</span>
                  <TakeoverMark />
                </div>
                <RudyLine />
                <button type="button" className="rounded-lg bg-violet-600 py-2" onClick={() => setScene(true)}>
                  Play the takeover scene
                </button>
              </div>
            </TakeoverContext.Provider>
          )}
          <BrokenSystem key={page.stage} page={page} />
        </div>
      )}
      {scene && takeover && (
        <TakeoverScene systemName={takeover.systemName} goodAiName={takeover.goodAiName} onDone={() => setScene(false)} />
      )}
    </div>
  )
}
