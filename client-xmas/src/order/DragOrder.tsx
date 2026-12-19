// A list the user puts in order, by dragging a row or with its up and down
// buttons. It knows nothing of what the items are (the finale quiz is to use it
// too). Rows keep their places in the page while one is dragged and only look
// moved, so a touch drag is never cut off by the list redrawing.
import { useRef, useState } from 'react'
import { dropIndex, move } from './move'

export interface OrderItem {
  id: string
  name: string
}

interface Props {
  items: OrderItem[]
  onChange: (items: OrderItem[]) => void
  disabled?: boolean
}

interface Drag {
  pointer: number
  from: number
  to: number
  startY: number
  dy: number
  middles: number[]
  /** How far a row moves to make room. */
  step: number
}

const GAP = 8

export default function DragOrder({ items, onChange, disabled }: Props) {
  const list = useRef<HTMLOListElement>(null)
  const [drag, setDrag] = useState<Drag | null>(null)

  const start = (from: number) => (e: React.PointerEvent<HTMLElement>) => {
    if (disabled || drag || e.button !== 0) return
    e.currentTarget.setPointerCapture(e.pointerId)
    const rects = [...list.current!.children].map((row) => row.getBoundingClientRect())
    const middles = rects.map((r) => r.top + r.height / 2)
    setDrag({ pointer: e.pointerId, from, to: from, startY: e.clientY, dy: 0, middles, step: rects[from].height + GAP })
  }
  const during = (e: React.PointerEvent) => {
    if (!drag || e.pointerId !== drag.pointer) return
    const dy = e.clientY - drag.startY
    setDrag({ ...drag, dy, to: dropIndex(drag.middles, drag.from, drag.middles[drag.from] + dy) })
  }
  const drop = (e: React.PointerEvent) => {
    if (!drag || e.pointerId !== drag.pointer) return
    setDrag(null)
    if (!disabled && drag.to !== drag.from) onChange(move(items, drag.from, drag.to))
  }

  const shift = (i: number) => {
    if (!drag) return 0
    if (i === drag.from) return drag.dy
    if (i > drag.from && i <= drag.to) return -drag.step
    return i < drag.from && i >= drag.to ? drag.step : 0
  }

  const button = 'h-11 w-11 shrink-0 rounded-lg bg-gray-700 text-lg disabled:opacity-30'
  return (
    <ol ref={list} className="flex flex-col" style={{ gap: GAP }}>
      {items.map((item, i) => (
        <li
          key={item.id}
          className={`flex items-center gap-2 rounded-xl border-2 bg-gray-800 pr-2 ${drag?.from === i ? 'relative z-10 border-yellow-300' : 'border-gray-600'}`}
          style={{ transform: `translateY(${shift(i)}px)`, transition: drag && drag.from !== i ? 'transform 0.15s' : undefined }}
        >
          <div
            data-drag
            className={`flex min-h-14 min-w-0 flex-1 select-none items-center gap-3 px-3 py-2 ${disabled ? '' : 'cursor-grab touch-none'}`}
            style={{ WebkitTouchCallout: 'none' }}
            onPointerDown={start(i)}
            onPointerMove={during}
            onPointerUp={drop}
            onPointerCancel={() => setDrag(null)}
          >
            <span aria-hidden="true" className="text-xl text-gray-400">=</span>
            <span className="text-gray-400">{i + 1}.</span>
            <span className="min-w-0 break-words text-lg font-semibold">{item.name}</span>
          </div>
          <button type="button" className={button} aria-label={`Move ${item.name} up`} disabled={disabled || i === 0} onClick={() => onChange(move(items, i, i - 1))}>
            &uarr;
          </button>
          <button type="button" className={button} aria-label={`Move ${item.name} down`} disabled={disabled || i === items.length - 1} onClick={() => onChange(move(items, i, i + 1))}>
            &darr;
          </button>
        </li>
      ))}
    </ol>
  )
}
