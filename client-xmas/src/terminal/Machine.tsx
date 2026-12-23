// The GIFTNET's pinball machine, drawn in a 1920x1080 space (an <svg> with that
// viewBox holds it). Each part is shown broken or repaired by its system's state,
// and has a class of its own so that it can be animated:
// machine-score, -screen, -speaker, -lamp (each), -flipper-left, -flipper-right,
// -plunger, -wiring, -test, -start, -coin, -module (each).
// A part that moves has no SVG transform of its own, so a CSS transform works.
// A part with a fault is in motion and gives nothing away (frames.ts, machine.css);
// one not open is still, and one repaired is steady and lit.
import { useEffect, useRef } from 'react'
import { LAMPS, LAMP_FRAME_MS, SCORE_FRAME_MS, lampFrame, scoreFrame } from './frames'
import './machine.css'

export { LAMPS }

export const LEFT_SYSTEMS = ['POWER', 'SOUND', 'LAMPS', 'MECHANICAL'] as const
export const RIGHT_SYSTEMS = ['DISPLAY', 'WIRING', 'SELF-TEST', 'MEMORY'] as const
export type System = (typeof LEFT_SYSTEMS)[number] | (typeof RIGHT_SYSTEMS)[number]
export type SystemState = 'fault' | 'ok' | 'locked'
/** A system that is not named is as one not open. */
export type MachineState = Partial<Record<System, SystemState>>

export const COLORS: Record<SystemState, string> = { fault: '#ff4d3d', ok: '#3ddc84', locked: '#55526b' }

/** Where each system's line ends on the machine. */
export const PINS: Record<System, [number, number]> = {
  POWER: [684, 130],
  SOUND: [676, 287],
  LAMPS: [786, 560],
  MECHANICAL: [862, 968],
  DISPLAY: [1236, 130],
  WIRING: [1240, 520],
  'SELF-TEST': [1040, 1000],
  MEMORY: [1216, 1022],
}

// The score display's seven segments, lit after the repair as "906". Before it
// they flicker (scoreFrame), and are dark while not open.
const SEGMENTS: Record<string, [number, number, number, number]> = {
  a: [8, 0, 52, 0],
  b: [60, 8, 60, 52],
  c: [60, 68, 60, 112],
  d: [8, 120, 52, 120],
  e: [0, 68, 0, 112],
  f: [0, 8, 0, 52],
  g: [8, 60, 52, 60],
}
export const SCORE_FIXED = ['abcdfg', 'abcdef', 'acdefg']

/** All lit once LAMPS is repaired; before that none stays lit. */
export const lampLit = (state: SystemState | undefined) => state === 'ok'

// Calls `paint` with the next frame's number for as long as the part is drawn.
// It changes the drawing itself: nothing is rendered again for a frame.
function useFlicker(ms: number, paint: (parts: NodeListOf<SVGElement>, frame: number) => void) {
  const ref = useRef<SVGGElement>(null)
  const painter = useRef(paint)
  painter.current = paint
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let frame = 0
    const timer = setInterval(() => {
      const parts = ref.current?.querySelectorAll<SVGElement>('[data-flicker]')
      if (parts) painter.current(parts, ++frame)
    }, ms)
    return () => clearInterval(timer)
  }, [ms])
  return ref
}

const segmentLine = (digit: number, [x1, y1, x2, y2]: [number, number, number, number]) => ({
  x1: 712 + digit * 78 + x1 * 0.85,
  y1: 98 + y1 * 0.88,
  x2: 712 + digit * 78 + x2 * 0.85,
  y2: 98 + y2 * 0.88,
  strokeWidth: 10,
  strokeLinecap: 'round' as const,
})

const SCORE_KEYS = [0, 1, 2].flatMap((digit) => Object.keys(SEGMENTS).map((key) => ({ digit, key })))

function ScoreFlicker() {
  const first = scoreFrame(0)
  const ref = useFlicker(SCORE_FRAME_MS, (parts, frame) => {
    const lit = scoreFrame(frame)
    parts.forEach((part, i) => part.setAttribute('opacity', lit[SCORE_KEYS[i].digit].includes(SCORE_KEYS[i].key) ? '1' : '0'))
  })
  return (
    <g ref={ref}>
      {SCORE_KEYS.map(({ digit, key }) => (
        <line key={`${digit}${key}`} data-flicker {...segmentLine(digit, SEGMENTS[key])} stroke="#ff5a2a" opacity={first[digit].includes(key) ? 1 : 0} />
      ))}
    </g>
  )
}

const star = (x: number, y: number) =>
  'M' +
  Array.from({ length: 10 }, (_, i) => {
    const r = i % 2 === 0 ? 25 : 11
    return `${(x + r * Math.sin((i * Math.PI) / 5)).toFixed(1)} ${(y - r * Math.cos((i * Math.PI) / 5)).toFixed(1)}`
  }).join('L') +
  'Z'

function Lamp({ x, y, shape, on }: { x: number; y: number; shape: string; on: boolean }) {
  const paint = { fill: on ? '#ffd34d' : '#24222f', stroke: on ? '#fff6d0' : '#6b6880', strokeWidth: 2 }
  return (
    <g className={on ? 'machine-lamp machine-lamp-on' : 'machine-lamp'}>
      {on && <circle cx={x} cy={y} r={shape === 'O' ? 44 : 34} fill="url(#machine-glow)" />}
      {shape === 'o' || shape === 'O' ? (
        <circle cx={x} cy={y} r={shape === 'O' ? 23 : 15} {...paint} />
      ) : shape === 's' ? (
        <rect x={x - 14} y={y - 14} width={28} height={28} rx={3} {...paint} />
      ) : shape === 'd' ? (
        <path d={`M${x} ${y - 20}L${x + 20} ${y}L${x} ${y + 20}L${x - 20} ${y}Z`} {...paint} />
      ) : shape === 't' ? (
        <path d={`M${x} ${y - 20}L${x + 22} ${y + 15}L${x - 22} ${y + 15}Z`} {...paint} />
      ) : (
        <path d={star(x, y)} {...paint} />
      )}
    </g>
  )
}

// The lamps of a broken playfield, lit ones laid over the dark.
function LampFlicker() {
  const first = lampFrame(0)
  const ref = useFlicker(LAMP_FRAME_MS, (parts, frame) => {
    const lit = lampFrame(frame)
    parts.forEach((part, i) => part.setAttribute('opacity', lit[i] ? '1' : '0'))
  })
  return (
    <g ref={ref}>
      {LAMPS.map(([x, y, shape], i) => (
        <g key={`${x},${y}`} data-flicker opacity={first[i] ? 1 : 0}>
          <Lamp x={x} y={y} shape={shape} on />
        </g>
      ))}
    </g>
  )
}

// A spark at a cut end of the wiring.
const SPARK = 'M0 -15L3 -4L13 -9L5 1L15 7L3 5L2 16L-3 5L-13 10L-5 0L-15 -6L-4 -4Z'

/** Out of step with its neighbours: its own length of cycle and start. */
const uneven = (i: number, seconds: number) => ({ animationDuration: `${(seconds * (1 + ((i * 7) % 5) / 9)).toFixed(2)}s`, animationDelay: `-${(((i * 13) % 17) / 7).toFixed(2)}s` })

// The static on the small screen: the same every time.
const STATIC = (() => {
  let seed = 7
  const next = () => (seed = (seed * 48271) % 2147483647) / 2147483647
  const blocks: { x: number; y: number; fill: string }[] = []
  for (let y = 84; y < 220; y += 8)
    for (let x = 980; x < 1228; x += 14)
      if (next() < 0.45) blocks.push({ x, y, fill: ['#1f4046', '#2c5a62', '#16302f'][Math.floor(next() * 3)] })
  return blocks
})()

export default function Machine({ state, name }: { state: MachineState; name: string }) {
  const ok = (system: System) => state[system] === 'ok'
  const fault = (system: System) => state[system] === 'fault'
  const moving = (system: System, motion: string) => (fault(system) ? motion : undefined)
  return (
    <g className="machine">
      <radialGradient id="machine-glow">
        <stop offset="0" stopColor="#ffd34d" stopOpacity=".55" />
        <stop offset="1" stopColor="#ffd34d" stopOpacity="0" />
      </radialGradient>

      {/* Backbox and cabinet */}
      <rect x={660} y={18} width={600} height={322} rx={16} fill="#15131f" stroke="#8d8aa5" strokeWidth={5} />
      <rect x={690} y={340} width={540} height={724} rx={10} fill="#0f0e18" stroke="#8d8aa5" strokeWidth={5} />
      <text x={960} y={58} fontSize={34} fontWeight={700} textAnchor="middle" letterSpacing={14} fill={ok('POWER') ? '#ffd34d' : '#6b6880'}>
        {name}
      </text>

      <g className="machine-score">
        <rect x={684} y={76} width={264} height={150} rx={8} fill="#1a0604" stroke="#3b394d" strokeWidth={3} />
        {SCORE_KEYS.map(({ digit, key }) => (
          <line
            key={`${digit}${key}`}
            {...segmentLine(digit, SEGMENTS[key])}
            stroke={ok('POWER') && SCORE_FIXED[digit].includes(key) ? '#ff5a2a' : '#3a0d08'}
          />
        ))}
        {fault('POWER') && <ScoreFlicker />}
      </g>

      <g className="machine-screen">
        <rect x={972} y={76} width={264} height={150} rx={8} fill="#0c1a1c" stroke="#3b394d" strokeWidth={3} />
        {ok('DISPLAY') ? (
          <g fill="#7fe9ff" fontSize={34} fontWeight={700} textAnchor="middle">
            <text x={1104} y={140}>{name}</text>
            <text x={1104} y={186}>READY</text>
          </g>
        ) : (
          <>
            <g className={moving('DISPLAY', 'machine-static')}>
              {STATIC.map((b) => (
                <rect key={`${b.x},${b.y}`} x={b.x} y={b.y} width={12} height={5} fill={b.fill} />
              ))}
            </g>
            <text x={1104} y={166} fontSize={36} fontWeight={700} textAnchor="middle" fill="#7fa9b0">NO SIGNAL</text>
          </>
        )}
      </g>

      {[756, 1164].map((cx, side) => (
        <g key={cx} className="machine-speaker">
          {Array.from({ length: 9 }, (_, i) => (
            <rect
              key={i}
              className={ok('SOUND') ? 'machine-beat' : moving('SOUND', 'machine-jitter')}
              style={fault('SOUND') ? uneven(side * 9 + i, 1.4) : ok('SOUND') ? { animationDelay: `-${((i % 5) * 0.16).toFixed(2)}s` } : undefined}
              x={cx - 72 + i * 17}
              y={252}
              width={8}
              height={70}
              rx={4}
              fill={ok('SOUND') ? '#3ddc84' : fault('SOUND') ? '#6b6880' : '#3b394d'}
            />
          ))}
        </g>
      ))}
      {ok('SOUND') ? (
        // One wave longer than the window it shows through, so that it can travel.
        <svg x={896} y={260} width={120} height={54} viewBox="896 260 120 54">
          <path className="machine-wave" d="M856 287 q10 -40 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0" fill="none" stroke="#3ddc84" strokeWidth={5} />
        </svg>
      ) : (
        <line x1={930} y1={286} x2={990} y2={286} stroke={COLORS.fault} strokeWidth={5} strokeLinecap="round" />
      )}

      {/* Playfield */}
      <g transform="translate(710 350) scale(1.13)">
        <path d="M4 556 V196 A216 188 0 0 1 436 196 V556 Z" fill="#15131f" stroke="#8d8aa5" strokeWidth={4} />
        <path d="M402 216 V556" stroke="#8d8aa5" strokeWidth={3} />
        {[132, 188, 242, 298].map((x) => (
          <rect key={x} x={x - 3} y={50} width={6} height={44} rx={3} fill="#3b394d" />
        ))}
        {[[125, 150], [215, 178], [305, 150]].map(([x, y]) => (
          <circle key={x} cx={x} cy={y} r={31} fill="none" stroke="#3b394d" strokeWidth={4} />
        ))}
        <path d="M64 200 V356 M50 412 V488 L120 520 M380 412 V488 L310 520" fill="none" stroke="#3b394d" strokeWidth={3} />
        {LAMPS.map(([x, y, shape]) => (
          <Lamp key={`${x},${y}`} x={x} y={y} shape={shape} on={lampLit(state.LAMPS)} />
        ))}
        {fault('LAMPS') && <LampFlicker />}
        {(['left', 'right'] as const).map((side) => (
          <g key={side} transform={side === 'left' ? 'translate(126 524)' : 'translate(304 524) scale(-1 1)'}>
            <g className={`machine-flipper-${side}`} style={{ transform: `rotate(${ok('MECHANICAL') ? -18 : side === 'left' ? 20 : 48}deg)` }}>
              <rect
                className={moving('MECHANICAL', 'machine-twitch')}
                style={fault('MECHANICAL') ? uneven(side === 'left' ? 0 : 3, 2) : undefined}
                x={-8}
                y={-8}
                width={66}
                height={16}
                rx={8}
                fill={ok('MECHANICAL') ? COLORS.ok : '#c8202b'}
              />
            </g>
          </g>
        ))}
        <g className="machine-plunger">
          <rect x={411} y={470} width={16} height={80} fill="none" stroke="#3b394d" strokeWidth={2.5} />
          <circle cx={419} cy={458} r={9} fill="#8d8aa5" />
        </g>
      </g>

      {/* The wiring loom down the right rail */}
      <g className="machine-wiring" strokeWidth={4} strokeLinecap="round">
        {['#7fb7ff', '#ffb000', '#c98bff'].map((color, i) => {
          const x = 1213 + i * 8
          return ok('WIRING') ? (
            <line key={color} x1={x} y1={372} x2={x} y2={965} stroke={color} />
          ) : (
            <g key={color} stroke={color} opacity={0.6}>
              <line x1={x} y1={372} x2={x} y2={470 + i * 16} />
              <line x1={x} y1={560 - i * 12} x2={x} y2={965} />
            </g>
          )
        })}
        {fault('WIRING') &&
          [0, 1, 2].flatMap((i) =>
            [470 + i * 16, 560 - i * 12].map((y, end) => (
              <g key={`${i}${end}`} transform={`translate(${1213 + i * 8} ${y})`}>
                <path className="machine-spark" style={uneven(i * 2 + end, 1.1)} d={SPARK} fill="#fff3a0" />
              </g>
            ))
          )}
      </g>

      {/* The cabinet's front */}
      <rect x={700} y={990} width={520} height={64} rx={8} fill="#1d1b29" stroke="#3b394d" strokeWidth={3} />
      <g fill="#8d8aa5" fontWeight={700} fontSize={22}>
        <g className="machine-start">
          <circle cx={732} cy={1022} r={18} fill="#3b394d" stroke="#8d8aa5" strokeWidth={3} />
          <text x={758} y={1030}>START</text>
        </g>
        <g className="machine-coin">
          <rect x={852} y={1002} width={14} height={40} rx={4} fill="#0b0a12" stroke="#8d8aa5" strokeWidth={3} />
          <text x={876} y={1030}>COIN</text>
        </g>
        <g className="machine-test">
          <circle cx={1040} cy={1022} r={20} fill={ok('SELF-TEST') ? COLORS.ok : '#3b394d'} stroke="#8d8aa5" strokeWidth={3} />
          {fault('SELF-TEST') && <circle className="machine-test-blink" cx={1040} cy={1022} r={15} fill="#ffb000" />}
          <text x={1012} y={1029} fontSize={18} textAnchor="end">TEST</text>
        </g>
      </g>
      {Array.from({ length: 6 }, (_, i) => (
        <rect
          key={i}
          className={fault('MEMORY') ? 'machine-module machine-empty-flicker' : 'machine-module'}
          style={fault('MEMORY') ? uneven(i, 1.6) : undefined}
          x={1074 + i * 23}
          y={1004}
          width={17}
          height={36}
          rx={3}
          fill={ok('MEMORY') ? COLORS.ok : '#0b0a12'}
          stroke={state.MEMORY === 'fault' ? COLORS.fault : '#6b6880'}
          strokeWidth={2.5}
        />
      ))}
    </g>
  )
}
