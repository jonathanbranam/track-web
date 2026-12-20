import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { pollWhileVisible } from './poll'

describe('pollWhileVisible', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  const fakePage = () => {
    let listener: (() => void) | undefined
    return {
      hidden: false,
      addEventListener: (_: string, l: unknown) => (listener = l as () => void),
      removeEventListener: () => (listener = undefined),
      show(visible: boolean) {
        this.hidden = !visible
        listener?.()
      },
    }
  }

  it('runs now and then, rests while hidden and ends when stopped', () => {
    const page = fakePage()
    const run = vi.fn()
    const stop = pollWhileVisible(run, 1000, page)
    vi.advanceTimersByTime(2000)
    expect(run).toHaveBeenCalledTimes(3)
    // Only the first run of a showing is marked as just shown.
    expect(run.mock.calls).toEqual([[true], [false], [false]])

    page.show(false)
    vi.advanceTimersByTime(10000)
    expect(run).toHaveBeenCalledTimes(3)

    page.show(true)
    vi.advanceTimersByTime(1000)
    expect(run).toHaveBeenCalledTimes(5)

    stop()
    page.show(true)
    vi.advanceTimersByTime(10000)
    expect(run).toHaveBeenCalledTimes(5)
  })
})
