export default function UpdateBar({ className = '' }: { className?: string }) {
  return (
    <button
      type="button"
      className={`shrink-0 bg-violet-600 text-white text-sm font-semibold px-4 py-2 ${className}`}
      style={{ paddingBottom: 'max(0.5rem, env(safe-area-inset-bottom))' }}
      onClick={() => window.location.reload()}
    >
      New version, tap to refresh
    </button>
  )
}
