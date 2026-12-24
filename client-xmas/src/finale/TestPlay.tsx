// The service panel's entry played out on the TV's pinball machine: each press in
// turn, then NO RESPONSE, or the machine lit up while its self-test runs. It is
// never told which press was wrong.
import { useEffect, useState } from 'react'
import Machine, { LEFT_SYSTEMS, RIGHT_SYSTEMS, type MachineState, type System } from '../terminal/Machine'
import type { MachineSystem, TestButton, TvFinale } from './api'
import { play as sound } from './sound'
import './test-play.css'

export const PRESS_MS = 1_000

export const PRESS_NAMES: Record<TestButton, string[]> = {
  left: ['LEFT', 'FLIPPER'],
  right: ['RIGHT', 'FLIPPER'],
  start: ['START'],
  coin: ['COIN'],
}

// Where each press is ringed, in the machine's 1920x1080.
const RINGS: Record<TestButton, [number, number]> = {
  left: [884, 940],
  right: [1022, 940],
  start: [732, 1022],
  coin: [859, 1022],
}

const SYSTEMS: readonly string[] = [...LEFT_SYSTEMS, ...RIGHT_SYSTEMS]

/** The machine while it is played: as the systems stand, its self-test never yet passed. */
export function playedState(systems: MachineSystem[]): MachineState {
  const state: MachineState = {}
  for (const { name, ok, locked } of systems) {
    const system = name.toUpperCase()
    if (SYSTEMS.includes(system)) state[system as System] = ok ? 'ok' : locked ? 'locked' : 'fault'
  }
  state['SELF-TEST'] = 'fault'
  return state
}

const ALL_OK = Object.fromEntries(SYSTEMS.map((system) => [system, 'ok'])) as MachineState

export default function TestPlay({ test, name }: { test: Extract<TvFinale, { screen: 'test' }>; name: string }) {
  const [at, setAt] = useState(0)
  const pressed = test.phase === 'playing' ? test.pressed : []
  useEffect(() => {
    if (at >= pressed.length) return
    const timer = setTimeout(() => setAt(at + 1), PRESS_MS)
    return () => clearTimeout(timer)
  }, [at, pressed.length])
  const press = pressed[at]
  const lit = test.phase === 'running'
  useEffect(() => {
    if (press) sound('press')
  }, [at])
  const state = test.phase === 'running' || test.phase === 'result' ? ALL_OK : playedState(test.systems)

  return (
    <svg className={`test-play ${press ? `test-press-${press}` : ''}`} viewBox="0 0 1920 1080">
      {/* Keyed by the press, so the same button twice moves twice. */}
      <g key={at} className={test.phase === 'noresponse' ? 'test-dim' : undefined}>
        <Machine state={state} name={name} />
        {press && (
          <>
            <circle className="test-ring" cx={RINGS[press][0]} cy={RINGS[press][1]} r={press === 'left' || press === 'right' ? 66 : 40} />
            {press === 'coin' && <circle className="test-coin" cx={859} cy={1012} r={24} />}
            <text className="test-name" role="status" textAnchor="middle">
              {PRESS_NAMES[press].map((word, i) => (
                <tspan key={word} x={330} y={520 + i * 110}>
                  {word}
                </tspan>
              ))}
            </text>
          </>
        )}
      </g>
      {test.phase === 'noresponse' && (
        <text className="test-silent" role="status" x={960} y={580} textAnchor="middle">
          NO RESPONSE
        </text>
      )}
      {test.phase === 'noresponse' && test.line && (
        <foreignObject x={160} y={660} width={1600} height={300}>
          <p className="test-mock">RUDY: {test.line}</p>
        </foreignObject>
      )}
      {lit && (
        <text className="test-running" role="status" textAnchor="middle">
          <tspan x={330} y={520}>SELF-TEST</tspan>
          <tspan x={330} y={630}>running...</tspan>
        </text>
      )}
    </svg>
  )
}
