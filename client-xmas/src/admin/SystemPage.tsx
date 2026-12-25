import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { THEMES, type Theme } from '../theme'
import { adminApi, type Phase, type SystemSettings } from './api'
import CalendarStart from './CalendarStart'
import DevToday from './DevToday'
import FormToggle from './FormToggle'
import RestoreSwitch from './RestoreSwitch'

export const STAGE_NAMES = ['1. Glitching', '2. Failing', '3. Takeover', '4. Restored']

const PHASES: { phase: Phase; name: string; detail: string }[] = [
  { phase: 'prelaunch', name: 'Pre-launch', detail: 'Players see only the broken-system page, their gifts and the scan counts.' },
  { phase: 'live', name: 'Games on', detail: 'Also Word Guess, Connections and the clues, each by its own dates and unlocks.' },
  { phase: 'opening', name: 'Present opening', detail: 'Christmas morning: a scan or box ID shows the present, with an Open button. Players get to the games and clues by a button.' },
]

const input = 'w-full rounded-lg bg-gray-800 border border-gray-600 px-3 py-2'
const DATES = [
  ['failing', 'Stage 2 (failing) starts'],
  ['takeover', 'Stage 3 (takeover) starts'],
] as const
const LINE_STAGES = [1, 2, 3] as const

type Lines = Record<(typeof LINE_STAGES)[number], string>

const nonBlank = (text: string) => text.split('\n').map((l) => l.trim()).filter(Boolean)

/** The settings, a section at a time: game state, the player theme, or the broken-system page and its previews. */
export default function SystemSettingsPage({ section }: { section: 'game' | 'look' | 'story' }) {
  const [settings, setSettings] = useState<SystemSettings>()
  // Edited as text, so a new line can be typed.
  const [lines, setLines] = useState<Lines>({ 1: '', 2: '', 3: '' })
  const [decoys, setDecoys] = useState('')
  const [stage, setStage] = useState(1)
  // Undefined outside development: then there is no control.
  const [devToday, setDevToday] = useState<string | null>()
  const [devTime, setDevTime] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [storyOpen, setStoryOpen] = useState(false)

  const show = (r: { settings: SystemSettings; stage: number }) => {
    setSettings(r.settings)
    setStage(r.stage)
    setDecoys(r.settings.decoyNames.join('\n'))
    const { lines } = r.settings
    setLines({ 1: lines[1].join('\n'), 2: lines[2].join('\n'), 3: lines[3].join('\n') })
  }

  useEffect(() => {
    adminApi.system().then(
      (r) => {
        show(r)
        setDevToday(r.devToday)
        setDevTime(r.devTime ?? null)
      },
      (e: Error) => setMessage(e.message)
    )
  }, [])

  if (!settings) return <p className="p-4 text-gray-400">{message || 'Loading...'}</p>

  const change = (changes: Partial<SystemSettings>) => {
    setSettings({ ...settings, ...changes })
    setMessage('')
  }

  const setTheme = async (theme: Theme) => {
    setBusy(true)
    try {
      const r = await adminApi.setTheme(theme)
      setSettings({ ...settings, theme: r.settings.theme })
      setMessage('')
    } catch (err) {
      setMessage(`Not saved: ${(err as Error).message}`)
    } finally {
      setBusy(false)
    }
  }

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setMessage('')
    try {
      show(
        await adminApi.saveSystem({
          ...settings,
          lines: { 1: nonBlank(lines[1]), 2: nonBlank(lines[2]), 3: nonBlank(lines[3]) },
          decoyNames: nonBlank(decoys),
        })
      )
      setMessage('Saved')
      setStoryOpen(false)
    } catch (err) {
      setMessage(
        `Not saved: ${(err as Error).message}. Dates must be in order; at most 30 lines per stage, 200 characters each; at most 100 extra names, 50 characters each.`
      )
    } finally {
      setBusy(false)
    }
  }

  const setPhase = async (phase: Phase) => {
    if (phase === 'live' && !window.confirm('Turn on the games and clues for the family?')) return
    if (phase === 'opening' && !window.confirm('Start present opening? The family will see whose each present is.')) return
    setBusy(true)
    try {
      const r = await adminApi.setPhase(phase)
      // Only the phase, so unsaved edits in the form stay.
      setSettings({ ...settings, phase: r.settings.phase })
      setMessage('')
    } catch (err) {
      setMessage(`Not saved: ${(err as Error).message}`)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="p-4 flex flex-col gap-3 max-w-md mx-auto">
      {section === 'game' && devToday !== undefined && (
        <DevToday
          saved={devToday}
          savedTime={devTime}
          onSaved={(date, time) => {
            setDevToday(date)
            setDevTime(time)
            // Only the stage, so unsaved edits in the form stay.
            adminApi.system().then(
              (r) => setStage(r.stage),
              (e: Error) => setMessage(e.message)
            )
          }}
        />
      )}
      {section === 'game' && <h1 className="font-semibold">Game state</h1>}
      {section === 'game' && PHASES.map(({ phase, name, detail }) => (
        <button
          key={phase}
          type="button"
          aria-pressed={settings.phase === phase}
          disabled={busy || settings.phase === phase}
          onClick={() => setPhase(phase)}
          className={`rounded-lg border-2 p-3 text-left ${settings.phase === phase ? 'border-green-400 bg-green-900' : 'border-gray-600 bg-gray-800'}`}
        >
          <span className="block font-semibold">
            {name}
            {settings.phase === phase && ' (now)'}
          </span>
          <span className="block text-sm text-gray-300">{detail}</span>
        </button>
      ))}
      {section === 'look' && <h1 className="font-semibold">Player theme</h1>}
      {section === 'look' && <div className="flex flex-col gap-2">
        {THEMES.map(({ theme, name }) => (
          <button
            key={theme}
            type="button"
            aria-pressed={settings.theme === theme}
            disabled={busy || settings.theme === theme}
            onClick={() => setTheme(theme)}
            className={`rounded-lg border-2 p-3 text-left font-semibold ${settings.theme === theme ? 'border-green-400 bg-green-900' : 'border-gray-600 bg-gray-800'}`}
          >
            {name}
            {settings.theme === theme && ' (now)'}
          </button>
        ))}
      </div>}
      {section === 'game' && <CalendarStart />}
      {section === 'story' && (
    <>
      <h1 className="font-semibold">Broken system page</h1>
      <p className="text-gray-400">Players see today: {STAGE_NAMES[stage - 1]}</p>
      <RestoreSwitch
        restored={settings.restored}
        onSaved={(r) => {
          // Only the switch and the stage, so unsaved edits in the form stay.
          setSettings({ ...settings, restored: r.settings.restored })
          setStage(r.stage)
        }}
      />
      <div className="grid grid-cols-2 gap-2">
        {STAGE_NAMES.map((name, i) => (
          <Link key={name} to={`/system/preview/${i + 1}`} className="py-2 rounded-lg bg-violet-600 text-center">
            Preview {name}
          </Link>
        ))}
      </div>
      <p className="text-sm text-gray-400">Previews use the saved settings.</p>

      <FormToggle open={storyOpen} label="Edit the story page" onOpen={() => setStoryOpen(true)} onClose={() => setStoryOpen(false)}>
      <form className="flex flex-col gap-3" onSubmit={save}>
        <label>
          Software name
          <input className={input} required maxLength={40} value={settings.systemName} onChange={(e) => change({ systemName: e.target.value })} />
        </label>
        <label>
          Good AI name
          <input className={input} required maxLength={40} value={settings.goodAiName} onChange={(e) => change({ goodAiName: e.target.value })} />
        </label>
        {DATES.map(([key, label]) => (
          <label key={key}>
            {label}
            <input
              className={`${input} min-w-0 max-w-full box-border appearance-none`}
              type="date"
              required
              value={settings.stageDates[key]}
              onChange={(e) => change({ stageDates: { ...settings.stageDates, [key]: e.target.value } })}
            />
          </label>
        ))}
        <p className="text-sm text-gray-400">
          A stage begins at 6 AM Eastern. Rogue AI lines: one per line; {'{ai}'} is the good AI, {'{system}'} the software.
        </p>
        {LINE_STAGES.map((n) => (
          <label key={n}>
            Rogue AI lines, stage {STAGE_NAMES[n - 1]}
            <textarea
              className={input}
              rows={4}
              value={lines[n]}
              onChange={(e) => {
                setLines({ ...lines, [n]: e.target.value })
                setMessage('')
              }}
            />
          </label>
        ))}
        <label>
          Extra names in the flickering Recipient field
          <textarea
            className={input}
            rows={8}
            value={decoys}
            onChange={(e) => {
              setDecoys(e.target.value)
              setMessage('')
            }}
          />
        </label>
        <p className="text-sm text-gray-400">
          One per line. They flash by with the real recipients and are never offered as one.
        </p>
        <button className="py-2 rounded-lg bg-green-700 font-semibold disabled:opacity-50" disabled={busy}>
          Save
        </button>
      </form>
      </FormToggle>
      {message && <p role="status" className="text-amber-300">{message}</p>}
    </>
      )}
    </div>
  )
}
