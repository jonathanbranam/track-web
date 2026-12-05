import { useEffect, useState } from 'react'
import { adminApi } from './api'
import { paperOptions, pickedPaper } from './logic'

export const field = 'w-full min-w-0 rounded-lg bg-gray-800 border border-gray-600 px-3 py-2'

// Wrapping paper: a drop-down of those used before, or + to type a new one.
export default function PaperField({ paper, onChange }: { paper: string; onChange: (paper: string) => void }) {
  const [papers, setPapers] = useState<string[]>()
  const [error, setError] = useState('')
  // The paper from before + was pressed, to go back to on cancel; undefined when not adding.
  const [before, setBefore] = useState<string>()
  const adding = before !== undefined
  // With no list (none yet, or it failed to load) a paper can still be typed.
  const noList = papers?.length === 0
  const options = paperOptions(papers ?? [], paper)

  useEffect(() => {
    adminApi.papers().then((r) => setPapers(r.papers), (e: Error) => {
      setError(e.message)
      setPapers([])
    })
  }, [])

  const cancel = () => {
    onChange(before ?? '')
    setBefore(undefined)
  }

  return (
    <div className="flex flex-col gap-1">
      <span className="text-sm text-gray-400">Wrapping paper</span>
      <div className="flex gap-2">
        {adding || noList ? (
          <input
            className={field}
            placeholder="e.g. black trees"
            aria-label="Wrapping paper"
            autoCapitalize="none"
            autoFocus={adding}
            maxLength={100}
            value={paper}
            onChange={(e) => onChange(e.target.value)}
          />
        ) : (
          <select className={field} aria-label="Wrapping paper" disabled={!papers} value={pickedPaper(options, paper)} onChange={(e) => onChange(e.target.value)}>
            <option value="">{papers ? 'Pick a paper' : 'Loading...'}</option>
            {options.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
        )}
        {!noList && (adding ? (
          <button type="button" className="shrink-0 rounded-lg bg-gray-700 px-3" onClick={cancel}>Cancel</button>
        ) : (
          <button type="button" className="shrink-0 rounded-lg bg-gray-700 px-4 text-xl disabled:opacity-50" aria-label="Add a new paper" disabled={!papers} onClick={() => setBefore(paper)}>+</button>
        ))}
      </div>
      {error && <p role="alert" className="text-red-400">{error}</p>}
    </div>
  )
}
