// "Repair the GIFTNET" on the TV: the pinball machine in the middle, a card for
// each system on either side and a line from each card to its part. All of it is
// laid out at 1920x1080 and scaled to the room it has.
import { useLayoutEffect, useRef, useState } from 'react'
import type { SystemRow } from '../finale/api'
import type { PuzzleData } from '../finale/PuzzleStep'
import { firstSentence, solvedLine } from '../finale/PuzzleStep'
import { SymbolArt } from '../finale/symbols'
import Machine, { COLORS, LEFT_SYSTEMS, PINS, RIGHT_SYSTEMS, type MachineState, type System, type SystemState } from './Machine'
import './repair-screen.css'

export interface Card {
  system: System
  state: SystemState
  /** None for a system repaired outside the puzzle step. */
  symbol?: string
  by?: string
  clue?: string
  hints: string[]
  gives?: string
}

const SYSTEMS: readonly string[] = [...LEFT_SYSTEMS, ...RIGHT_SYSTEMS]

/**
 * The step's systems as cards, with those repaired elsewhere (`extra`). Null
 * when the machine can't show them all: a puzzle with no system, or a system it
 * has no part for, or one named twice.
 */
export function machineCards(data: PuzzleData, extra: SystemRow[] = []): Card[] | null {
  const cards = [
    ...data.puzzles.map((p) => ({
      system: (p.system ?? '').toUpperCase() as System,
      state: (p.solved ? 'ok' : p.locked ? 'locked' : 'fault') as SystemState,
      symbol: p.symbol,
      ...(p.solved
        ? { by: solvedLine(p), gives: p.gives ? firstSentence(p.gives) : '', hints: [] }
        : { clue: p.clue, hints: p.hints }),
    })),
    ...extra.map((r) => ({
      system: r.name.toUpperCase() as System,
      state: (r.ok ? 'ok' : r.locked ? 'locked' : 'fault') as SystemState,
      hints: [],
      gives: r.ok && r.gives ? firstSentence(r.gives) : '',
    })),
  ]
  const names = new Set<string>(cards.map((c) => c.system))
  return data.puzzles.length && names.size === cards.length && cards.every((c) => SYSTEMS.includes(c.system)) ? cards : null
}

const STATE_WORD: Record<SystemState, string> = { fault: 'FAULT', ok: 'OK', locked: 'NOT OPEN' }

const LEFT_EDGE = 470
const RIGHT_EDGE = 1450

// Where each line turns up or down. On the left the lower a card is, the farther
// out it turns, so that no two cross when a card has grown and pushed them down.
const TURN: Record<Exclude<System, 'SELF-TEST' | 'MEMORY'>, number> = {
  POWER: 535,
  SOUND: 562,
  LAMPS: 589,
  MECHANICAL: 616,
  DISPLAY: 1343,
  WIRING: 1390,
}

/** From a card's inner edge, at height `y`, to its part. */
export function linePath(system: System, y: number): string {
  const [px, py] = PINS[system]
  const left = (LEFT_SYSTEMS as readonly string[]).includes(system)
  const x = left ? LEFT_EDGE : RIGHT_EDGE
  // These two go round under the playfield, to the cabinet's front.
  const points: [number, number][] =
    system === 'SELF-TEST'
      ? [[x, y], [1360, y], [1360, 978], [px, 978], [px, py]]
      : system === 'MEMORY'
        ? [[x, y], [1400, y], [1400, py], [px, py]]
        : [[x, y], [TURN[system], y], [TURN[system], py], [px, py]]
  return 'M' + points.map(([a, b]) => `${a} ${b}`).join('L')
}

// The cards of a side share its height: one with much to say takes more, and when
// they still don't fit, all of that side's lettering gets smaller.
function fitColumn(column: HTMLElement) {
  let size = 28
  column.style.fontSize = `${size}px`
  while (column.scrollHeight > column.clientHeight && size > 10) column.style.fontSize = `${--size}px`
}

function Column({ cards, side }: { cards: Card[]; side: 'left' | 'right' }) {
  const names: readonly string[] = side === 'left' ? LEFT_SYSTEMS : RIGHT_SYSTEMS
  return (
    <ul className={`repair-column repair-${side}`}>
      {names.map((name) => {
        const card = cards.find((c) => c.system === name)
        // An empty place keeps the others where they are.
        if (!card) return <li key={name} className="repair-gap" />
        return (
          <li key={name} className={`repair-card repair-${card.state}`} data-system={name}>
            <p className="repair-head">
              {card.symbol && <SymbolArt symbol={card.symbol} className="repair-symbol" />}
              <span className="repair-name">{name}</span>
              <span className="repair-state">{STATE_WORD[card.state]}</span>
            </p>
            {card.by && <p className="repair-by">{card.by}</p>}
            {card.clue && <p className="repair-text">{card.clue}</p>}
            {card.hints.map((hint, i) => (
              <p key={i} className="repair-hint">Hint: {hint}</p>
            ))}
            {card.gives && <p className="repair-gives">{card.gives}</p>}
          </li>
        )
      })}
    </ul>
  )
}

export default function RepairScreen({ cards, name }: { cards: Card[]; name: string }) {
  const room = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const [heights, setHeights] = useState<Partial<Record<System, number>>>({})

  useLayoutEffect(() => {
    const fit = () => {
      const box = room.current
      const inner = stage.current
      if (!box || !inner) return
      inner.style.transform = `translate(-50%, -50%) scale(${Math.min(box.clientWidth / 1920, box.clientHeight / 1080)})`
      const next: Partial<Record<System, number>> = {}
      inner.querySelectorAll<HTMLElement>('.repair-column').forEach((column) => {
        fitColumn(column)
        column.querySelectorAll<HTMLElement>('[data-system]').forEach((card) => {
          // In the stage's own pixels, whatever its scale.
          next[card.dataset.system as System] = Math.round(column.offsetTop + card.offsetTop + card.offsetHeight / 2)
        })
      })
      setHeights((now) => (JSON.stringify(now) === JSON.stringify(next) ? now : next))
    }
    fit()
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  })

  const state: MachineState = Object.fromEntries(cards.map((c) => [c.system, c.state]))
  return (
    <div className="repair-room" ref={room}>
      <div className="repair-stage" ref={stage}>
        <svg className="repair-art" viewBox="0 0 1920 1080" aria-hidden="true">
          <Machine state={state} name={name} />
          {cards.map(({ system, state }) => {
            const y = heights[system]
            if (y === undefined) return null
            const [px, py] = PINS[system]
            return (
              <g key={system} className={`repair-line repair-line-${state}`}>
                <path
                  d={linePath(system, y)}
                  fill="none"
                  stroke={COLORS[state]}
                  strokeWidth={5}
                  strokeLinejoin="round"
                  strokeDasharray={state === 'ok' ? undefined : '14 12'}
                />
                <circle cx={px} cy={py} r={9} fill={COLORS[state]} />
              </g>
            )
          })}
        </svg>
        <Column cards={cards} side="left" />
        <Column cards={cards} side="right" />
      </div>
    </div>
  )
}
