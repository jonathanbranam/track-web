// "Repair the GIFTNET" on the TV: a map. The pinball machine in the middle, a box
// for each system on either side with only its symbol, name and state, and a line
// from each box to its part. All of it is laid out at 1920x1080 and scaled to the
// room it has.
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import type { SystemRow } from '../finale/api'
import type { PuzzleData } from '../finale/PuzzleStep'
import { SymbolArt } from '../finale/symbols'
import Machine, { COLORS, LEFT_SYSTEMS, PINS, RIGHT_SYSTEMS, type MachineState, type System, type SystemState } from './Machine'
import RepairDots from './RepairDots'
import './repair-screen.css'

export interface Card {
  system: System
  state: SystemState
  /** None for a system repaired outside the puzzle step. */
  symbol?: string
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
    })),
    ...extra.map((e) => ({
      system: e.name.toUpperCase() as System,
      state: (e.ok ? 'ok' : e.locked ? 'locked' : 'fault') as SystemState,
    })),
  ]
  const names = new Set<string>(cards.map((c) => c.system))
  return data.puzzles.length && names.size === cards.length && cards.every((c) => SYSTEMS.includes(c.system)) ? cards : null
}

/**
 * Every system as a card, for the screens with no puzzle step on: during the
 * memory modules, and once all is repaired (`allOk`). A puzzle's row names its
 * symbol in its ID. Null when the machine can't show them all.
 */
export function rowCards(rows: SystemRow[], allOk = false): Card[] | null {
  const cards = rows.map((r) => {
    const symbol = r.id.split(':')[1]
    return {
      system: r.name.toUpperCase() as System,
      state: (allOk || r.ok ? 'ok' : r.locked ? 'locked' : 'fault') as SystemState,
      ...(symbol && symbol !== 'test-mode' && { symbol }),
    }
  })
  const names = new Set<string>(cards.map((c) => c.system))
  return cards.length && names.size === cards.length && cards.every((c) => SYSTEMS.includes(c.system)) ? cards : null
}

const STATE_WORD: Record<SystemState, string> = { fault: 'FAULT', ok: 'OK', locked: 'NOT OPEN' }

export const LEFT_EDGE = 470
export const RIGHT_EDGE = 1450
export const CARD_WIDTH = 440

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
export function linePoints(system: System, y: number): [number, number][] {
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
  return points
}

export const linePath = (system: System, y: number) => 'M' + linePoints(system, y).map(([a, b]) => `${a} ${b}`).join('L')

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
            </p>
            <p className="repair-state">{STATE_WORD[card.state]}</p>
          </li>
        )
      })}
    </ul>
  )
}

/** `bay`: drawn large over the foot of the machine. */
export default function RepairScreen({ cards, name, bay }: { cards: Card[]; name: string; bay?: ReactNode }) {
  const room = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  // Each card's middle and height.
  const [heights, setHeights] = useState<Partial<Record<System, [number, number]>>>({})

  useLayoutEffect(() => {
    const fit = () => {
      const box = room.current
      const inner = stage.current
      if (!box || !inner) return
      inner.style.transform = `translate(-50%, -50%) scale(${Math.min(box.clientWidth / 1920, box.clientHeight / 1080)})`
      const next: Partial<Record<System, [number, number]>> = {}
      inner.querySelectorAll<HTMLElement>('.repair-column').forEach((column) => {
        column.querySelectorAll<HTMLElement>('[data-system]').forEach((card) => {
          // In the stage's own pixels, whatever its scale.
          next[card.dataset.system as System] = [Math.round(column.offsetTop + card.offsetTop + card.offsetHeight / 2), card.offsetHeight]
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
            const y = heights[system]?.[0]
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
        <RepairDots
          boxes={cards.flatMap(({ system, state }) => (state === 'ok' && heights[system] ? [[system, ...heights[system]!] as const] : []))}
        />
        {bay && <div className="repair-bay">{bay}</div>}
      </div>
    </div>
  )
}
