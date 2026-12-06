import { useState } from 'react'
import { adminApi, type Gift, type SkippedGift } from './api'
import { importSummary, parseImport } from './logic'

const EXAMPLE = '[{"name": "Lego Castle", "recipient": "Judah", "status": "In hand", "notes": "from Grandma"}]'

// Gifts from a JSON list (format: docs/xmas/gift-import.md). A bad entry adds none; duplicates are skipped.
export default function ImportGifts({ onImported }: { onImported: (gifts: Gift[]) => void }) {
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [skipped, setSkipped] = useState<SkippedGift[]>([])

  const load = async (file: File | undefined) => {
    if (file) setText(await file.text())
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setMessage('')
    setSkipped([])
    try {
      const { gifts, skipped } = await adminApi.importGifts(parseImport(text))
      onImported(gifts)
      setSkipped(skipped)
      // Cleared, so a second tap can't add them twice.
      setText('')
      setMessage(importSummary(gifts.length, skipped.length))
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
      {skipped.length > 0 && (
        <ul aria-label="Skipped gifts" className="list-disc pl-5 text-sm text-gray-300 break-words">
          {skipped.map((g, i) => (
            <li key={i}>
              {g.name} ({g.recipient ?? 'No recipient'})
            </li>
          ))}
        </ul>
      )}
    </form>
  )
}
