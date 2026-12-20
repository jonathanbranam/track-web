import HintsEditor from './HintsEditor'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { puzzleDay } from '../words/logic'
import FormToggle from './FormToggle'
import UsedToggle from './UsedToggle'
import { adminApi, type AdminWord, type AdminWords } from './api'

const input = 'w-full rounded-lg bg-gray-800 border border-gray-600 px-3 py-2'
const BLANK = { date: '', word: '', unlock: '', rudyLies: false }

// One password: where each player stands, and the admin's unlocks.
function WordCard({ word, today, onUsed, onEdit, onDelete, onUnlock }: {
  word: AdminWord
  today: string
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
        <strong>{puzzleDay(word.date)}</strong>
        <span className="font-mono uppercase">{word.word}</span>
      </div>
      <div className="text-sm text-gray-400 whitespace-pre-wrap break-words">
        {word.unlock ? `Unlocks: ${word.unlock}` : 'No unlock'}
        {word.rudyLies && '\nRudy lies'}
      </div>
      <ul className="text-sm">
        {word.players.map((p) => (
          <li key={p.userId}>
            {p.name}: {p.solved ? 'solved' : 'not solved'}, {p.guesses} guesses
            {p.hasClue && !p.solved && ', has clue'}
            {p.canPlay && word.date > today && ', opened early'}
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-2 text-sm">
        <select className="rounded-lg bg-gray-700 px-2 py-2" aria-label="Unlock for" value={who} onChange={(e) => setWho(e.target.value)}>
          <option value="family">Whole family</option>
          {word.players.map((p) => (
            <option key={p.userId} value={p.userId}>{p.name}</option>
          ))}
        </select>
        <button className="rounded-lg bg-violet-600 px-3 py-2" onClick={() => onUnlock(target, 'puzzle')}>Open password</button>
        <button className="rounded-lg bg-violet-600 px-3 py-2 disabled:opacity-50" disabled={!word.unlock} onClick={() => onUnlock(target, 'clue')}>
          Give clue
        </button>
      </div>
      <UsedToggle used={word.used} onToggle={onUsed} />
      <Link to={`/puzzles/${word.date}/try`} className="rounded-lg border border-gray-500 py-2 text-center text-sm font-semibold">Try it</Link>
      <div className="flex gap-3 text-sm">
        <button className="underline" onClick={onEdit}>Edit</button>
        <button className="underline text-red-400" onClick={onDelete}>Delete</button>
      </div>
    </div>
  )
}

/** The daily password game (Word Guess): words by date, unlocks and the extra accepted words. */
export default function PuzzlesPage() {
  const [data, setData] = useState<AdminWords>()
  const [form, setForm] = useState(BLANK)
  const [custom, setCustom] = useState('')
  const [message, setMessage] = useState('')
  const [open, setOpen] = useState(false)
  const [extraOpen, setExtraOpen] = useState(false)

  useEffect(() => {
    adminApi.words().then(
      (r) => {
        setData(r)
        setCustom(r.customWords.join('\n'))
      },
      (e: Error) => setMessage(e.message)
    )
  }, [])

  const run = async (action: () => Promise<AdminWords>, done: string) => {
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
    const { date, ...body } = form
    const existing = data?.words.find((w) => w.date === date)
    if (existing && !window.confirm(`Replace the password for ${puzzleDay(date)}?`)) return
    if (await run(() => adminApi.saveWord(date, body), `Saved ${puzzleDay(date)}`)) {
      setForm(BLANK)
      setOpen(false)
    }
  }

  if (!data) return <p className="p-4 text-gray-400">{message || 'Loading...'}</p>

  return (
    <div className="p-4 flex flex-col gap-3 max-w-md mx-auto">
      <h1 className="font-semibold">Passwords (Word Guess)</h1>
      {message && <p role="status" className="text-amber-300">{message}</p>}
      <FormToggle open={open} label="+ Add a password" onOpen={() => setOpen(true)} onClose={() => { setForm(BLANK); setOpen(false) }}>
      <form className="flex flex-col gap-2" onSubmit={save}>
        <label>
          Date
          <input className={`${input} min-w-0 max-w-full box-border appearance-none`} type="date" required value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
        </label>
        <label>
          Word (3 to 8 letters; 5 is usual)
          <input className={input} required pattern="[A-Za-z]{3,8}" autoCapitalize="none" autoCorrect="off" value={form.word} onChange={(e) => setForm({ ...form, word: e.target.value })} />
        </label>
        <label>
          Unlock shown on solving (optional)
          <textarea className={input} rows={3} maxLength={1000} value={form.unlock} onChange={(e) => setForm({ ...form, unlock: e.target.value })} />
        </label>
        <HintsEditor game="words" id={form.date} />
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={form.rudyLies} onChange={(e) => setForm({ ...form, rudyLies: e.target.checked })} />
          Rudy lies once on this day
        </label>
        <button className="py-2 rounded-lg bg-green-700 font-semibold">Save password</button>
      </form>
      </FormToggle>

      {data.words.length === 0 && <p className="text-gray-400">No passwords yet.</p>}
      {data.words.map((word) => (
        <WordCard
          key={word.date}
          word={word}
          today={data.today}
          onUsed={(used) => run(() => adminApi.setWordUsed(word.date, used), used ? 'Marked used' : 'Marked not used')}
          onEdit={() => {
            setForm({ date: word.date, word: word.word, unlock: word.unlock ?? '', rudyLies: word.rudyLies })
            setOpen(true)
          }}
          onDelete={() => {
            if (window.confirm(`Delete the password for ${puzzleDay(word.date)}, with everyone's guesses and unlocks?`)) {
              run(() => adminApi.deleteWord(word.date), 'Deleted')
            }
          }}
          onUnlock={(userId, what) => {
            const name = word.players.find((p) => p.userId === userId)?.name ?? 'the whole family'
            // There is no taking it back.
            if (window.confirm(`${what === 'clue' ? 'Give the clue' : 'Open the password'} for ${puzzleDay(word.date)} to ${name}?`)) {
              run(() => adminApi.unlockWord(word.date, userId, what), 'Unlocked')
            }
          }}
        />
      ))}

      <FormToggle open={extraOpen} label="Edit extra accepted words" onOpen={() => setExtraOpen(true)} onClose={() => setExtraOpen(false)}>
      <label>
        Extra words accepted as guesses (one per line, 3 to 8 letters)
        <textarea className={input} rows={5} autoCapitalize="none" autoCorrect="off" value={custom} onChange={(e) => setCustom(e.target.value)} />
      </label>
      <button
        className="py-2 rounded-lg bg-green-700 font-semibold"
        onClick={() => run(() => adminApi.saveCustomWords(custom.split(/[\s,]+/).filter(Boolean)), 'Extra words saved')}
      >
        Save extra words
      </button>
      </FormToggle>
      {message && <p className="text-amber-300">{message}</p>}
    </div>
  )
}
