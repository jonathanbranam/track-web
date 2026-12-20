// A game ended early stays on the TV and the phones until the admin moves on:
// over, with the scores so far where it has them.
export interface OverData {
  scores: { name: string; points: number }[] | null
}

// Ties share a place.
const places = (scores: NonNullable<OverData['scores']>) =>
  scores.map((s) => ({ ...s, place: scores.findIndex((o) => o.points === s.points) + 1 }))

const points = (n: number) => `${n} point${n === 1 ? '' : 's'}`

export function OverTv({ data }: { data: OverData }) {
  return (
    <>
      <p className="tv-say" role="status">Game over</p>
      {data.scores && (
        <ol className="tv-board">
          {places(data.scores).map((s) => (
            <li key={s.name} className={s.place === 1 && s.points > 0 ? 'tv-first' : ''}>
              <span>{s.place}.</span>
              <span className="tv-name">{s.name}</span>
              <span>{points(s.points)}</span>
            </li>
          ))}
        </ol>
      )}
    </>
  )
}

export function OverPhone({ data }: { data: OverData }) {
  return (
    <>
      <p role="status" className="text-xl font-bold">Game over</p>
      {data.scores && (
        <ol className="flex flex-col gap-2 text-left text-lg">
          {places(data.scores).map((s) => (
            <li key={s.name} className="flex justify-between gap-3 rounded-lg border border-gray-600 px-3 py-2">
              <span className="min-w-0 break-words">{s.place}. {s.name}</span>
              <span className="shrink-0">{points(s.points)}</span>
            </li>
          ))}
        </ol>
      )}
    </>
  )
}
