import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { adminApi } from './api'
import { copyText } from './copyText'
import { retryQuietly, tagCopyText } from './logic'

// Writing NFC tags with NFC Tools, one at a time: Copy, write, Written.
export default function WriteTagsPage() {
  // Gift tags (/g/) and clue tags (/c/) are written apart. In the URL, so a reload keeps it.
  const [params, setParams] = useSearchParams()
  const clue = params.get('kind') === 'clue'
  const [tag, setTag] = useState<{ publicId: string; url: string; puzzleName?: string | null; label?: string | null }>()
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  const next = () => (clue ? adminApi.nextUnwrittenClueTag() : adminApi.nextUnwrittenTag())
  const load = () => next().then(setTag, (e: Error) => setMessage(e.message))

  useEffect(() => {
    setTag(undefined)
    setMessage('')
    // A slower answer for the other kind must not replace this one.
    let current = true
    const show = (found: Awaited<ReturnType<typeof next>>) => {
      if (current) setTag(found)
    }
    next().then(show, (e: Error) => setMessage(e.message))
    // The check read may have marked the tag written in another tab.
    const onVisible = () => {
      if (document.visibilityState !== 'visible') return
      retryQuietly(() => next().then(show)).then((ok) => {
        if (!ok) setMessage("Couldn't reach the server. Tap Written again or reload.")
      })
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      current = false
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [clue])

  const text = tag && tagCopyText(tag.url)

  const copy = () => {
    if (!text) return
    copyText(text).then(
      () => setMessage('Copied'),
      () => setMessage('Could not copy: press and hold the text above')
    )
  }

  const written = async () => {
    if (!tag) return
    setBusy(true)
    setMessage('')
    try {
      await (clue ? adminApi.markClueTagWritten(tag.publicId) : adminApi.markWritten(tag.publicId))
      await load()
    } catch (e) {
      setMessage((e as Error).message)
    }
    setBusy(false)
  }

  return (
    <div className="p-4 flex flex-col gap-4 max-w-md mx-auto">
      <div className="grid grid-cols-2 gap-2" role="group" aria-label="Kind of tag">
        {[false, true].map((kind) => (
          <button
            key={String(kind)}
            className={`py-3 rounded-xl font-semibold ${clue === kind ? 'bg-violet-600' : 'bg-gray-700'}`}
            aria-pressed={clue === kind}
            disabled={busy}
            onClick={() => setParams(kind ? { kind: 'clue' } : {}, { replace: true })}
          >
            {kind ? 'Clue tags' : 'Gift tags'}
          </button>
        ))}
      </div>
      {clue && tag && (
        <p className="text-center text-gray-300">
          {tag.puzzleName ? `${tag.puzzleName}: ${tag.label || '(no label)'}` : 'Not in a puzzle yet'}
        </p>
      )}
      <div className="rounded-2xl border-2 border-violet-500 bg-gray-800 px-4 py-12 text-center font-mono text-2xl break-all select-all">
        {text ?? 'Loading...'}
      </div>
      <button className="w-full py-6 rounded-xl bg-violet-600 text-2xl font-bold disabled:opacity-50" disabled={!tag || busy} onClick={copy}>
        Copy
      </button>
      <button className="w-full py-6 rounded-xl bg-green-700 text-2xl font-bold disabled:opacity-50" disabled={!tag || busy} onClick={written}>
        Written
      </button>
      {message && <p role="status" className="text-center text-amber-300">{message}</p>}
    </div>
  )
}
