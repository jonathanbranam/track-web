import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import FormToggle from './FormToggle'
import UsedToggle from './UsedToggle'
import { adminApi, type AdminClue, type AdminGame, type ClueInput, type GameSettings } from './api'

const input = 'w-full rounded-lg bg-gray-800 border border-gray-600 px-3 py-2'
const button = 'rounded-lg bg-violet-600 px-3 py-2 disabled:opacity-50'

const KINDS: Record<AdminClue['kind'], string> = {
  gift: 'Clue present',
  place: 'Place tag',
  step: 'Typed answer',
  timed: 'Time unlock',
}

const BLANK: ClueInput = {
  kind: 'gift',
  label: '',
  text: '',
  prompt: '',
  answers: [],
  releaseAt: null,
  answerFrom: null,
  needsStart: false,
  requiresId: null,
  boxId: '',
  tagId: '',
  opensBoxId: '',
  texts: [],
}

const toForm = (c: AdminClue): ClueInput => ({
  kind: c.kind,
  label: c.label,
  text: c.text ?? '',
  prompt: c.prompt ?? '',
  answers: c.answers,
  releaseAt: c.releaseAt,
  answerFrom: c.answerFrom,
  needsStart: c.needsStart,
  requiresId: c.requiresId,
  boxId: c.boxId ?? '',
  tagId: c.publicId ?? '',
  opensBoxId: c.opensBoxId ?? '',
  texts: c.texts,
  // A deleted puzzle is left out, so an edit does not open the step.
  opensAfter: c.opensAfterLost ? undefined : c.opensAfter,
})

// Ids of different types collide, so a choice is its type and id.
const requirementKey = (r: ClueInput['opensAfter']) => (r ? `${r.type}:${r.id}` : '')

const LOST = 'The puzzle this one waited for was deleted. It stays closed.'

function ClueForm({ game, lost, form, setForm, onSave, onCancel }: {
  game: AdminGame
  /** The clue being edited waited for a puzzle since deleted. */
  lost: boolean
  form: ClueInput
  setForm: (form: ClueInput) => void
  onSave: () => void
  onCancel: () => void
}) {
  const set = (changes: Partial<ClueInput>) => setForm({ ...form, ...changes })
  const textFor = (userId: number) => form.texts.find((t) => t.userId === userId)?.text ?? ''
  const setTextFor = (userId: number, text: string) =>
    set({ texts: [...form.texts.filter((t) => t.userId !== userId), { userId, text }] })

  return (
    <form
      className="flex flex-col gap-2 rounded-xl border border-gray-600 p-3"
      onSubmit={(e) => {
        e.preventDefault()
        onSave()
      }}
    >
      <label>
        Kind
        <select className={input} value={form.kind} onChange={(e) => {
          const kind = e.target.value as ClueInput['kind']
          // A present's clue can't wait for a daily game.
          const daily = kind === 'gift' && form.opensAfter && form.opensAfter.type !== 'mystery'
          set({ kind, ...(daily && { opensAfter: null }) })
        }}>
          {/* New place clues are clue tags; an old one keeps its kind. */}
          {Object.entries(KINDS).filter(([kind]) => kind !== 'place' || form.kind === 'place').map(([kind, name]) => <option key={kind} value={kind}>{name}</option>)}
        </select>
      </label>
      <label>
        Your name for it (players never see this)
        <input className={input} required maxLength={100} value={form.label} onChange={(e) => set({ label: e.target.value })} />
      </label>
      {form.kind === 'gift' && (
        <label>
          Box ID of the present holding the clue
          <input className={input} required autoCapitalize="characters" autoCorrect="off" value={form.boxId} onChange={(e) => set({ boxId: e.target.value })} />
        </label>
      )}
      {form.kind === 'place' && (
        <label>
          Tag ID or URL
          <input className={input} autoCapitalize="none" autoCorrect="off" value={form.tagId} onChange={(e) => set({ tagId: e.target.value })} />
        </label>
      )}
      {form.kind === 'step' && (
        <>
          <label>
            Question players see
            <textarea className={input} rows={2} maxLength={500} value={form.prompt} onChange={(e) => set({ prompt: e.target.value })} />
          </label>
          <label>
            Right answers, one per line. Solvers are shown only the first. (Case, spaces and punctuation ignored; for the piano, note letters like E D C#)
            <textarea className={input} required rows={3} autoCapitalize="none" autoCorrect="off" value={form.answers.join('\n')} onChange={(e) => set({ answers: e.target.value.split('\n') })} />
          </label>
          <label>
            Takes answers from (Eastern, optional)
            <input
              className={`${input} min-w-0 max-w-full box-border appearance-none`}
              type="datetime-local"
              value={form.answerFrom ?? ''}
              onChange={(e) => set({ answerFrom: e.target.value.slice(0, 16) || null })}
            />
          </label>
          <label>
            Only after the player has unlocked
            <select className={input} value={form.requiresId ?? ''} onChange={(e) => set({ requiresId: e.target.value ? Number(e.target.value) : null })}>
              <option value="">(nothing needed)</option>
              {game.clues.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
            </select>
          </label>
        </>
      )}
      {(form.kind === 'step' || form.kind === 'gift') && (
        <label>
          Only after the player has solved
          <select
            className={input}
            value={form.opensAfter === undefined ? 'keep' : requirementKey(form.opensAfter)}
            onChange={(e) => {
              const found = game.opensAfterOptions.find((o) => requirementKey(o) === e.target.value)
              set({ opensAfter: e.target.value === 'keep' ? undefined : found ? { type: found.type, id: found.id, everyone: form.opensAfter?.everyone } : null })
            }}
          >
            {lost && <option value="keep">(deleted puzzle: stays closed)</option>}
            <option value="">(no puzzle needed)</option>
            {game.opensAfterOptions
              .filter((o) => form.kind === 'step' || o.type === 'mystery')
              .map((o) => <option key={requirementKey(o)} value={requirementKey(o)}>{o.label}</option>)}
          </select>
        </label>
      )}
      {form.kind === 'gift' && form.opensAfter && (
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={!!form.opensAfter.everyone} onChange={(e) => set({ opensAfter: { ...form.opensAfter!, everyone: e.target.checked } })} />
          Wait until every player has solved it
        </label>
      )}
      <label>
        {form.kind === 'timed' ? 'Unlocks at (Eastern)' : 'Not before (Eastern, optional)'}
        <input
          className={`${input} min-w-0 max-w-full box-border appearance-none`}
          type="datetime-local"
          required={form.kind === 'timed'}
          value={form.releaseAt ?? ''}
          onChange={(e) => set({ releaseAt: e.target.value.slice(0, 16) || null })}
        />
      </label>
      <label className="flex items-center gap-2">
        <input type="checkbox" checked={form.needsStart} onChange={(e) => set({ needsStart: e.target.checked })} />
        Waits for the hunt to start
      </label>
      <label>
        Clue shown when unlocked
        <textarea className={input} rows={3} maxLength={1000} placeholder="[Clue to come]" value={form.text} onChange={(e) => set({ text: e.target.value })} />
      </label>
      <details>
        <summary>A different clue per player ({form.texts.filter((t) => t.text).length})</summary>
        {game.players.map((p) => (
          <label key={p.userId} className="block mt-2">
            {p.name}
            <textarea className={input} rows={2} maxLength={1000} value={textFor(p.userId)} onChange={(e) => setTextFor(p.userId, e.target.value)} />
          </label>
        ))}
      </details>
      <label>
        Says this box may be opened (box ID, optional)
        <input className={input} autoCapitalize="characters" autoCorrect="off" value={form.opensBoxId} onChange={(e) => set({ opensBoxId: e.target.value })} />
      </label>
      <button className="py-2 rounded-lg bg-green-700 font-semibold">Save</button>
      <button type="button" className="py-2 rounded-lg bg-gray-700" onClick={onCancel}>Cancel</button>
    </form>
  )
}

function ClueCard({ clue, onUsed, onEdit, onDelete, onUnlock }: {
  clue: AdminClue
  onUsed: (used: boolean) => void
  onEdit: () => void
  onDelete: () => void
  onUnlock: (userId: number | 'family') => void
}) {
  const [who, setWho] = useState('family')
  return (
    <div className="rounded-xl bg-gray-800 p-3 flex flex-col gap-2">
      <div className="flex justify-between gap-2">
        <strong>{clue.label}</strong>
        <span className="text-sm text-gray-400">{KINDS[clue.kind]}</span>
      </div>
      <div className="text-sm text-gray-400 break-words">
        {clue.boxId && <div>In box {clue.boxId}</div>}
        {clue.kind === 'place' && <div className={clue.publicId ? '' : 'text-amber-300'}>{clue.publicId ? `Tag ${clue.publicId}` : 'No tag yet'}</div>}
        {clue.answer && <div>Answer: {clue.answer}</div>}
        {clue.answers.length > 1 && <div>Also right: {clue.answers.slice(1).join(', ')}</div>}
        {clue.releaseAt && <div>Not before {clue.releaseAt.replace('T', ' ')}</div>}
        {clue.answerFrom && <div>Takes answers from {clue.answerFrom.replace('T', ' ')}</div>}
        {clue.needsStart && <div>Waits for the hunt to start</div>}
        {clue.opensAfterLabel && <div>Opens after {clue.opensAfterLabel}{clue.opensAfter?.everyone && ', once every player has solved it'}</div>}
        {!!clue.missing?.length && <div className="text-amber-300">Still missing: {clue.missing.map((p) => p.name).join(', ')}</div>}
        {clue.opensAfterLost && <div className="text-amber-300">{LOST}</div>}
        {clue.opensBoxId && (
          <div className={clue.opensPaper ? '' : 'text-amber-300'}>
            Opens box {clue.opensBoxId} ({clue.opensPaper ? `${clue.opensPaper} paper` : 'no paper set, so players are not told'})
          </div>
        )}
      </div>
      <ul className="text-sm">
        {clue.status.map((p) => (
          <li key={p.userId}>
            {p.name}:{' '}
            {p.unlocked ? 'unlocked' : clue.missing && !clue.missing.some((m) => m.userId === p.userId) ? 'solved, waiting for the others' : p.waiting ? 'waiting for the puzzle' : p.open && clue.opensAfter ? 'open to answer' : 'locked'}
            {clue.kind === 'step' && `, ${p.attempts} attempts`}
          </li>
        ))}
      </ul>
      <div className="flex gap-2 text-sm">
        <select className="rounded-lg bg-gray-700 px-2 py-2" aria-label="Unlock for" value={who} onChange={(e) => setWho(e.target.value)}>
          <option value="family">Whole family</option>
          {clue.status.map((p) => <option key={p.userId} value={p.userId}>{p.name}</option>)}
        </select>
        <button className={button} onClick={() => onUnlock(who === 'family' ? 'family' : Number(who))}>Unlock</button>
      </div>
      <UsedToggle used={clue.used} onToggle={onUsed} />
      <div className="flex gap-3 text-sm">
        <button className="underline" onClick={onEdit}>Edit</button>
        {clue.kind === 'step' && <Link className="underline" to={`/answers?clueId=${clue.id}`}>Typed answers</Link>}
        <button className="underline text-red-400" onClick={onDelete}>Delete</button>
      </div>
    </div>
  )
}

/** The game engine: clues, unlocks, the box-ID failsafe and its settings. */
export default function CluesPage() {
  // `?box=` comes from a gift's page.
  const [params] = useSearchParams()
  const [game, setGame] = useState<AdminGame>()
  const [settings, setSettings] = useState<GameSettings>()
  // The clue being edited; id null is a new one.
  const [editing, setEditing] = useState<{ id: number | null; form: ClueInput } | null>(null)
  const [boxId, setBoxId] = useState('')
  const [message, setMessage] = useState('')
  const [settingsOpen, setSettingsOpen] = useState(false)

  useEffect(() => {
    adminApi.game().then(
      (r) => {
        setGame(r)
        setSettings(r.settings)
        const box = params.get('box')
        if (!box) return
        const clue = r.clues.find((c) => c.boxId === box)
        setEditing(clue ? { id: clue.id, form: toForm(clue) } : { id: null, form: { ...BLANK, boxId: box } })
      },
      (e: Error) => setMessage(e.message)
    )
  }, [])

  const run = async (action: () => Promise<AdminGame>, done: string) => {
    setMessage('')
    try {
      setGame(await action())
      setMessage(done)
      return true
    } catch (err) {
      setMessage((err as Error).message)
      return false
    }
  }

  const failsafe = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!window.confirm(`Count box ${boxId.toUpperCase()} as found and unlock its clue for everybody?`)) return
    setMessage('')
    try {
      const result = await adminApi.failsafe(boxId)
      setGame(result)
      setMessage(result.unlockedClue ? `Unlocked "${result.unlockedClue}" for everybody` : 'Counted as found; it holds no clue')
      setBoxId('')
    } catch (err) {
      setMessage((err as Error).message)
    }
  }

  if (!game || !settings) return <p className="p-4 text-gray-400">{message || 'Loading...'}</p>
  const { progress } = game

  return (
    <div className="p-4 flex flex-col gap-3 max-w-md mx-auto">
      <h1 className="font-semibold">Clues</h1>
      <p className="text-gray-400">
        {progress.found} of {progress.total} presents found ({progress.percent}%). The hunt {progress.started ? 'has started' : 'has not started'}.
      </p>
      {message && <p role="status" className="text-amber-300">{message}</p>}

      <form className="flex gap-2" onSubmit={failsafe}>
        <input className={input} required aria-label="Box ID of a failed tag" placeholder="Tag failed? Box ID" autoCapitalize="characters" autoCorrect="off" value={boxId} onChange={(e) => setBoxId(e.target.value)} />
        <button className={button}>Unlock</button>
      </form>

      {editing ? (
        <ClueForm
          game={game}
          lost={!!game.clues.find((c) => c.id === editing.id)?.opensAfterLost}
          form={editing.form}
          setForm={(form) => setEditing({ ...editing, form })}
          onSave={async () => {
            if (await run(() => adminApi.saveClue(editing.id, { ...editing.form, requiresId: editing.form.kind === 'step' ? editing.form.requiresId : null, opensAfter: editing.form.kind === 'step' && editing.form.opensAfter ? { type: editing.form.opensAfter.type, id: editing.form.opensAfter.id } : editing.form.opensAfter }), 'Saved')) setEditing(null)
          }}
          onCancel={() => setEditing(null)}
        />
      ) : (
        <button className="py-2 rounded-lg bg-green-700 font-semibold" onClick={() => setEditing({ id: null, form: BLANK })}>
          + Add a clue
        </button>
      )}

      {game.clues.length === 0 && <p className="text-gray-400">No clues yet.</p>}
      {game.clues.map((clue) => (
        <ClueCard
          key={clue.id}
          clue={clue}
          onUsed={(used) => run(() => adminApi.setClueUsed(clue.id, used), used ? 'Marked used' : 'Marked not used')}
          onEdit={() => {
            setEditing({ id: clue.id, form: toForm(clue) })
            window.document.querySelector('h1')?.scrollIntoView()
          }}
          onDelete={() => {
            if (window.confirm(`Delete "${clue.label}", with its finds and attempts?`)) run(() => adminApi.deleteClue(clue.id), 'Deleted')
          }}
          onUnlock={(userId) => {
            const name = clue.status.find((p) => p.userId === userId)?.name ?? 'the whole family'
            // There is no taking it back.
            if (window.confirm(`Unlock "${clue.label}" for ${name}?`)) run(() => adminApi.unlockClue(clue.id, userId), 'Unlocked')
          }}
        />
      ))}

      <FormToggle open={settingsOpen} label="Edit the hunt settings" onOpen={() => setSettingsOpen(true)} onClose={() => setSettingsOpen(false)}>
      <form
        className="flex flex-col gap-2 rounded-xl border border-gray-700 p-3"
        onSubmit={(e) => {
          e.preventDefault()
          run(() => adminApi.saveGameSettings(settings), 'Settings saved').then((ok) => ok && setSettingsOpen(false))
        }}
      >
        <h2 className="font-semibold">Settings</h2>
        <label>
          The hunt starts when this percent of presents is found
          <input className={input} type="number" min={0} max={100} required value={settings.startPercent} onChange={(e) => setSettings({ ...settings, startPercent: Number(e.target.value) })} />
        </label>
        <label>
          Share solves with the whole family from
          <input className={`${input} min-w-0 max-w-full box-border appearance-none`} type="date" required value={settings.shareFrom} onChange={(e) => setSettings({ ...settings, shareFrom: e.target.value })} />
        </label>
        <label>
          Minutes of delay before a solve is shared
          <input className={input} type="number" min={0} max={1440} required value={settings.shareDelayMinutes} onChange={(e) => setSettings({ ...settings, shareDelayMinutes: Number(e.target.value) })} />
        </label>
        <button className="py-2 rounded-lg bg-green-700 font-semibold">Save settings</button>
      </form>
      </FormToggle>
    </div>
  )
}
