import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useLocation, useParams } from 'react-router-dom'
import { useAuth } from '@repo/auth'
import { adminApi, type ClueTag, type TagPuzzle } from '../admin/api'
import { isAdmin } from '../admin/logic'
import HomeLink from '../HomeLink'
import { usePhase } from '../player/usePhase'
import GameScan from '../finale/GameScan'
import { everyoneStatus, openClue, type ClueAnswer, type EveryoneStatus } from '../player/clueApi'
import { usePolled } from '../player/poll'
import { Clue } from '../game/Clue'
import { forgetGiftPath } from '../returnPath'

// A clue URL, /c/<id>. Player wording never says "tag", nor "scan" but for a clue
// that waits for everyone.
export default function CluePage({ viewAs }: { viewAs?: number }) {
  const { userId } = useAuth()
  const { publicId = '' } = useParams()
  const phase = usePhase(viewAs)
  useEffect(() => forgetGiftPath(), [])
  if (userId === null) return <p className="p-4 text-center text-gray-400">Loading...</p>
  if (isAdmin(userId) && viewAs === undefined) return <AdminClueTag publicId={publicId} />
  if (!phase) return <p className="p-4 text-center text-gray-400">Loading...</p>
  const answer = <Answer publicId={publicId} viewAs={viewAs} />
  // The finale's running game has first say.
  return phase.finale && viewAs === undefined ? <GameScan publicId={publicId}>{answer}</GameScan> : answer
}

function Answer({ publicId, viewAs }: { publicId: string; viewAs?: number }) {
  const [answer, setAnswer] = useState<ClueAnswer | null>()
  const [error, setError] = useState('')
  // Once per visit: the server logs every open.
  const asked = useRef(false)

  useEffect(() => {
    if (asked.current) return
    asked.current = true
    openClue(publicId, viewAs).then(setAnswer, (e: Error) => setError(e.message))
  }, [])

  const colour = answer?.result === 'right' ? 'border-green-500' : answer?.result === 'wrong' ? 'border-red-500' : answer?.result === 'found' ? 'border-violet-500' : 'border-gray-600'
  return (
    <div className="p-4 flex flex-col gap-4 max-w-md mx-auto">
      {answer === undefined && <p className="text-center text-gray-400">{error || 'Loading...'}</p>}
      {answer === null && <p className="text-center text-xl">There is nothing here.</p>}
      {answer && (
        <section role="status" className={`rounded-2xl border-2 ${colour} bg-gray-800 px-4 py-8 text-center flex flex-col gap-3`}>
          {answer.speaker && <h1 className="font-mono font-bold tracking-widest text-gray-400">{answer.speaker}</h1>}
          <p className="text-2xl whitespace-pre-wrap break-words">{answer.message}</p>
          {answer.order && (
            <p className="text-lg text-gray-300">
              {answer.order.found} of {answer.order.total} found
            </p>
          )}
        </section>
      )}
      {/* Nothing is kept for View As, so it has nothing to open. */}
      {answer?.order && answer.order.found > 0 && viewAs === undefined && (
        <Link to={`/order/${answer.order.id}`} className="block rounded-xl bg-violet-600 text-white text-center font-semibold py-3">
          {answer.order.found === answer.order.total ? 'Put them in order' : 'See what you have found'}
        </Link>
      )}
      {answer?.everyone && <Everyone publicId={publicId} viewAs={viewAs} first={answer.everyone} />}
      {answer?.result === 'right' && !answer.everyone && (
        <Link to="/hunt" className="block rounded-xl bg-green-700 text-white text-center font-semibold py-3">
          See my clues
        </Link>
      )}
      <HomeLink />
    </div>
  )
}

// Kept fresh while the page shows, so names and then the clue appear by themselves.
function Everyone({ publicId, viewAs, first }: { publicId: string; viewAs?: number; first: EveryoneStatus }) {
  const { data = first } = usePolled(() => everyoneStatus(publicId, viewAs))
  if (data.clues.length) {
    return (
      <>
        {data.clues.map(({ boxId, clue }) => (
          <div key={clue.id} className="flex flex-col gap-2">
            <p className="text-center text-2xl font-bold text-amber-300">Box {boxId}</p>
            <Clue clue={clue} highlight />
          </div>
        ))}
        <Link to="/hunt" className="block rounded-xl bg-green-700 text-white text-center font-semibold py-3">
          See my clues
        </Link>
      </>
    )
  }
  const total = data.scanned.length + data.waiting.length
  return (
    <section role="status" className="rounded-2xl border-2 border-yellow-300 bg-gray-800 px-4 py-5 text-center flex flex-col gap-3">
      <h2 className="text-2xl font-bold">Clue pending</h2>
      <p>This clue opens when everyone has scanned it.</p>
      <div>
        <h3 className="font-semibold">
          Scanned ({data.scanned.length} of {total})
        </h3>
        <p className="text-green-300">{data.scanned.join(', ')}</p>
      </div>
      {data.waiting.length > 0 && (
        <div>
          <h3 className="font-semibold">Still to scan</h3>
          <p className="text-gray-400">{data.waiting.join(', ')}</p>
        </div>
      )}
    </section>
  )
}

// The admin's side: in a puzzle, go to it; blank, pick one.
function AdminClueTag({ publicId }: { publicId: string }) {
  const [tag, setTag] = useState<ClueTag>()
  const [puzzles, setPuzzles] = useState<TagPuzzle[]>([])
  const [error, setError] = useState('')
  // Anything but an in-app link is the phone opening it, so it is written.
  const inApp = useLocation().state?.inApp

  useEffect(() => {
    adminApi
      .clueTagById(publicId)
      .then(async (found) => {
        if (!inApp) await adminApi.markClueTagWritten(found.publicId)
        if (found.puzzleId === null) setPuzzles((await adminApi.tagPuzzles()).puzzles)
        setTag(found)
      })
      .catch((e: Error) => setError(e.message))
  }, [])

  if (!tag) return <p className="p-4 text-center text-gray-400">{error || 'Loading...'}</p>
  // A scan says which tag it was; an in-app link already showed its ID.
  const scanned = inApp ? '' : `&scanned=${tag.publicId}`
  if (tag.puzzleId !== null) return <Navigate to={`/tag-puzzles?puzzle=${tag.puzzleId}${scanned}`} replace />
  return (
    <div className="p-4 flex flex-col gap-3 max-w-md mx-auto text-center">
      <h1 className="text-xl font-bold">Blank clue tag</h1>
      <p className="font-mono text-gray-300">{tag.publicId}</p>
      <p className="text-gray-400">Pick a clue tag set for it.</p>
      {puzzles.map((p) => (
        <Link key={p.id} to={`/tag-puzzles?puzzle=${p.id}&add=${tag.publicId}`} className="block py-3 rounded-xl bg-violet-600 font-semibold">
          {p.name}
        </Link>
      ))}
      <Link to={`/tag-puzzles?puzzle=new&add=${tag.publicId}`} className="block py-3 rounded-xl bg-green-700 font-semibold">
        New clue tag set
      </Link>
    </div>
  )
}
