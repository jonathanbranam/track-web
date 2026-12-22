import { useEffect, useState } from 'react'
import { adminApi, type Tag } from './api'
import { confirmDeleteTag } from './deleteTag'
import { blankTags, deleteBlankWarning, urlCsv, urlText } from './logic'
import TagList from './TagList'
import FormToggle from './FormToggle'
import OwnIds from './OwnIds'

function download(name: string, type: string, content: string) {
  const href = URL.createObjectURL(new Blob([content], { type }))
  const a = document.createElement('a')
  a.href = href
  a.download = name
  a.click()
  // Revoking at once can cancel the download on iOS.
  setTimeout(() => URL.revokeObjectURL(href), 10_000)
}

export default function TagsPage() {
  const [tags, setTags] = useState<Tag[]>()
  // IDs of the batch just generated, so a deleted or retired tag drops out of it.
  const [batch, setBatch] = useState<string[]>()
  const [count, setCount] = useState('80')
  const [typed, setTyped] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  const load = () => adminApi.tags().then((r) => setTags(r.tags), (e: Error) => setMessage(e.message))

  useEffect(() => {
    load()
  }, [])

  const [genOpen, setGenOpen] = useState(false)
  // A new batch, generated or typed: it is listed, and the form closes.
  const addBatch = async (create: () => Promise<{ tags: Tag[] }>) => {
    setBusy(true)
    setMessage('')
    try {
      setBatch((await create()).tags.map((t) => t.publicId))
      setTyped('')
      await load()
      setGenOpen(false)
    } catch (err) {
      setMessage((err as Error).message)
    } finally {
      setBusy(false)
    }
  }
  const generate = (e: React.FormEvent) => {
    e.preventDefault()
    addBatch(() => adminApi.createTags(Number(count)))
  }

  // One change at a time; the list is reloaded afterwards, also after a failure.
  const change = async (action: () => Promise<unknown>) => {
    setBusy(true)
    setMessage('')
    try {
      await action()
    } catch (err) {
      setMessage((err as Error).message)
    }
    await load()
    setBusy(false)
  }

  const blank = blankTags(tags ?? [])
  const shown = batch ? blank.filter((t) => batch.includes(t.publicId)) : blank
  const assigned = tags?.filter((t) => t.assigned && !t.place && !t.retired) ?? []
  const clueTags = tags?.filter((t) => t.place) ?? []
  const gameTags = tags?.filter((t) => t.game && !t.assigned && !t.retired) ?? []
  // Written tags are on stickers: Delete all blank tags leaves them.
  const unwritten = blank.filter((t) => !t.written)
  const retired = tags?.filter((t) => t.retired) ?? []
  const retiredBlank = retired.filter((t) => !t.assigned)
  // Un-retired from the gift's own page, which has the present to show.
  const retiredPresents = retired.filter((t) => t.assigned)

  const deleteButton = (tag: Tag) => (
    <button
      className="px-3 py-1 rounded-lg border border-red-500 text-red-400 disabled:opacity-50"
      disabled={busy}
      onClick={() => change(() => confirmDeleteTag(tag.publicId))}
    >
      Delete
    </button>
  )
  const retireButton = (tag: Tag, retire: boolean) => (
    <button
      className="px-3 py-1 rounded-lg bg-gray-700 disabled:opacity-50"
      disabled={busy}
      onClick={() => change(() => adminApi.setRetired(tag.publicId, retire))}
    >
      {retire ? 'Not using' : 'Use again'}
    </button>
  )
  const deleteAllBlank = () => {
    if (window.confirm(deleteBlankWarning(unwritten.length))) change(() => adminApi.deleteBlankTags())
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(urlText(shown))
      setMessage(`Copied ${shown.length} URLs`)
    } catch {
      // No clipboard outside a secure context.
      setMessage('Could not copy: select the text below instead')
    }
  }

  return (
    <div className="p-4 flex flex-col gap-3 max-w-md mx-auto">
      <FormToggle open={genOpen} label="+ Add gift tags" onOpen={() => setGenOpen(true)} onClose={() => setGenOpen(false)}>
      <form className="flex gap-2" onSubmit={generate}>
        <input
          className="w-24 rounded-lg bg-gray-800 border border-gray-600 px-3 py-2"
          type="number"
          inputMode="numeric"
          min={1}
          max={200}
          required
          aria-label="Number of tags"
          value={count}
          onChange={(e) => setCount(e.target.value)}
        />
        <button className="flex-1 py-2 rounded-lg bg-green-700 font-semibold disabled:opacity-50" disabled={busy}>
          Generate tag IDs
        </button>
      </form>
      <OwnIds value={typed} busy={busy} onChange={setTyped} onMake={(ids) => addBatch(() => adminApi.createChosenTags(ids))} />
      </FormToggle>
      {tags && (
        <p className="text-gray-400">
          {tags.length} tags, {blank.length} blank{retired.length > 0 && `, ${retired.length} not in use`}
        </p>
      )}
      {message && <p role="status" className="text-amber-300">{message}</p>}

      {shown.length > 0 && (
        <>
          {/* Without a batch, the "Blank tags" section below carries the heading. */}
          {batch && (
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">New batch ({shown.length})</h2>
              <button className="text-violet-400 underline" onClick={() => setBatch(undefined)}>Show all blank</button>
            </div>
          )}
          <div className="grid grid-cols-3 gap-2">
            <button className="py-2 rounded-lg bg-violet-600" onClick={copy}>Copy</button>
            <button className="py-2 rounded-lg bg-gray-700" onClick={() => download('xmas-tags.txt', 'text/plain', urlText(shown) + '\n')}>
              Text file
            </button>
            <button className="py-2 rounded-lg bg-gray-700" onClick={() => download('xmas-tags.csv', 'text/csv', urlCsv(shown))}>
              CSV file
            </button>
          </div>
          <textarea
            readOnly
            aria-label="Tag URLs"
            rows={14}
            className="w-full rounded-lg bg-gray-800 border border-gray-600 p-2 font-mono text-xs"
            value={urlText(shown)}
          />
        </>
      )}

      <TagList title="Blank tags" tags={blank}>
        {(tag) => (
          <>
            {tag.written && <span className="text-sm text-gray-400">Written</span>}
            {retireButton(tag, true)}
            {deleteButton(tag)}
          </>
        )}
      </TagList>
      {unwritten.length > 0 && (
        <button className="py-2 rounded-xl border border-red-500 text-red-400 disabled:opacity-50" disabled={busy} onClick={deleteAllBlank}>
          Delete all unwritten tags ({unwritten.length})
        </button>
      )}
      <TagList title="Tags with a gift" tags={assigned}>
        {deleteButton}
      </TagList>
      <TagList title="Tags in a finale game" tags={gameTags}>
        {deleteButton}
      </TagList>
      <TagList title="Gift tags on place clues" tags={clueTags}>
        {deleteButton}
      </TagList>
      <TagList title="Not using" tags={retiredBlank}>
        {(tag) => retireButton(tag, false)}
      </TagList>
      <TagList title="Retired presents" tags={retiredPresents}>
        {deleteButton}
      </TagList>
    </div>
  )
}
