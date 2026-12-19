import { useDevToday } from './devToday'

/** Shown on every screen while a fake today is set, so nobody takes it for real. */
export default function DevTodayBanner() {
  const fake = useDevToday()
  if (!fake) return null
  return (
    <div role="status" className="px-4 py-1 bg-fuchsia-700 text-white text-sm text-center">
      <strong>
        Fake date: {fake.date}
        {fake.time && `, time ${fake.time}`}
      </strong> (development only)
    </div>
  )
}
