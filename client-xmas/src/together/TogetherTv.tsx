import { useMeasured } from '../terminal/fit'
import { largestFit } from '../terminal/logic'
import type { Together, TogetherPerson } from './api'
import { useCount } from './count'
import './together.css'

/** The cards' forms, fullest first: every gift in full, box IDs only, how many. */
const FORMS = ['full', 'ids', 'count'] as const
/** The smallest text still read from the sofa, as a part of the Terminal's own. */
const READABLE = 0.75
const LARGEST = 2
/** A paper name may be cut short only with this much room, about 20 letters: an ordinary one is whole. */
const PAPER_EMS = 12

// Every person's card has to be on the screen, so the gifts give way: the first
// form that is readable in some number of columns, as large as it goes. The last
// form takes whatever size it needs.
function useFittedCards(people: TogetherPerson[]) {
  return useMeasured<HTMLElement>((main) => {
    const list = main.querySelector<HTMLElement>('.tg-cards')!
    const whole = [...list.querySelectorAll<HTMLElement>('.tg-name, .tg-box')]
    const papers = [...list.querySelectorAll<HTMLElement>('.tg-paper')]
    const cards = [...list.querySelectorAll<HTMLElement>('.tg-card')]
    const fits = () =>
      list.scrollHeight <= list.clientHeight &&
      cards.every((e) => e.scrollWidth <= e.clientWidth) &&
      whole.every((e) => e.scrollWidth <= e.clientWidth) &&
      (main.dataset.form !== 'full' ||
        papers.every((e) => e.scrollWidth <= e.clientWidth || e.clientWidth >= PAPER_EMS * parseFloat(getComputedStyle(e).fontSize)))
    const use = (columns: number, grow: number) => {
      list.style.setProperty('--columns', String(columns))
      list.style.setProperty('--grow', String(grow))
    }
    for (const form of FORMS) {
      main.dataset.form = form
      const min = form === 'count' ? 0.2 : READABLE
      let best: { columns: number; grow: number } | undefined
      for (let columns = 1; columns <= Math.min(people.length, 8); columns++) {
        const tryOut = (grow: number) => {
          use(columns, grow)
          return fits()
        }
        if (!tryOut(min)) continue
        const grow = largestFit(min, LARGEST, tryOut)
        if (!best || grow >= best.grow) best = { columns, grow }
      }
      if (!best && form !== 'count') continue
      use(best?.columns ?? 4, best?.grow ?? min)
      return
    }
  })
}

/** The Terminal while a set is opened together: who needs what, the countdown, OPEN! */
export default function TogetherTv({ event, offline }: { event: Together; offline: boolean }) {
  const count = useCount(event)
  return (
    <main className={`tv tg ${count === 'open' ? 'tg-open' : ''}`}>
      {count === undefined ? (
        <Finding people={event.people} />
      ) : (
        <div className="tg-count" role="status">
          {count === 'open' ? <p className="tg-word">OPEN!</p> : count === 'ready' ? <p className="tg-say">Get ready...</p> : <p key={count} className="tg-number">{count}</p>}
        </div>
      )}
      <div className="tv-marks">{offline && <p role="status" className="tv-lost">No signal: showing the last picture</p>}</div>
    </main>
  )
}

function Finding({ people }: { people: TogetherPerson[] }) {
  const ref = useFittedCards(people)
  const pressing = people.filter((p) => p.ready !== null)
  return (
    <section ref={ref} className="tg-finding" data-form="full">
      <header className="tg-header">
        <h1 className="tv-title">Open together</h1>
        <p className="tg-tally" role="status">{pressing.filter((p) => p.ready).length} of {pressing.length} ready</p>
      </header>
      <ul className="tg-cards">
        {people.map((p) => (
          <li key={p.name ?? ''} className={`tg-card ${p.ready ? 'tg-ready' : ''} ${p.ready === null ? 'tg-phoneless' : ''}`}>
            <div className="tg-top">
              <span className="tg-name">{p.name ?? 'No name'}</span>
              {p.ready !== null && <span className="tg-mark">{p.ready ? 'READY' : '...'}</span>}
            </div>
            <ul className="tg-gifts">
              {p.gifts.map((g) => (
                <li key={g.boxId}>
                  <span className="tg-box">{g.boxId}</span>
                  <span className="tg-paper">{g.paper ?? 'paper not noted'}</span>
                  <span className="tg-size">{g.size}</span>
                </li>
              ))}
            </ul>
            <p className="tg-total">{p.gifts.length} {p.gifts.length === 1 ? 'gift' : 'gifts'}</p>
          </li>
        ))}
      </ul>
      <p className="tg-foot">
        <span>Find your gifts, then press "I'm ready" on your phone.</span>
        <span className="tg-phones"> Your gifts are on your phone.</span>
      </p>
    </section>
  )
}
