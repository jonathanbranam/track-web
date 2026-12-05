import { useState } from 'react'
import { adminApi, type Gift } from './api'
import { parseImport } from './logic'

const EXAMPLE = '[{"name": "Lego Castle", "recipient": "Judah", "status": "In hand", "notes": "from Grandma"}]'

// Gifts from a JSON list (format: docs/xmas/gift-import.md). All are added, or none.
export default function ImportGifts({ onImported }: { onImported: (gifts: Gift[]) => void }) {
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  const load = async (file: File | undefined) => {
    if (file) setText(await file.text())
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setMessage('')
    try {
      const { gifts } = await adminApi.importGifts(parseImport(text))
      onImported(gifts)
      // Cleared, so a second tap can't add them twice.
      setText('')
      setMessage(`Added ${gifts.length} gifts`)
    } catch (err) {
      setMessage((err as Error).message)
    }
    setBusy(false)
  }

  return (
    <form className="flex flex-col gap-2" onSubmit={submit}>
      <input type="file" accept=".json,application/json" aria-label="JSON file" onChange={(e) => load(e.target.files?.[0])} />
      <textarea
        className="w-full rounded-lg bg-gray-800 border border-gray-600 p-2 font-mono text-xs"
        rows={8}
        aria-label="Gifts JSON"
        placeholder={EXAMPLE}
        autoCapitalize="none"
        autoCorrect="off"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <button className="py-2 rounded-lg bg-green-700 font-semibold disabled:opacity-50" disabled={busy || !text.trim()}>
        Import
      </button>
      {message && <p role="status" className="text-amber-300">{message}</p>}
    </form>
  )
}
