import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { adminApi, type ClueTag, type PuzzleTagInput, type TagPuzzle, type TagPuzzleInput } from './api'
import { copyText } from './copyText'
import { formatScanTime, IN_APP, parseClueInput, tagCopyText } from './logic'
import OwnIds from './OwnIds'

const input = 'w-full rounded-lg bg-gray-900 border border-gray-600 px-3 py-2'
const clueUrl = (publicId: string) => `https://xmas.branam.us/c/${publicId}`
const newTag = (publicId: string): PuzzleTagInput => ({ publicId, label: '', name: '', from: '', correct: false, message: '', used: false })
const OUTCOMES = { early: 'too early', right: 'right', wrong: 'wrong', found: 'found' }

const toForm = (p: TagPuzzle): TagPuzzleInput => ({
  name: p.name,
  launchAt: p.launchAt,
  tooEarly: p.tooEarly,
  opensAfter: p.opensAfter,
  ordered: p.ordered,
  tags: p.tags.map(({ publicId, label, name, from, correct, message, used }) => ({ publicId, label, name, from, correct, message, used })),
})

type Options = Awaited<ReturnType<typeof adminApi.tagPuzzles>>['opensAfterOptions']
const requirementKey = (r: TagPuzzleInput['opensAfter']) => (r ? `${r.type}:${r.id}` : '')
const LOST = 'The puzzle this one waited for was deleted. It now waits for nothing.'

// Clue tags: sets of tags with a launch time and a message for each.
export default function TagPuzzlesPage() {
  const [params, setParams] = useSearchParams()
  const [puzzles, setPuzzles] = useState<TagPuzzle[]>()
  const [options, setOptions] = useState<Options>([])
  const [clueTags, setClueTags] = useState<ClueTag[]>([])
  const [error, setError] = useState('')
  const editing = params.get('puzzle')

  const load = () =>
    Promise.all([adminApi.tagPuzzles(), adminApi.clueTags()]).then(
      ([p, t]) => {
        setPuzzles(p.puzzles)
        setOptions(p.opensAfterOptions)
        setClueTags(t.tags)
      },
      (e: Error) => setError(e.message)
    )

  useEffect(() => {
    load()
  }, [])

  if (!puzzles) return <p className="p-4 text-gray-400">{error || 'Loading...'}</p>

  const done = () => {
    setParams({})
    load()
  }
  const puzzle = puzzles.find((p) => String(p.id) === editing)
  if (editing === 'new' || puzzle) {
    return <PuzzleForm key={editing} puzzle={puzzle} options={options} add={params.get('add')} scanned={params.get('scanned')} onDone={done} />
  }

  return (
    <div className="p-4 flex flex-col gap-3 max-w-md mx-auto">
      {error && <p role="alert" className="text-red-400">{error}</p>}
      <h1 className="font-semibold">Clue tags</h1>
      <button className="py-3 rounded-xl bg-green-700 font-semibold" onClick={() => setParams({ puzzle: 'new' })}>
        + Add a clue tag set
      </button>
      {puzzles.map((p) => (
        <button key={p.id} className="rounded-xl bg-gray-800 p-3 text-left" onClick={() => setParams({ puzzle: String(p.id) })}>
          <span className="block font-semibold">{p.name}</span>
          <span className="block text-sm text-gray-400">
            Launches {p.launchAt.replace('T', ' ')}, {p.tags.length} {p.tags.length === 1 ? 'tag' : 'tags'}
          </span>
          {p.opensAfterLabel && <span className="block text-sm text-gray-400">Opens after {p.opensAfterLabel}</span>}
          {p.opensAfterLost && <span className="block text-sm text-amber-300">{LOST}</span>}
        </button>
      ))}
      {clueTags.length > 0 && (
        <section aria-label="All clue tags" className="flex flex-col gap-1">
          <h2 className="font-semibold mt-2">All clue tags ({clueTags.length})</h2>
          {clueTags.map((t) => (
            <div key={t.publicId} className="flex items-center gap-2 rounded-lg bg-gray-800 px-3 py-2 text-sm">
              <Link to={`/c/${t.publicId}`} state={IN_APP} className="font-mono underline">{t.publicId}</Link>
              <span className="mr-auto min-w-0 truncate">{t.puzzleName ? `${t.puzzleName}: ${t.label || '(no label)'}` : 'Blank'}</span>
              <span className={t.written ? 'text-green-400' : 'text-amber-300'}>{t.written ? 'Written' : 'Not written'}</span>
            </div>
          ))}
        </section>
      )}
    </div>
  )
}

function PuzzleForm({ puzzle, options, add, scanned, onDone }: { puzzle?: TagPuzzle; options: Options; add: string | null; scanned: string | null; onDone: () => void }) {
  const [form, setForm] = useState<TagPuzzleInput>(() => {
    const saved = puzzle ? toForm(puzzle) : { name: '', launchAt: '', tooEarly: null, opensAfter: null, ordered: false, tags: [] }
    return add && !saved.tags.some((t) => t.publicId === add) ? { ...saved, tags: [...saved.tags, newTag(add)] } : saved
  })
  const [typed, setTyped] = useState('')
  const [own, setOwn] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  const set = (changes: Partial<TagPuzzleInput>) => setForm((f) => ({ ...f, ...changes }))
  const setTag = (publicId: string, changes: Partial<PuzzleTagInput>) =>
    setForm((f) => ({ ...f, tags: f.tags.map((t) => (t.publicId === publicId ? { ...t, ...changes } : t)) }))
  const addTag = (publicId: string) => {
    if (form.tags.some((t) => t.publicId === publicId)) return setMessage(`${publicId} is already here`)
    setMessage('')
    setForm((f) => ({ ...f, tags: [...f.tags, newTag(publicId)] }))
  }

  const run = async (action: () => Promise<unknown>) => {
    setBusy(true)
    setMessage('')
    try {
      await action()
    } catch (e) {
      setMessage((e as Error).message)
    }
    setBusy(false)
  }

  const getNew = () => run(async () => addTag((await adminApi.newClueTag()).publicId))

  const makeOwn = (ids: string[]) =>
    run(async () => {
      // They are new, so none is in the set already.
      const made = (await adminApi.createClueTags(ids)).tags
      setForm((f) => ({ ...f, tags: [...f.tags, ...made.map((t) => newTag(t.publicId))] }))
      setOwn('')
    })

  const addTyped = () => {
    const publicId = parseClueInput(typed)
    if (!publicId) return setMessage('Type a clue tag ID or its https://xmas.branam.us/c/ link')
    addTag(publicId)
    setTyped('')
  }

  const copy = (publicId: string) =>
    copyText(tagCopyText(clueUrl(publicId))).then(
      () => setMessage(`Copied ${publicId}`),
      () => setMessage('Could not copy: press and hold the link')
    )

  const save = (e: React.FormEvent) => {
    e.preventDefault()
    run(async () => {
      await adminApi.saveTagPuzzle(puzzle?.id ?? null, form)
      onDone()
    })
  }

  // As saved: what is on the paper does not change while the form is edited.
  const found = puzzle?.tags.find((t) => t.publicId === scanned)

  const remove = () => {
    if (!puzzle || !window.confirm(`Delete "${puzzle.name}"?\n\nIts messages and who opened it are lost. The tags stay, blank.`)) return
    run(async () => {
      await adminApi.deleteTagPuzzle(puzzle.id)
      onDone()
    })
  }

  return (
    <form className="p-4 flex flex-col gap-3 max-w-md mx-auto" onSubmit={save}>
      {found && (
        <p role="status" className="rounded-xl border-2 border-yellow-300 bg-gray-800 p-3 break-words">
          You scanned: <strong>{found.label || '(no label)'}{puzzle?.ordered && found.name ? ` (${found.name})` : ''}</strong>
          <span className="block font-mono text-sm text-gray-400">{found.publicId}</span>
        </p>
      )}
      <label>
        Your name for it (players never see this)
        <input className={input} required maxLength={100} value={form.name} onChange={(e) => set({ name: e.target.value })} />
      </label>
      <label>
        Launch time (Eastern)
        <input className={`${input} min-w-0 max-w-full box-border appearance-none`} type="datetime-local" required value={form.launchAt} onChange={(e) => set({ launchAt: e.target.value.slice(0, 16) })} />
      </label>
      <label>
        Opens after (optional)
        <select
          className={input}
          value={requirementKey(form.opensAfter)}
          onChange={(e) => {
            const found = options.find((o) => requirementKey(o) === e.target.value)
            set({ opensAfter: found ? { type: found.type, id: found.id } : null })
          }}
        >
          <option value="">Nothing: the launch time only</option>
          {options
            .filter((o) => !(o.type === 'tag' && o.id === puzzle?.id))
            .map((o) => (
              <option key={requirementKey(o)} value={requirementKey(o)}>{o.label}</option>
            ))}
        </select>
      </label>
      {puzzle?.opensAfterLost && <p role="alert" className="text-amber-300">{LOST}</p>}
      {puzzle && puzzle.players.length > 0 && (
        <section aria-label="Open for" className="rounded-xl bg-gray-800 p-3 text-sm">
          <h2 className="font-semibold">As saved, for each player</h2>
          {puzzle.opensAfterLabel && <p className="text-gray-400">Waits for {puzzle.opensAfterLabel}</p>}
          <ul>
            {puzzle.players.map((p) => (
              <li key={p.userId} className="flex justify-between gap-2">
                <span>{p.name}</span>
                <span className={p.open ? 'text-green-400' : 'text-amber-300'}>
                  {p.open ? 'Open' : p.waiting ? 'Closed: not solved yet' : 'Closed until launch'}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
      <label>
        Too-early message (optional)
        <textarea
          className={input}
          rows={2}
          maxLength={500}
          placeholder="You haven't unlocked this yet. Try again later."
          value={form.tooEarly ?? ''}
          onChange={(e) => set({ tooEarly: e.target.value || null })}
        />
      </label>

      <label className="flex items-center gap-2">
        <input type="checkbox" className="h-5 w-5" checked={form.ordered} onChange={(e) => set({ ordered: e.target.checked })} />
        Find them all, then put them in order
      </label>
      {form.ordered && (
        <p className="text-sm text-gray-400">
          The order below is the right one. Give each a name, and mark one as right: its message is what solving gives.
        </p>
      )}

      {form.tags.map((tag) => {
        const saved = puzzle?.tags.find((t) => t.publicId === tag.publicId)
        return (
          <fieldset key={tag.publicId} className={`rounded-xl border p-3 flex flex-col gap-2 ${tag.publicId === found?.publicId ? 'border-2 border-yellow-300' : 'border-gray-600'}`}>
            <legend className="px-1 font-mono">{tag.publicId}{saved?.written ? ' (written)' : ''}</legend>
            <div className="flex items-center gap-2">
              <span className="mr-auto min-w-0 break-all font-mono text-sm select-all">{clueUrl(tag.publicId)}</span>
              <button type="button" className="rounded-lg bg-gray-700 px-3 py-2" onClick={() => copy(tag.publicId)}>Copy</button>
            </div>
            <label>
              Your label (players never see this)
              <input className={input} maxLength={100} value={tag.label} onChange={(e) => setTag(tag.publicId, { label: e.target.value })} />
            </label>
            {form.ordered && (
              <label>
                Name players see
                <input className={input} maxLength={40} value={tag.name} onChange={(e) => setTag(tag.publicId, { name: e.target.value })} />
              </label>
            )}
            <label className="flex items-center gap-2">
              <input type="checkbox" className="h-5 w-5" checked={tag.correct} onChange={(e) => setTag(tag.publicId, { correct: e.target.checked })} />
              Right one (gives a clue)
            </label>
            <label>
              Message ({tag.correct ? 'ELF says it' : 'Rudy says it'})
              <textarea className={input} rows={3} maxLength={1000} value={tag.message} onChange={(e) => setTag(tag.publicId, { message: e.target.value })} />
            </label>
            {tag.correct && (
              <label>
                Players see it came from (blank: From a hidden clue)
                <input className={input} maxLength={100} placeholder="From a star on the tree" value={tag.from} onChange={(e) => setTag(tag.publicId, { from: e.target.value })} />
              </label>
            )}
            {tag.correct && (
              <label className="flex items-center gap-2">
                <input type="checkbox" className="h-5 w-5" checked={tag.used} onChange={(e) => setTag(tag.publicId, { used: e.target.checked })} />
                Clue used
              </label>
            )}
            {saved && saved.opens.length > 0 && (
              <details>
                <summary>Opened {saved.opens.length} {saved.opens.length === 1 ? 'time' : 'times'}</summary>
                <ul className="text-sm text-gray-300">
                  {saved.opens.map((o, i) => (
                    <li key={i}>{o.userName}, {OUTCOMES[o.outcome]}, {formatScanTime(o.openedAt)}</li>
                  ))}
                </ul>
              </details>
            )}
            <button type="button" className="self-start text-red-400 underline" onClick={() => set({ tags: form.tags.filter((t) => t.publicId !== tag.publicId) })}>
              Remove from this set
            </button>
          </fieldset>
        )
      })}

      <button type="button" className="py-3 rounded-xl bg-violet-600 font-semibold disabled:opacity-50" disabled={busy} onClick={getNew}>
        Get a new ID
      </button>
      <OwnIds value={own} busy={busy} onChange={setOwn} onMake={makeOwn} />
      <div className="flex gap-2">
        <input
          className="min-w-0 flex-1 rounded-lg bg-gray-900 border border-gray-600 px-3 py-2 font-mono"
          aria-label="Clue tag ID or link"
          placeholder="Or type or paste an ID"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== 'Enter') return
            e.preventDefault()
            addTyped()
          }}
        />
        <button type="button" className="rounded-lg bg-gray-700 px-4 py-2 disabled:opacity-50" disabled={!typed.trim()} onClick={addTyped}>
          Add
        </button>
      </div>
      {message && <p role="status" className="text-amber-300">{message}</p>}
      <button className="py-4 rounded-xl bg-green-700 text-xl font-bold disabled:opacity-50" disabled={busy}>Save</button>
      <button type="button" className="py-2 rounded-xl bg-gray-700" onClick={onDone}>Cancel</button>
      {puzzle && (
        <button type="button" className="py-2 rounded-xl border border-red-500 text-red-400 disabled:opacity-50" disabled={busy} onClick={remove}>
          Delete clue tag set
        </button>
      )}
    </form>
  )
}
