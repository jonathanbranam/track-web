import { useEffect, useRef, useState } from 'react'
import { Navigate } from 'react-router-dom'
import HomeLink from '../HomeLink'
import { getDecoder, getLetter, type Decoder } from './api'
import { cameraProblem, startDecoder } from './camera'

type State = 'off' | 'loading' | 'looking'

/** The camera, with the letter of the card in view drawn over it. */
export default function DecoderPage({ viewAs }: { viewAs?: number }) {
  const [decoder, setDecoder] = useState<Decoder>()
  const [error, setError] = useState('')
  const [state, setState] = useState<State>('off')
  const [seen, setSeen] = useState(false)
  const [problem, setProblem] = useState('')
  const video = useRef<HTMLVideoElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const stopCamera = useRef<() => void>(undefined)

  useEffect(() => {
    getDecoder(viewAs).then(setDecoder, () => setError("ELF: I can't reach the North Pole. Check your connection and try again."))
  }, [viewAs])

  const stop = () => {
    stopCamera.current?.()
    stopCamera.current = undefined
    setState('off')
    setSeen(false)
  }

  // Off when the page is left or hidden.
  useEffect(() => {
    const hidden = () => document.hidden && stop()
    document.addEventListener('visibilitychange', hidden)
    window.addEventListener('pagehide', stop)
    return () => {
      document.removeEventListener('visibilitychange', hidden)
      window.removeEventListener('pagehide', stop)
      stopCamera.current?.()
    }
  }, [])

  if (!decoder) return <p className="p-4 text-gray-400">{error || 'Loading...'}</p>
  if (!decoder.open) return <Navigate to="/" replace />

  const start = () => {
    stop()
    setProblem('')
    setState('loading')
    stopCamera.current = startDecoder({
      video: video.current!,
      stage: stage.current!,
      cards: decoder.cards,
      letter: (card) => getLetter(card, viewAs),
      onReady: () => setState('looking'),
      onSeen: setSeen,
      onProblem: (e) => {
        setState('off')
        setProblem(cameraProblem(e))
      },
    })
  }

  return (
    <div className="fixed inset-0 z-30 overflow-hidden bg-black font-mono">
      <video ref={video} playsInline muted className="absolute inset-0 w-full h-full object-cover" />
      <div ref={stage} className="absolute left-1/2 top-1/2 origin-top-left" />
      <div className="absolute left-0 top-0 p-3" style={{ paddingTop: 'max(0.75rem, var(--sat))' }}>
        <HomeLink className="rounded-lg bg-gray-900 border border-gray-600 px-4 py-2 text-white" />
      </div>
      {state === 'off' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 px-6 text-center pointer-events-none">
          <h1 className="text-2xl font-bold text-white">ELF's Decoder</h1>
          {problem && <p role="alert" className="max-w-sm rounded-lg border border-red-400 bg-gray-900 p-3 text-red-300">{problem}</p>}
          <button type="button" className="pointer-events-auto rounded-xl bg-violet-600 px-6 py-4 text-lg font-bold text-white" onClick={start}>
            {problem ? 'Try again' : 'Start the camera'}
          </button>
        </div>
      )}
      {/* Clear of the new version bar, which lies along the bottom. */}
      <p role="status" className="absolute left-3 right-3 rounded-xl bg-gray-900/85 px-4 py-3 text-center text-white" style={{ bottom: 'calc(3rem + env(safe-area-inset-bottom))' }}>
        {state === 'off' && "ELF: You repaired my Decoder! Now we can use it to unscramble Rudy's codes. Find a scrambled clue and point your camera at it, and I'll see what I can make out."}
        {state === 'loading' && 'ELF: Warming up the decoder...'}
        {state === 'looking' && (seen ? 'ELF: Got it!' : 'ELF: Show me a scrambled clue. Hold it flat, in good light.')}
      </p>
    </div>
  )
}
