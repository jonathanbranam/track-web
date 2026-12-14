import { useEffect, useState } from 'react'
import HomeLink from '../HomeLink'
import { useBoards } from '../boards/useBoards'
import { formatScanTime } from '../admin/logic'
import { getGame, type Game } from './api'

/** How the family is doing: overall completion and the gift leaderboard. */
export default function LeaderboardPage({ viewAs }: { viewAs?: number }) {
  const [game, setGame] = useState<Game>()
  const [error, setError] = useState('')
  const boards = useBoards(viewAs)

  useEffect(() => {
    getGame(viewAs).then(setGame, (e: Error) => setError(e.message))
  }, [])

  if (!game) return <p className="p-4 text-gray-400">{error || 'Loading...'}</p>
  const { players, familyScans, firsts } = game.leaderboard

  return (
    <div className="p-4 flex flex-col gap-3 max-w-md mx-auto">
      <HomeLink />
      {boards && (
        <>
          <h1 className="font-semibold">Overall completion</h1>
          <table className="w-full text-sm text-right">
            <thead className="text-gray-400">
              <tr>
                <th className="text-left">Who</th>
                <th>Games solved</th>
                <th>Gifts registered</th>
              </tr>
            </thead>
            <tbody>
              {boards.overall.map((p, i) => (
                <tr key={i} className="border-t border-gray-700">
                  <td className="text-left">{p.name}</td>
                  <td>{p.games}%</td>
                  <td>{p.gifts}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}

      <h1 className="font-semibold">Leaderboard</h1>
      <table className="w-full text-sm text-right">
        <thead className="text-gray-400">
          <tr>
            <th className="text-left">Who</th>
            <th>Gifts registered</th>
            <th>Registered first</th>
          </tr>
        </thead>
        <tbody>
          {players.map((p, i) => (
            <tr key={i} className="border-t border-gray-700">
              <td className="text-left">{p.name}</td>
              <td>{p.scans}</td>
              <td>{p.firsts}</td>
            </tr>
          ))}
          <tr className="border-t border-gray-500 font-semibold">
            <td className="text-left">Family</td>
            <td>{familyScans}</td>
            <td>{firsts.length}</td>
          </tr>
        </tbody>
      </table>
      {firsts.length > 0 && (
        <ul className="text-sm text-gray-400">
          {[...firsts].reverse().map((f) => (
            <li key={f.number}>Present #{f.number}: registered first by {f.name}, {formatScanTime(f.at)}</li>
          ))}
        </ul>
      )}
    </div>
  )
}
