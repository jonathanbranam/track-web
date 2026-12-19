import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { adminApi, type ClueRef, type Mysteries, type Mystery, type MysteryInput, type Solution } from './api'
import { formatScanTime } from './logic'

const input = 'w-full rounded-lg bg-gray-900 border border-gray-600 px-3 py-2'
const solutionKey = (s: Solution) => ('id' in s ? `${s.type}:${s.id}` : s.type)
const clueKey = (c: ClueRef) => `${c.source}:${c.id}`
const HOW = { scan: 'first present', tag: 'right tag', step: 'step answered', admin: 'your mark' }

// The story's puzzles: what solves each, its clues and who has solved it.
export default function MysteriesPage() {
  const [params, setParams] = useSearchParams()
  const [data, setData] = useState<Mysteries>()
  const [error, setError] = useState('')
  const editing = params.get('puzzle')

  useEffect(() => {
    adminApi.mysteries().then(setData, (e: Error) => setError(e.message))
  }, [])

  if (!data) return <p className="p-4 text-gray-400">{error || 'Loading...'}</p>

  const puzzle = data.puzzles.find((p) => String(p.id) === editing)
  if (editing === 'new' || puzzle) {
    return <PuzzleForm key={editing} data={data} puzzle={puzzle} onData={setData} onEdit={(id) => setParams(id ? { puzzle: String(id) } : {})} />
  }

  return (
    <div className="p-4 flex flex-col gap-3 max-w-md mx-auto">
      <h1 className="font-semibold">Story puzzles</h1>
      <button className="py-3 rounded-xl bg-green-700 font-semibold" onClick={() => setParams({ puzzle: 'new' })}>
        New puzzle
      </button>
      {data.puzzles.map((p) => (
        <button key={p.id} className="rounded-xl bg-gray-800 p-3 text-left" onClick={() => setParams({ puzzle: String(p.id) })}>
          <span className="block font-semibold break-words">{p.name}</span>
          <span className="block text-sm text-gray-400">{p.solutionLabel ?? 'Its solution was deleted'}</span>
          <span className="block text-sm text-gray-400">
            Solved by {p.players.filter((x) => x.solvedAt).length} of {p.players.length}, {p.clues.length}{' '}
            {p.clues.length === 1 ? 'clue' : 'clues'}
          </span>
        </button>
      ))}
    </div>
  )
}

interface FormProps {
  data: Mysteries
  puzzle?: Mystery
  onData: (data: Mysteries) => void
  onEdit: (id: number | null) => void
}

function PuzzleForm({ data, puzzle, onData, onEdit }: FormProps) {
  const [form, setForm] = useState<MysteryInput>(() =>
    puzzle
      ? { name: puzzle.name, note: puzzle.note, solution: puzzle.solution, clues: puzzle.clues.map(({ source, id }) => ({ source, id })) }
      : { name: '', note: '', solution: { type: 'admin' }, clues: [] }
  )
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const set = (changes: Partial<MysteryInput>) => {
    setMessage('')
    setForm((f) => ({ ...f, ...changes }))
  }
  const chosen = new Set(form.clues.map(clueKey))
  const known = data.solutionOptions.some((o) => solutionKey(o.solution) === solutionKey(form.solution))

  const run = async (action: () => Promise<void>) => {
    setBusy(true)
    setMessage('')
    try {
      await action()
    } catch (e) {
      setMessage((e as Error).message)
    }
    setBusy(false)
  }

  const save = (e: React.FormEvent) => {
    e.preventDefault()
    run(async () => {
      // A deleted solution is left as it is unless another was chosen.
      const { solution, ...rest } = form
      const saved = await adminApi.saveMystery(puzzle?.id ?? null, (known ? form : rest) as MysteryInput)
      onData(saved)
      if (puzzle) setMessage('Saved.')
      else onEdit(saved.id)
    })
  }

  return (
    <div className="p-4 flex flex-col gap-3 max-w-md mx-auto">
      <button className="self-start text-sm underline" onClick={() => onEdit(null)}>All story puzzles</button>
      <form className="flex flex-col gap-3" onSubmit={save}>
        <label>
          Name (players see it once they have solved it)
          <input className={input} required maxLength={100} value={form.name} onChange={(e) => set({ name: e.target.value })} />
        </label>
        <label>
          Your note (players never see this)
          <textarea className={input} rows={2} maxLength={2000} value={form.note} onChange={(e) => set({ note: e.target.value })} />
        </label>
        <label>
          Solved by
          <select
            className={input}
            value={solutionKey(form.solution)}
            onChange={(e) => set({ solution: data.solutionOptions.find((o) => solutionKey(o.solution) === e.target.value)!.solution })}
          >
            {!known && <option value={solutionKey(form.solution)}>(deleted)</option>}
            {data.solutionOptions.map((o) => <option key={solutionKey(o.solution)} value={solutionKey(o.solution)}>{o.label}</option>)}
          </select>
        </label>
        <fieldset className="flex flex-col gap-1">
          <legend className="font-semibold">Clues</legend>
          {data.clueOptions.length === 0 && <p className="text-gray-400">There are no clues yet.</p>}
          {data.clueOptions.map((o) => (
            <label key={clueKey(o)} className="flex items-start gap-2 rounded-lg bg-gray-800 px-3 py-2">
              <input
                type="checkbox"
                className="mt-1"
                checked={chosen.has(clueKey(o))}
                onChange={(e) =>
                  set({
                    clues: e.target.checked
                      ? [...form.clues, { source: o.source, id: o.id }]
                      : form.clues.filter((c) => clueKey(c) !== clueKey(o)),
                  })
                }
              />
              <span className="min-w-0 break-words">{o.label}</span>
            </label>
          ))}
        </fieldset>
        {message && <p role="status" className="text-amber-300">{message}</p>}
        <button className="rounded-lg bg-violet-600 px-3 py-2 disabled:opacity-50" disabled={busy}>Save</button>
      </form>
      {puzzle && (
        <>
          <section aria-label="Who has solved it" className="flex flex-col gap-1">
            <h2 className="font-semibold">Who has solved it</h2>
            {puzzle.players.map((p) => (
              <div key={p.userId} className="flex items-center gap-2 rounded-lg bg-gray-800 px-3 py-2">
                <div className="mr-auto min-w-0">
                  <div className="break-words">{p.name}</div>
                  <div className="text-sm text-gray-400">
                    {p.solvedAt ? `${formatScanTime(p.solvedAt)}, ${HOW[p.how!]}` : 'Not solved'}
                  </div>
                </div>
                {!p.solvedAt && (
                  <button className="shrink-0 rounded-lg border border-gray-600 px-3 py-2 text-sm" disabled={busy}
                    onClick={() => run(async () => onData(await adminApi.markSolved(puzzle.id, p.userId)))}>
                    Mark solved
                  </button>
                )}
                {p.how === 'admin' && (
                  <button className="shrink-0 rounded-lg border border-gray-600 px-3 py-2 text-sm" disabled={busy}
                    onClick={() => run(async () => onData(await adminApi.unmarkSolved(puzzle.id, p.userId)))}>
                    Undo mark
                  </button>
                )}
              </div>
            ))}
            {puzzle.players.some((p) => !p.solvedAt) && (
              <button className="rounded-lg border border-gray-600 px-3 py-2" disabled={busy}
                onClick={() => run(async () => onData(await adminApi.markSolved(puzzle.id, 'family')))}>
                Mark the whole family solved
              </button>
            )}
          </section>
          <button className="mt-4 rounded-lg bg-red-800 px-3 py-2" disabled={busy}
            onClick={() => {
              if (!window.confirm(`Delete "${puzzle.name}" and its record of who solved it?`)) return
              run(async () => {
                onData(await adminApi.deleteMystery(puzzle.id))
                onEdit(null)
              })
            }}>
            Delete puzzle
          </button>
        </>
      )}
    </div>
  )
}
