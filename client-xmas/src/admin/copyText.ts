/**
 * Copy to the clipboard; call it directly from a tap, as iOS Safari requires.
 * The async clipboard exists only in a secure context, so plain HTTP on the LAN
 * falls back to selecting a hidden field.
 */
export async function copyText(text: string): Promise<void> {
  if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text)
  const field = document.createElement('textarea')
  field.value = text
  // readOnly keeps the iPhone keyboard down.
  field.readOnly = true
  field.style.position = 'fixed'
  field.style.opacity = '0'
  document.body.appendChild(field)
  field.focus()
  field.setSelectionRange(0, text.length)
  const copied = document.execCommand('copy')
  field.remove()
  if (!copied) throw new Error('Could not copy')
}
