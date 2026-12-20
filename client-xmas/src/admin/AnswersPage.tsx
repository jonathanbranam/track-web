import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { formatScanTime } from './logic'
import { adminApi, type StepAnswers } from './api'

const select = 'rounded-lg bg-gray-700 px-2 py-2 min-w-0 flex-1'

/** What players typed on the typed-answer clues, newest first. Filter by step and player. */
export default function AnswersPage() {
  const [params, setParams] = useSearchParams()
  const [data, setData] = useState<StepAnswers>()
  const [error, setError] = useState('')
  const query = params.toString()

  useEffect(() => {
    adminApi.stepAnswers(query ? `?${query}` : '').then(setData, (e: Error) => setError(e.message))
  }, [query])

  const pick = (key: string, value: string) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next)
  }

  return (
    <div className="p-4 flex flex-col gap-3 max-w-md mx-auto">
      <h1 className="font-semibold">Typed answers</h1>
      <div className="flex gap-2 text-sm">
        <select className={select} aria-label="Clue" value={params.get('clueId') ?? ''} onChange={(e) => pick('clueId', e.target.value)}>
          <option value="">All typed-answer clues</option>
          {data?.steps.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
        </select>
        <select className={select} aria-label="Player" value={params.get('userId') ?? ''} onChange={(e) => pick('userId', e.target.value)}>
          <option value="">All players</option>
          {data?.players.map((p) => <option key={p.userId} value={p.userId}>{p.name}</option>)}
        </select>
      </div>
      {error && <p role="alert" className="text-red-400">{error}</p>}
      {!data && !error && <p className="text-gray-400">Loading...</p>}
      {data?.answers.length === 0 && <p className="text-gray-400">No answers yet.</p>}
      <ul className="flex flex-col gap-2">
        {data?.answers.map((a, i) => (
          <li key={data.answers.length - i} className="rounded-xl bg-gray-800 p-3 text-sm break-words">
            <div className="text-gray-400">{formatScanTime(a.at)} - {a.name} - {a.step}</div>
            <div>
              <span className={a.right ? 'text-green-400' : 'text-red-400'}>{a.right ? 'Right' : 'Wrong'}</span>: {a.answer}
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
