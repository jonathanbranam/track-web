import type { OldTag } from './api'

// Shown when a gift that has a tag is about to get another.
export default function OldTagChoice({ publicId, value, onChange }: {
  publicId: string
  value: OldTag
  onChange: (value: OldTag) => void
}) {
  const choice = (option: OldTag, label: string) => (
    <label className="flex items-center gap-2 py-1">
      <input type="radio" name="old-tag" checked={value === option} onChange={() => onChange(option)} />
      {label}
    </label>
  )
  return (
    <fieldset>
      <legend className="text-sm text-gray-400">
        The old tag <span className="font-mono">{publicId}</span>
      </legend>
      {choice('retire', 'Retire it: it never works again')}
      {choice('free', 'Back to the free pool')}
    </fieldset>
  )
}
