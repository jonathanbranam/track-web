import { useEffect, useState } from 'react'
import { puzzleDay } from '../words/logic'
import { adminApi, type PlayerActivity } from './api'

/** What each of the family has done, per Eastern day. */
export default function ActivityPage() {
  const [players, setPlayers] = useState<PlayerActivity[]>()
  const [error, setError] = useState('')

  useEffect(() => {
    adminApi.activity().then((r) => setPlayers(r.players), (e: Error) => setError(e.message))
  }, [])

  return (
    <div className="p-4 flex flex-col gap-4 max-w-md mx-auto">
      <h1 className="font-semibold">Activity</h1>
      {error && <p role="alert" className="text-red-400">{error}</p>}
      {!players && !error && <p className="text-gray-400">Loading...</p>}
      {players?.map((p) => (
        <section key={p.userId} aria-label={p.name}>
          <h2 className="font-semibold">{p.name}</h2>
          {p.days.length === 0 ? (
            <p className="text-gray-400">Nothing yet.</p>
          ) : (
            <table className="w-full text-sm text-right">
              <thead className="text-gray-400">
                <tr>
                  <th className="text-left">Day</th>
                  <th>Visits</th>
                  <th>Views</th>
                  <th>Games</th>
                  <th>Guesses</th>
                  <th>Solves</th>
                </tr>
              </thead>
              <tbody>
                {p.days.map((d) => (
                  <tr key={d.date} className="border-t border-gray-700">
                    <td className="text-left">{puzzleDay(d.date)}</td>
                    <td>{d.visits}</td>
                    <td>{d.views}</td>
                    <td>{d.games}</td>
                    <td>{d.guesses}</td>
                    <td>{d.solves}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      ))}
    </div>
  )
}
