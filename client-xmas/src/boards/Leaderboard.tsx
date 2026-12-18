import type { Board } from './api'

/** One game's standings: progress first, then first solves and that game's own measure. */
export default function Leaderboard<P>({ board, last }: { board: Board<P>; last: { title: string; of: (player: P) => number } }) {
  return (
    <section className="rounded-xl bg-gray-800 p-3 flex flex-col gap-1">
      <h2 className="font-semibold">Leaderboard</h2>
      <table className="w-full text-sm text-right [&_td+td]:pl-2 [&_th+th]:pl-2">
        <thead className="text-gray-400">
          <tr>
            <th className="text-left">Who</th>
            <th>Solved</th>
            <th>First solve</th>
            <th>{last.title}</th>
          </tr>
        </thead>
        <tbody>
          {board.players.map((p, i) => (
            <tr key={i} className="border-t border-gray-700">
              <td className="text-left">{p.name}</td>
              <td>{p.solved} of {board.released}</td>
              <td>{p.firsts}</td>
              <td>{last.of(p)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}
