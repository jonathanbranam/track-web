import { useEffect, useState } from 'react'
import { claimPairing, startPairing } from './api'

const CLAIM_MS = 3_000
// After a refusal or no signal.
const RETRY_MS = 10_000

/** A screen with no pass: a code for the admin to type on System. */
export default function PairScreen({ onPaired }: { onPaired: () => void }) {
  const [code, setCode] = useState('')

  useEffect(() => {
    let live = true
    let timer: ReturnType<typeof setTimeout>
    let secret = ''
    const step = async () => {
      let wait = CLAIM_MS
      try {
        if (!secret) {
          const started = await startPairing()
          if (!live) return
          secret = started.secret
          setCode(started.code)
        } else {
          const { status } = await claimPairing(secret)
          if (!live) return
          if (status === 'approved') return onPaired()
          if (status === 'gone') {
            // The code ran out: a new one.
            secret = ''
            setCode('')
            wait = 0
          }
        }
      } catch {
        if (!secret) wait = RETRY_MS
      }
      if (live) timer = setTimeout(step, wait)
    }
    step()
    return () => {
      live = false
      clearTimeout(timer)
    }
  }, [])

  return (
    <main className="tv tv-blank">
      <h1 className="tv-title">GIFTNET</h1>
      {code ? (
        <>
          <p className="tv-code" aria-label="Code for this screen">{code}</p>
          <p>On your phone: System, GIFTNET Terminal, Connect a screen</p>
        </>
      ) : (
        <p role="status">Connecting...</p>
      )}
    </main>
  )
}
