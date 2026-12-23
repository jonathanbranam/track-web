// A green dot for each repaired system, on the TV: from the outer side of its
// box, split in two round it, joined again on the inner side, then along its line
// into the machine; a pause, and again. The right column's run the other way, as
// its boxes are mirrored. Each has its own length of loop, so no two keep step.
import { useLayoutEffect, useRef } from 'react'
import { LEFT_SYSTEMS, type System } from './Machine'
import { CARD_WIDTH, LEFT_EDGE, RIGHT_EDGE, linePoints } from './RepairScreen'

type Point = [number, number]
/** A system, its card's middle height and its card's height. */
export type DotBox = readonly [System, number, number]

/** Stage pixels a second. */
const SPEED = 520
const PAUSE_MS = 1_600

/** The two ways a dot's halves go: over the box and under it, then both down the line. */
export function dotPaths([system, y, height]: DotBox): [Point[], Point[]] {
  const left = (LEFT_SYSTEMS as readonly string[]).includes(system)
  const inner = left ? LEFT_EDGE : RIGHT_EDGE
  const outer = left ? inner - CARD_WIDTH : inner + CARD_WIDTH
  const line = linePoints(system, y)
  const round = (edge: number): Point[] => [[outer, y], [outer, edge], [inner, edge], ...line]
  return [round(y - height / 2), round(y + height / 2)]
}

const lengthTo = (points: Point[]) =>
  points.reduce<number[]>((all, [x, y], i) => (i ? [...all, all[i - 1] + Math.hypot(x - points[i - 1][0], y - points[i - 1][1])] : [0]), [])

/** One loop of one half: the travel, then hidden for the pause. */
export function dotFrames(points: Point[]) {
  const at = lengthTo(points)
  const total = at[at.length - 1]
  const travelMs = (total / SPEED) * 1000
  const duration = travelMs + PAUSE_MS
  const move = ([x, y]: Point) => `translate(${x}px, ${y}px)`
  const share = travelMs / duration
  const frames = [
    ...points.map((point, i) => ({ transform: move(point), opacity: 1, offset: (at[i] / total) * share })),
    { transform: move(points[points.length - 1]), opacity: 0, offset: share + 0.001 },
    { transform: move(points[0]), opacity: 0, offset: 1 },
  ]
  return { frames, duration }
}

export default function RepairDots({ boxes }: { boxes: DotBox[] }) {
  const layer = useRef<HTMLDivElement>(null)
  const key = JSON.stringify(boxes)
  useLayoutEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    const dots = layer.current?.querySelectorAll<HTMLElement>('.repair-dot') ?? []
    const running = boxes.flatMap((box, i) =>
      dotPaths(box).flatMap((points, half) => {
        const dot = dots[i * 2 + half]
        if (!dot?.animate) return []
        const { frames, duration } = dotFrames(points)
        // Started at different places in its loop.
        return [dot.animate(frames, { duration, delay: -((i * 1370) % duration), iterations: Infinity })]
      })
    )
    return () => running.forEach((animation) => animation.cancel())
  }, [key])
  return (
    <div ref={layer} aria-hidden="true">
      {boxes.flatMap(([system]) =>
        [0, 1].map((half) => (
          <div key={`${system}${half}`} className="repair-dot">
            <span />
          </div>
        ))
      )}
    </div>
  )
}
