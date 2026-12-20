import type { ReactNode } from 'react'

/** An add or edit form that starts closed behind a button. The page owns `open`, so Edit and a save can set it. */
export default function FormToggle({ open, label, onOpen, onClose, children }: {
  open: boolean
  label: string
  onOpen: () => void
  onClose: () => void
  children: ReactNode
}) {
  if (!open) {
    return (
      <button type="button" className="py-2 rounded-lg border border-gray-500 font-semibold" onClick={onOpen}>
        {label}
      </button>
    )
  }
  return (
    <div className="flex flex-col gap-2">
      {children}
      <button type="button" className="underline text-sm" onClick={onClose}>Close the form</button>
    </div>
  )
}
