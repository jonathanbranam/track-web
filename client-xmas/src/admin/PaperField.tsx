import { useEffect, useState } from 'react'
import { adminApi } from './api'
import { pickedPaper } from './logic'

export const field = 'w-full min-w-0 rounded-lg bg-gray-800 border border-gray-600 px-3 py-2'

// Wrapping paper: one used before, or a new one typed.
export default function PaperField({ paper, onChange }: { paper: string; onChange: (paper: string) => void }) {
  const [papers, setPapers] = useState<string[]>([])
  const [error, setError] = useState('')

  useEffect(() => {
    // Without the list a paper can still be typed.
    adminApi.papers().then((r) => setPapers(r.papers), (e: Error) => setError(e.message))
  }, [])

  return (
    <div className="flex flex-col gap-1">
      <span className="text-sm text-gray-400">Wrapping paper</span>
      {papers.length > 0 && (
        <select className={field} aria-label="Papers used before" value={pickedPaper(papers, paper)} onChange={(e) => onChange(e.target.value)}>
          <option value="">Pick a paper used before</option>
          {papers.map((p) => <option key={p} value={p}>{p}</option>)}
        </select>
      )}
      <input
        className={field}
        placeholder="Or type a new one, e.g. black trees"
        aria-label="Wrapping paper"
        autoCapitalize="none"
        maxLength={100}
        value={paper}
        onChange={(e) => onChange(e.target.value)}
      />
      {error && <p role="alert" className="text-red-400">{error}</p>}
    </div>
  )
}
