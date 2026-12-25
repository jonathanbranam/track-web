// Present opening's screens: whose present is whose, never what it is.
import { Fragment } from 'react'
import type { Board, ShownPresent } from './api'
import { useFilledRows } from './fit'

type Opening = NonNullable<Board['opening']>

const person = (name: string | null) => name ?? 'No name'

export function PresentsLeft({ opening, remaining }: { opening: Opening; remaining: number }) {
  const ref = useFilledRows(0.6, 2)
  const total = opening.opened + remaining
  return (
    <div className="tv-box tv-story tv-left" ref={ref}>
      <p className="tv-remaining">
        {remaining} {remaining === 1 ? 'present' : 'presents'} remaining to open
      </p>
      <div className="tv-bar" role="progressbar" aria-label="Presents opened" aria-valuemin={0} aria-valuemax={total} aria-valuenow={opening.opened}>
        <div style={{ width: `${total ? (opening.opened / total) * 100 : 0}%` }} />
      </div>
      <p className="tv-muted">
        {opening.opened} of {total} opened
      </p>
      <ul className="tv-counts tv-people tv-rows">
        {opening.people.map((p) => (
          <li key={p.name ?? ''}>
            <span className="tv-name tv-fit">{person(p.name)}</span>
            <span className={p.left ? 'tv-nowrap' : 'tv-nowrap tv-done-person'}>{p.left ? `${p.left} left` : 'done'}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Presents({ title, rows, waits }: { title: string; rows: (ShownPresent | Opening['next'][number])[]; waits?: boolean }) {
  const ref = useFilledRows(0.6, 1.9)
  return (
    <div className="tv-box tv-story" ref={ref}>
      <h2>{title}</h2>
      <table className="tv-table tv-rows tv-records">
        <thead>
          <tr>
            <th scope="col">For</th>
            <th scope="col">Box</th>
            <th scope="col">Paper</th>
            <th scope="col">Size</th>
            {waits && <th scope="col" />}
          </tr>
        </thead>
        <tbody>
          {rows.map((p) => (
            <tr key={p.boxId} data-trim>
              <th scope="row">{person(p.name)}</th>
              <td className="tv-nowrap">{p.boxId}</td>
              <td className="tv-nowrap">{p.paper ?? 'not noted'}</td>
              <td>{p.size ?? '-'}</td>
              {waits && (
                <td className="tv-detail">
                  {'waitsFor' in p && p.waitsFor && `waits for ${p.waitsFor.boxId} (${person(p.waitsFor.name)})`}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="tv-more" />
    </div>
  )
}

export function NextUp({ next }: { next: Opening['next'] }) {
  return <Presents title="Next up" rows={next} waits />
}

export function JustOpened({ latest }: { latest: Opening['latest'] }) {
  return <Presents title="Just opened" rows={latest} />
}

export function OpenTogether({ sets }: { sets: Opening['together'] }) {
  const ref = useFilledRows(0.6, 1.9)
  return (
    <div className="tv-box tv-story" ref={ref}>
      <h2>Open together</h2>
      <ul className="tv-sets tv-rows">
        {sets.map((set, i) => (
          <li key={i} data-trim>
            {set.map((p, j) => (
              <Fragment key={p.name ?? ''}>
                {j > 0 && ', '}
                <span className="tv-nowrap">{`${person(p.name)}: ${p.count}`}</span>
              </Fragment>
            ))}
          </li>
        ))}
      </ul>
      <p className="tv-more" />
    </div>
  )
}
