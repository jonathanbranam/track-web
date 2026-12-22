// The finale's pictures reached so far, to put on the TV from a phone.
import { useState } from 'react'
import { sendPictureChoice, type PhonePicture } from './api'
import { SymbolArt, symbolName } from './symbols'

export default function PhonePictures({ pictures, changed }: { pictures: PhonePicture[]; changed: () => void }) {
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  const send = async (body: Parameters<typeof sendPictureChoice>[0]) => {
    setBusy(true)
    setFailed(false)
    try {
      await sendPictureChoice(body)
    } catch {
      setFailed(true)
    }
    setBusy(false)
    changed()
  }
  return (
    <section aria-label="Pictures" className="flex flex-col gap-2 rounded-xl border-2 border-gray-600 p-3">
      <h2 className="text-lg font-bold">Pictures</h2>
      {pictures.map((p) => (
        <div key={`${p.gameId}:${p.symbol}`} className="flex items-center gap-3 text-left">
          <SymbolArt symbol={p.symbol} className="size-8 shrink-0" />
          <span className="min-w-0 flex-1 break-words">{symbolName(p.symbol)}</span>
          <button
            type="button"
            className={`shrink-0 rounded-lg border-2 px-3 py-2 font-bold disabled:opacity-50 ${p.shown ? 'border-green-400 bg-green-900' : 'border-gray-500 bg-gray-800'}`}
            disabled={busy}
            onClick={() => send(p.shown ? { off: true } : { gameId: p.gameId, symbol: p.symbol })}
          >
            {p.shown ? 'Back to the systems' : 'Show it on the TV'}
          </button>
        </div>
      ))}
      {failed && <p role="status" className="text-amber-300">That didn't get through. Try again.</p>}
    </section>
  )
}
