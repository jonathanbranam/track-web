import HintsEditor from './HintsEditor'
import FormToggle from './FormToggle'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { puzzleDay } from '../words/logic'
import { adminApi, type AdminSnowflake, type AdminSnowflakes } from './api'

const input = 'w-full rounded-lg bg-gray-800 border border-gray-600 px-3 py-2'
/** The goal offered for a puzzle with no bonus words. Change it here; each puzzle keeps its own. */
const DEFAULT_GOAL = 50
const BLANK = { date: '', letters: '', centre: '', words: '', clues: [] as string[], goal: String(DEFAULT_GOAL), unlock: '' }

function SnowCard({ puzzle, onEdit, onDelete }: { puzzle: AdminSnowflake; onEdit: () => void; onDelete: () => void }) {
  return (
    <div className="rounded-xl bg-gray-800 p-3 flex flex-col gap-2">
      <div className="flex justify-between gap-2">
        <strong>{puzzleDay(puzzle.date)}</strong>
        <span className="font-mono uppercase">{puzzle.letters} (center {puzzle.centre})</span>
      </div>
      {puzzle.words.length > 0 ? (
        <div className="text-sm break-words">Bonus words: <span className="uppercase">{puzzle.words.map((w) => (puzzle.clues.includes(w) ? `${w} (clue)` : w)).join(', ')}</span></div>
      ) : (
        <div className="text-sm">No bonus words. Goal: {puzzle.goal} points (all words are worth {puzzle.points})</div>
      )}
      <div className="text-sm text-gray-400 whitespace-pre-wrap break-words">
        {puzzle.unlock ? `Unlocks: ${puzzle.unlock}` : 'No unlock'}
        {`\n${puzzle.regularCount} regular words accepted`}
        {puzzle.blizzardWords.length
          ? `\nDictionary Blizzards: ${puzzle.blizzardWords.slice(0, 8).join(', ').toUpperCase()}`
          : '\nNo dictionary word uses all seven letters'}
      </div>
      <ul className="text-sm">
        {puzzle.players.map((p) => (
          <li key={p.userId}>
            {p.name}: {p.solved ? 'solved' : 'not solved'},{' '}
            {puzzle.words.length > 0
              ? `${p.found} of ${puzzle.words.length} bonus words, ${p.regular} regular`
              : `${p.score} of ${puzzle.goal} points, ${p.regular} words`}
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
  const [points, setPoints] = useState<number>()
  const [open, setOpen] = useState(false)
  const wordList = form.words.toLowerCase().split(/[\s,]+/).filter(Boolean)
  const needsGoal = wordList.length === 0

  useEffect(() => {
    adminApi.snowflakes().then(setData, (e: Error) => setMessage(e.message))
  }, [])

  // What the words are worth, once the letters are complete.
  useEffect(() => {
    setPoints(undefined)
    const letters = form.letters.toLowerCase()
    const centre = form.centre.toLowerCase()
    const complete = /^[a-z]{7}$/.test(letters) && new Set(letters).size === 7 && centre.length === 1 && letters.includes(centre)
    if (!needsGoal || !complete) return
    let stale = false
    adminApi.snowflakePoints(letters, centre).then((r) => !stale && setPoints(r.points), () => {})
    return () => {
      stale = true
    }
  }, [form.letters, form.centre, needsGoal])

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
    const { date, words, goal, ...rest } = form
    const existing = data?.puzzles.find((p) => p.date === date)
    if (existing && !window.confirm(`Replace the Snowflake for ${puzzleDay(date)}?`)) return
    const clues = rest.clues.filter((w) => wordList.includes(w))
    const body = { ...rest, words: wordList, clues, goal: needsGoal ? Number(goal) : null }
    if (await run(() => adminApi.saveSnowflake(date, body), `Saved ${puzzleDay(date)}`)) {
      setForm(BLANK)
      setOpen(false)
    }
  }

  if (!data) return <p className="p-4 text-gray-400">{message || 'Loading...'}</p>

  return (
    <div className="p-4 flex flex-col gap-3 max-w-md mx-auto">
      <h1 className="font-semibold">Snowflake</h1>
      <FormToggle open={open} label="+ Add a Snowflake" onOpen={() => setOpen(true)} onClose={() => { setForm(BLANK); setOpen(false) }}>
      <form className="flex flex-col gap-2" onSubmit={save}>
        <label>
          Date
          <input className={`${input} min-w-0 max-w-full box-border appearance-none`} type="date" required value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
        </label>
        <label>
          Seven different letters (center included)
          <input className={input} required pattern="[A-Za-z]{7}" autoCapitalize="none" autoCorrect="off" value={form.letters} onChange={(e) => setForm({ ...form, letters: e.target.value })} />
        </label>
        <label>
          Center letter
          <input className={input} required pattern="[A-Za-z]" maxLength={1} autoCapitalize="none" autoCorrect="off" value={form.centre} onChange={(e) => setForm({ ...form, centre: e.target.value })} />
        </label>
        <label>
          Bonus words (one per line, 4 letters or more; leave empty for a points goal)
          <textarea className={input} rows={5} autoCapitalize="none" autoCorrect="off" value={form.words} onChange={(e) => setForm({ ...form, words: e.target.value })} />
        </label>
        {!needsGoal && (
          <fieldset className="flex flex-col gap-1">
            <legend>Which of them are clue words?</legend>
            {[...new Set(wordList)].map((word) => (
              <label key={word} className="flex items-center gap-2 py-1">
                <input
                  type="checkbox"
                  className="w-5 h-5"
                  checked={form.clues.includes(word)}
                  onChange={(e) =>
                    setForm({ ...form, clues: e.target.checked ? [...form.clues, word] : form.clues.filter((w) => w !== word) })
                  }
                />
                <span className="uppercase break-all">{word}</span>
              </label>
            ))}
          </fieldset>
        )}
        {needsGoal && (
          <label>
            Points goal (finishes the day's Snowflake)
            <input className={input} type="number" required min={1} max={10000} value={form.goal} onChange={(e) => setForm({ ...form, goal: e.target.value })} />
            {points === undefined ? (
              <span className="block text-sm text-gray-400">Enter the letters to see what all the words are worth.</span>
            ) : (
              <span className={`block text-sm ${Number(form.goal) > points ? 'text-red-400' : 'text-gray-400'}`}>
                All the words are worth {points} points{Number(form.goal) > points && ': this goal cannot be reached'}
              </span>
            )}
          </label>
        )}
        <label>
          Unlock shown on solving (optional)
          <textarea className={input} rows={3} maxLength={1000} value={form.unlock} onChange={(e) => setForm({ ...form, unlock: e.target.value })} />
        </label>
        <HintsEditor game="snowflakes" id={form.date} />
        <button className="py-2 rounded-lg bg-green-700 font-semibold">Save Snowflake</button>
      </form>
      </FormToggle>
      {message && <p role="status" className="text-amber-300">{message}</p>}

      {data.puzzles.length === 0 && <p className="text-gray-400">No Snowflakes yet.</p>}
      {data.puzzles.map((puzzle) => (
        <SnowCard
          key={puzzle.date}
          puzzle={puzzle}
          onEdit={() => {
            const { date, letters, centre, words, clues, goal, unlock } = puzzle
            setForm({ date, letters, centre, words: words.join('\n'), clues, goal: String(goal ?? DEFAULT_GOAL), unlock: unlock ?? '' })
            setOpen(true)
          }}
          onDelete={() => {
            if (window.confirm(`Delete the Snowflake for ${puzzleDay(puzzle.date)}, with everyone's words?`)) {
              run(() => adminApi.deleteSnowflake(puzzle.date), 'Deleted')
            }
          }}
        />
      ))}
    </div>
  )
}
