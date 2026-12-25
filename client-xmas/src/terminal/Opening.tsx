// Present opening's screens: whose present is whose, never what it is.
import { Fragment } from 'react'
import { howMany, whoseTurn } from '../player/turns'
import type { Board, ShownPresent, Turn } from './api'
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

const HEADINGS = (
  <>
    <th scope="col">For</th>
    <th scope="col">Box</th>
    <th scope="col">Paper</th>
    <th scope="col">Size</th>
  </>
)

const cells = (p: ShownPresent) => (
  <>
    <th scope="row">{person(p.name)}</th>
    <td className="tv-nowrap">{p.boxId}</td>
    <td className="tv-nowrap">{p.paper ?? 'not noted'}</td>
    <td>{p.size ?? '-'}</td>
  </>
)

/** Rows in all, those of the turn now among them: as many as "Just opened" has. */
const ROWS = 6

/**
 * Whose turn it is, its presents marked, and the ones to come: a row for each
 * present, those to open together beside one bar.
 */
export function WhoseTurn({ turns }: { turns: Turn[] }) {
  // The size six rows have on "Just opened", so that fewer are no larger.
  const ref = useFilledRows(0.6, 1.44)
  const [now] = turns
  const rows = turns
    .flatMap((turn) => turn.items.flatMap((set) => set.map((p, i) => ({ p, set, first: i === 0, now: turn === now }))))
    .slice(0, ROWS)
  return (
    <div className="tv-box tv-story" ref={ref}>
      <h2>
        <span className="tv-now">{whoseTurn(now.name)}</span> <span className="tv-how-many">{howMany(now)}</span>
      </h2>
      <table className="tv-table tv-rows tv-records">
        <thead>
          <tr>
            <th />
            {HEADINGS}
            <th scope="col" />
          </tr>
        </thead>
        <tbody>
          {rows.map(({ p, set, first, now }) => (
            <tr key={p.boxId} data-trim className={now ? 'tv-now' : undefined}>
              {first && <td className={set.length > 1 ? 'tv-group tv-grouped' : 'tv-group'} rowSpan={rows.filter((r) => r.set === set).length} />}
              {cells(p)}
              <td className="tv-detail">{now && (p.waitsFor ? `waits for ${p.waitsFor.boxId} (${person(p.waitsFor.name)})` : 'now')}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function JustOpened({ latest }: { latest: Opening['latest'] }) {
  const ref = useFilledRows(0.6, 1.9)
  return (
    <div className="tv-box tv-story" ref={ref}>
      <h2>Just opened</h2>
      <table className="tv-table tv-rows tv-records">
        <thead>
          <tr>{HEADINGS}</tr>
        </thead>
        <tbody>
          {latest.map((p) => (
            <tr key={p.boxId} data-trim>
              {cells(p)}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="tv-more" />
    </div>
  )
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
