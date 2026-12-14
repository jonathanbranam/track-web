import { useDevToday } from './devToday'

/** Shown on every screen while a fake today is set, so nobody takes it for real. */
export default function DevTodayBanner() {
  const date = useDevToday()
  if (!date) return null
  return (
    <div role="status" className="px-4 py-1 bg-fuchsia-700 text-white text-sm text-center">
      <strong>Fake date: {date}</strong> (development only)
    </div>
  )
}
