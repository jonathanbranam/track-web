import HintsEditor from './HintsEditor'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { puzzleDay } from '../words/logic'
import FormToggle from './FormToggle'
import UsedToggle from './UsedToggle'
import { adminApi, type AdminConnections, type AdminConnPuzzle } from './api'

const input = 'w-full rounded-lg bg-gray-800 border border-gray-600 px-3 py-2'
const LEVELS = ['Yellow (easiest)', 'Green', 'Blue', 'Purple (hardest)']
const blank = () => ({
  id: null as number | null,
  releaseDate: '',
  needsStart: false,
  unlock: '',
  retryMinutes: 0,
  groups: LEVELS.map(() => ({ name: '', words: ['', '', '', ''] })),
  /** The broken tile's place among the 16, so it stays put while the word is retyped. */
  brokenAt: null as number | null,
})

function PuzzleCard({ puzzle, onUsed, onEdit, onDelete, onUnlock }: {
  puzzle: AdminConnPuzzle
  onUsed: (used: boolean) => void
  onEdit: () => void
  onDelete: () => void
  onUnlock: (userId: number | 'family', what: 'puzzle' | 'clue') => void
}) {
  const [who, setWho] = useState('family')
  const target = who === 'family' ? 'family' : Number(who)

  return (
    <div className="rounded-xl bg-gray-800 p-3 flex flex-col gap-2">
      <div className="flex justify-between gap-2">
        <strong>Grid {puzzle.id}</strong>
        <span>{puzzleDay(puzzle.releaseDate)}{puzzle.needsStart && ', after start'}</span>
      </div>
      <ul className="text-sm text-gray-400 break-words">
        {puzzle.groups.map((g, i) => (
          <li key={i}>{g.name}: {g.words.join(', ')}</li>
        ))}
      </ul>
      <div className="text-sm text-gray-400 whitespace-pre-wrap break-words">
        {puzzle.unlock ? `Unlocks: ${puzzle.unlock}` : 'No unlock'}
        {`\nWait after 4 mistakes: ${puzzle.retryMinutes} min`}
        {puzzle.brokenWord && `\nBroken tile: ${puzzle.brokenWord}`}
      </div>
      <ul className="text-sm">
        {puzzle.players.map((p) => (
          <li key={p.userId}>
            {p.name}: {p.solved ? 'solved' : 'not solved'}, {p.tries} attempts, {p.guesses} guesses, {p.mistakes} mistakes
            {p.hasClue && !p.solved && ', has clue'}
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-2 text-sm">
        <select className="rounded-lg bg-gray-700 px-2 py-2" aria-label="Unlock for" value={who} onChange={(e) => setWho(e.target.value)}>
          <option value="family">Whole family</option>
          {puzzle.players.map((p) => (
            <option key={p.userId} value={p.userId}>{p.name}</option>
          ))}
        </select>
        <button className="rounded-lg bg-violet-600 px-3 py-2" onClick={() => onUnlock(target, 'puzzle')}>Open grid</button>
        <button className="rounded-lg bg-violet-600 px-3 py-2 disabled:opacity-50" disabled={!puzzle.unlock} onClick={() => onUnlock(target, 'clue')}>
          Give clue
        </button>
      </div>
      <UsedToggle used={puzzle.used} onToggle={onUsed} />
      <Link to={`/groups/${puzzle.id}/try`} className="rounded-lg border border-gray-500 py-2 text-center text-sm font-semibold">Try it</Link>
      <div className="flex gap-3 text-sm">
        <button className="underline" onClick={onEdit}>Edit</button>
        <button className="underline text-red-400" onClick={onDelete}>Delete</button>
      </div>
    </div>
  )
}

/** The Connections grids: enter them, see each player's attempts and unlock. */
export default function ConnectionsPage() {
  const [data, setData] = useState<AdminConnections>()
  const [form, setForm] = useState(blank)
  const [message, setMessage] = useState('')
  const [open, setOpen] = useState(false)

  useEffect(() => {
    adminApi.connections().then(setData, (e: Error) => setMessage(e.message))
  }, [])

  const run = async (action: () => Promise<AdminConnections>, done: string) => {
    setMessage('')
    try {
      setData(await action())
      setMessage(done)
      return true
    } catch (err) {
      setMessage((err as Error).message)
      return false
    }
  }

  const setGroup = (i: number, change: Partial<{ name: string; words: string[] }>) =>
    setForm((f) => ({ ...f, groups: f.groups.map((g, n) => (n === i ? { ...g, ...change } : g)) }))

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    const { id, brokenAt, ...rest } = form
    const brokenWord = brokenAt === null ? null : form.groups.flatMap((g) => g.words)[brokenAt]
    const body = { ...rest, brokenWord }
    if (await run(() => adminApi.saveConnection(id, body), 'Saved')) {
      setForm(blank())
      setOpen(false)
    }
  }

  if (!data) return <p className="p-4 text-gray-400">{message || 'Loading...'}</p>

  return (
    <div className="p-4 flex flex-col gap-3 max-w-md mx-auto">
      <h1 className="font-semibold">Connections</h1>
      {message && <p role="status" className="text-amber-300">{message}</p>}
      <FormToggle open={open} label="+ Add a grid" onOpen={() => setOpen(true)} onClose={() => { setForm(blank()); setOpen(false) }}>
      <form className="flex flex-col gap-2" onSubmit={save}>
        <h2>{form.id === null ? 'New grid' : `Editing grid ${form.id}`}</h2>
        {form.groups.map((group, i) => (
          <fieldset key={i} className="rounded-lg border border-gray-700 p-2 flex flex-col gap-1">
            <legend className="text-sm text-gray-400">{LEVELS[i]}</legend>
            <input className={input} required maxLength={60} placeholder="What connects them" aria-label={`Group ${i + 1} name`} value={group.name} onChange={(e) => setGroup(i, { name: e.target.value })} />
            <div className="grid grid-cols-2 gap-1">
              {group.words.map((word, w) => (
                <input
                  key={w}
                  className={`${input} min-w-0`}
                  required
                  maxLength={20}
                  placeholder={`Word ${w + 1}`}
                  aria-label={`Group ${i + 1} word ${w + 1}`}
                  value={word}
                  onChange={(e) => setGroup(i, { words: group.words.map((old, n) => (n === w ? e.target.value : old)) })}
                />
              ))}
            </div>
          </fieldset>
        ))}
        <label>
          Broken tile (optional): shows static, its word stays hidden until its group is found
          <select
            className={input}
            value={form.brokenAt ?? ''}
            onChange={(e) => setForm({ ...form, brokenAt: e.target.value === '' ? null : Number(e.target.value) })}
          >
            <option value="">None</option>
            {form.groups.flatMap((g) => g.words).map((word, i) => (
              <option key={i} value={i}>{word || `Group ${Math.floor(i / 4) + 1} word ${(i % 4) + 1}`}</option>
            ))}
          </select>
        </label>
        <label>
          Release date (from 6 AM Eastern)
          <input className={`${input} min-w-0 max-w-full box-border appearance-none`} type="date" required value={form.releaseDate} onChange={(e) => setForm({ ...form, releaseDate: e.target.value })} />
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={form.needsStart} onChange={(e) => setForm({ ...form, needsStart: e.target.checked })} />
          Also waits for the game to start
        </label>
        <label>
          Unlock shown on solving (optional)
          <textarea className={input} rows={3} maxLength={1000} value={form.unlock} onChange={(e) => setForm({ ...form, unlock: e.target.value })} />
        </label>
        <HintsEditor game="connections" id={form.id} />
        <label>
          Minutes to wait after 4 mistakes
          <input className={input} type="number" min={0} max={1440} required value={form.retryMinutes} onChange={(e) => setForm({ ...form, retryMinutes: Number(e.target.value) })} />
        </label>
        <button className="py-2 rounded-lg bg-green-700 font-semibold">Save grid</button>
        {form.id !== null && (
          <button type="button" className="underline text-sm" onClick={() => setForm(blank())}>Cancel edit</button>
        )}
      </form>
      </FormToggle>

      {data.puzzles.length === 0 && <p className="text-gray-400">No grids yet.</p>}
      {data.puzzles.map((puzzle) => (
        <PuzzleCard
          key={puzzle.id}
          puzzle={puzzle}
          onUsed={(used) => run(() => adminApi.setConnectionUsed(puzzle.id, used), used ? 'Marked used' : 'Marked not used')}
          onEdit={() => {
            const { id, releaseDate, needsStart, unlock, retryMinutes, groups, brokenWord } = puzzle
            const at = brokenWord === null ? -1 : groups.flatMap((g) => g.words).indexOf(brokenWord)
            setForm({ id, releaseDate, needsStart, unlock: unlock ?? '', retryMinutes, groups, brokenAt: at < 0 ? null : at })
            setOpen(true)
          }}
          onDelete={() => {
            if (window.confirm(`Delete grid ${puzzle.id}, with everyone's guesses and unlocks?`)) {
              run(() => adminApi.deleteConnection(puzzle.id), 'Deleted')
            }
          }}
          onUnlock={(userId, what) => {
            const name = puzzle.players.find((p) => p.userId === userId)?.name ?? 'the whole family'
            // There is no taking it back.
            if (window.confirm(`${what === 'clue' ? 'Give the clue' : 'Open the grid'} of grid ${puzzle.id} to ${name}?`)) {
              run(() => adminApi.unlockConnection(puzzle.id, userId, what), 'Unlocked')
            }
          }}
        />
      ))}
    </div>
  )
}
