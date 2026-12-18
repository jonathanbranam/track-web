import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { puzzleDay } from '../words/logic'
import { adminApi, type AdminSnowflake, type AdminSnowflakes } from './api'

const input = 'w-full rounded-lg bg-gray-800 border border-gray-600 px-3 py-2'
const BLANK = { date: '', letters: '', centre: '', words: '', unlock: '' }

function SnowCard({ puzzle, onEdit, onDelete }: { puzzle: AdminSnowflake; onEdit: () => void; onDelete: () => void }) {
  return (
    <div className="rounded-xl bg-gray-800 p-3 flex flex-col gap-2">
      <div className="flex justify-between gap-2">
        <strong>{puzzleDay(puzzle.date)}</strong>
        <span className="font-mono uppercase">{puzzle.letters} (centre {puzzle.centre})</span>
      </div>
      <div className="text-sm break-words">Clue words: <span className="uppercase">{puzzle.words.join(', ')}</span></div>
      <div className="text-sm text-gray-400 whitespace-pre-wrap break-words">
        {puzzle.unlock ? `Unlocks: ${puzzle.unlock}` : 'No unlock'}
        {`\n${puzzle.bonusCount} bonus words accepted`}
        {puzzle.blizzardWords.length
          ? `\nDictionary Blizzards: ${puzzle.blizzardWords.slice(0, 8).join(', ').toUpperCase()}`
          : '\nNo dictionary word uses all seven letters'}
      </div>
      <ul className="text-sm">
        {puzzle.players.map((p) => (
          <li key={p.userId}>
            {p.name}: {p.solved ? 'solved' : 'not solved'}, {p.found} of {puzzle.words.length} clue words, {p.bonus} bonus
            {p.hint && ', asked for the hint'}
          </li>
        ))}
      </ul>
      <Link to={`/snowflakes/${puzzle.date}/try`} className="rounded-lg border border-gray-500 py-2 text-center text-sm font-semibold">Try it</Link>
      <div className="flex gap-3 text-sm">
        <button className="underline" onClick={onEdit}>Edit</button>
        <button className="underline text-red-400" onClick={onDelete}>Delete</button>
      </div>
    </div>
  )
}

/** The Snowflake puzzles by date: enter them, try them and see who has what. */
export default function SnowflakesPage() {
  const [data, setData] = useState<AdminSnowflakes>()
  const [form, setForm] = useState(BLANK)
  const [message, setMessage] = useState('')

  useEffect(() => {
    adminApi.snowflakes().then(setData, (e: Error) => setMessage(e.message))
  }, [])

  const run = async (action: () => Promise<AdminSnowflakes>, done: string) => {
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

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    const { date, words, ...rest } = form
    const existing = data?.puzzles.find((p) => p.date === date)
    if (existing && !window.confirm(`Replace the puzzle for ${puzzleDay(date)}?`)) return
    const body = { ...rest, words: words.split(/[\s,]+/).filter(Boolean) }
    if (await run(() => adminApi.saveSnowflake(date, body), `Saved ${puzzleDay(date)}`)) setForm(BLANK)
  }

  if (!data) return <p className="p-4 text-gray-400">{message || 'Loading...'}</p>

  return (
    <div className="p-4 flex flex-col gap-3 max-w-md mx-auto">
      <h1 className="font-semibold">Snowflake</h1>
      <form className="flex flex-col gap-2" onSubmit={save}>
        <label>
          Date
          <input className={input} type="date" required value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
        </label>
        <label>
          Seven different letters (centre included)
          <input className={input} required pattern="[A-Za-z]{7}" autoCapitalize="none" autoCorrect="off" value={form.letters} onChange={(e) => setForm({ ...form, letters: e.target.value })} />
        </label>
        <label>
          Centre letter
          <input className={input} required pattern="[A-Za-z]" maxLength={1} autoCapitalize="none" autoCorrect="off" value={form.centre} onChange={(e) => setForm({ ...form, centre: e.target.value })} />
        </label>
        <label>
          Clue words (one per line, 4 letters or more)
          <textarea className={input} rows={5} required autoCapitalize="none" autoCorrect="off" value={form.words} onChange={(e) => setForm({ ...form, words: e.target.value })} />
        </label>
        <label>
          Unlock shown on solving (optional)
          <textarea className={input} rows={3} maxLength={1000} value={form.unlock} onChange={(e) => setForm({ ...form, unlock: e.target.value })} />
        </label>
        <button className="py-2 rounded-lg bg-green-700 font-semibold">Save puzzle</button>
      </form>
      {message && <p role="status" className="text-amber-300">{message}</p>}

      {data.puzzles.length === 0 && <p className="text-gray-400">No puzzles yet.</p>}
      {data.puzzles.map((puzzle) => (
        <SnowCard
          key={puzzle.date}
          puzzle={puzzle}
          onEdit={() => {
            const { date, letters, centre, words, unlock } = puzzle
            setForm({ date, letters, centre, words: words.join('\n'), unlock: unlock ?? '' })
            document.querySelector('form')?.scrollIntoView()
          }}
          onDelete={() => {
            if (window.confirm(`Delete the puzzle for ${puzzleDay(puzzle.date)}, with everyone's words?`)) {
              run(() => adminApi.deleteSnowflake(puzzle.date), 'Deleted')
            }
          }}
        />
      ))}
    </div>
  )
}
