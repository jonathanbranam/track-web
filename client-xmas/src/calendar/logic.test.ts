import { describe, it, expect } from 'vitest'
import type { CalendarDay } from './api'
import { calendarCells, countdown, hasDayPage, itemLink } from './logic'

const day = (date: string, state: CalendarDay['state'] = 'empty'): CalendarDay => ({ date, state })

describe('advent calendar', () => {
  it('lays two weeks out Sunday to Saturday, blank after Christmas', () => {
    const days = Array.from({ length: 13 }, (_, i) => day(`2026-12-${13 + i}`))
    const cells = calendarCells(days)
    expect(cells).toHaveLength(14)
    expect(cells[0]?.date).toBe('2026-12-13')
    expect(cells[12]?.date).toBe('2026-12-25')
    expect(cells[13]).toBeNull()
  })

  it('pads a start in the middle of a week', () => {
    const cells = calendarCells([day('2026-12-16'), day('2026-12-17')])
    expect(cells.map((c) => c?.date ?? null)).toEqual([null, null, null, '2026-12-16', '2026-12-17', null, null])
    expect(calendarCells([])).toEqual([])
  })

  it('opens only days with something on them', () => {
    const states = ['future', 'empty', 'untouched', 'partial', 'done'] as const
    expect(states.map((s) => hasDayPage(day('2026-12-13', s)))).toEqual([false, false, true, true, true])
  })

  it('counts down and links each item', () => {
    expect([12, 1, 0].map(countdown)).toEqual(['12 days until Christmas', '1 day until Christmas', 'Merry Christmas!'])
    expect(itemLink({ kind: 'word', status: 'new' }, '2026-12-13').to).toBe('/words/2026-12-13')
    expect(itemLink({ kind: 'connections', id: 4, part: null, status: 'new' }, '2026-12-13').to).toBe('/connections/4')
    expect(itemLink({ kind: 'connections', id: 4, part: 2, status: 'new' }, '2026-12-13').name).toBe(
      "Rudy's files (Connections) (2)"
    )
    expect(itemLink({ kind: 'clue', status: 'new' }, '2026-12-13').to).toBe('/hunt')
  })
})
