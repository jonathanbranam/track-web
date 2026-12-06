import { useEffect, useState } from 'react'
import { adminApi } from './api'
import { copyText } from './copyText'
import { retryQuietly, tagCopyText } from './logic'

// Writing NFC tags with NFC Tools, one at a time: Copy, write, Written.
export default function WriteTagsPage() {
  const [tag, setTag] = useState<{ publicId: string; url: string }>()
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  const load = () => adminApi.nextUnwrittenTag().then(setTag, (e: Error) => setMessage(e.message))

  useEffect(() => {
    load()
    // The check read may have marked the tag written in another tab.
    const onVisible = () => {
      if (document.visibilityState !== 'visible') return
      retryQuietly(() => adminApi.nextUnwrittenTag().then(setTag)).then((ok) => {
        if (!ok) setMessage("Couldn't reach the server. Tap Written again or reload.")
      })
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => document.removeEventListener('visibilitychange', onVisible)
  }, [])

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
      await adminApi.markWritten(tag.publicId)
      await load()
    } catch (e) {
      setMessage((e as Error).message)
    }
    setBusy(false)
  }

  return (
    <div className="p-4 flex flex-col gap-4 max-w-md mx-auto">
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
