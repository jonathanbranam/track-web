import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createChecker, createRouteWatch, TERMINAL_CHECK_MS, watchPage, type Answer } from './checker'
import { busyPath, newRelease } from './logic'

const own = { sha: 'aaa1111', commitTime: '2026-12-19T10:00:00-05:00' }
const later = { sha: 'bbb2222', commitTime: '2026-12-20T10:00:00-05:00' }

/** One open page, with what survives its reloads in `tab`. */
function open(tab = new Map<string, string>(), who: { admin?: boolean; terminal?: boolean } = {}) {
  const server: Answer & { down?: boolean } = { release: own, day: '2026-12-19' }
  const page = { busy: false, bar: false, reload: vi.fn() }
  const check = createChecker({
    own,
    ask: async () => {
      if (server.down) throw new Error('down')
      return { release: server.release, day: server.day }
    },
    context: () => ({ admin: !!who.admin, terminal: !!who.terminal, busy: () => page.busy }),
    showBar: (show) => (page.bar = show),
    reload: page.reload,
    store: () => ({ getItem: (k) => tab.get(k) ?? null, setItem: (k, v) => void tab.set(k, v) }),
  })
  return { server, page, check, tab }
}

describe('a new release', () => {
  it('reloads a page just shown, and waits with a bar under one being looked at', async () => {
    const { server, page, check } = open()
    await check(true)
    expect(page).toMatchObject({ bar: false })
    server.release = later
    await check(false)
    expect(page.bar).toBe(true)
    expect(page.reload).not.toHaveBeenCalled()
    await check(true)
    expect(page.reload).toHaveBeenCalledTimes(1)
  })

  it('only shows the bar while the page is busy', async () => {
    const { server, page, check } = open()
    server.release = later
    page.busy = true
    await check(true)
    expect(page.bar).toBe(true)
    expect(page.reload).not.toHaveBeenCalled()
  })

  it('reloads once only, also when the old page comes back from a cache', async () => {
    const first = open()
    first.server.release = later
    await first.check(true)
    expect(first.page.reload).toHaveBeenCalledTimes(1)
    const again = open(first.tab)
    again.server.release = later
    await again.check(true)
    await again.check(true)
    expect(again.page.reload).not.toHaveBeenCalled()
    expect(again.page.bar).toBe(true)
    // A release after that one is news again.
    again.server.release = { sha: 'ccc3333', commitTime: '2026-12-21T10:00:00-05:00' }
    await again.check(true)
    expect(again.page.reload).toHaveBeenCalledTimes(1)
  })

  it('is not taken from an unknown sha, an error or a half done deploy', async () => {
    const { server, page, check } = open()
    server.release = { sha: 'unknown', commitTime: null }
    await check(true)
    server.release = later
    server.down = true
    await check(true)
    server.down = false
    server.release = { sha: 'old0000', commitTime: '2026-12-18T10:00:00-05:00' }
    await check(true)
    expect(page.reload).not.toHaveBeenCalled()
    expect(page.bar).toBe(false)
    expect(newRelease({ sha: 'unknown', commitTime: null }, later)).toBeNull()
  })
})

describe('a new game day', () => {
  it('reloads once', async () => {
    const first = open()
    await first.check(true)
    first.server.day = '2026-12-20'
    await first.check(true)
    expect(first.page.reload).toHaveBeenCalledTimes(1)
    // The old page again, opened before the day turned.
    const again = open(first.tab)
    await again.check(true)
    again.server.day = '2026-12-20'
    await again.check(true)
    expect(again.page.reload).not.toHaveBeenCalled()
    expect(again.page.bar).toBe(true)
  })
})

describe('the admin and the Terminal', () => {
  it('never reloads an admin page', async () => {
    const { server, page, check } = open(undefined, { admin: true })
    server.release = later
    await check(true)
    expect(page.reload).not.toHaveBeenCalled()
    expect(page.bar).toBe(true)
  })

  it('reloads the Terminal by itself, but not during a finale game', async () => {
    const { server, page, check } = open(undefined, { terminal: true })
    await check(true)
    server.release = later
    page.busy = true
    await check(false)
    expect(page.reload).not.toHaveBeenCalled()
    expect(page.bar).toBe(false)
    page.busy = false
    await check(false)
    expect(page.reload).toHaveBeenCalledTimes(1)
  })

  it('takes a new day on the Terminal a check later, so the takeover scene can play', async () => {
    const { server, page, check } = open(undefined, { terminal: true })
    await check(true)
    server.day = '2026-12-20'
    await check(false)
    expect(page.reload).not.toHaveBeenCalled()
    await check(false)
    expect(page.reload).toHaveBeenCalledTimes(1)
  })

  it('does not reload when the browser cannot remember that it did', async () => {
    const reload = vi.fn()
    const showBar = vi.fn()
    const check = createChecker({
      own,
      ask: async () => ({ release: later, day: '2026-12-19' }),
      context: () => ({ admin: false, terminal: true, busy: () => false }),
      showBar,
      reload,
      store: () => {
        throw new Error('no storage')
      },
    })
    await check(true)
    expect(reload).not.toHaveBeenCalled()
    expect(showBar).toHaveBeenCalledWith(true)
  })
})

describe('when a page checks', () => {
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

  it('makes no timed check on a player or admin page, only on opening and being shown again', () => {
    const page = fakePage()
    const check = vi.fn()
    const stop = watchPage(check, false, page)
    vi.advanceTimersByTime(60 * 60_000)
    expect(check.mock.calls).toEqual([[true]])
    page.show(false)
    expect(check).toHaveBeenCalledTimes(1)
    page.show(true)
    expect(check.mock.calls).toEqual([[true], [true]])
    stop()
    page.show(true)
    expect(check).toHaveBeenCalledTimes(2)
  })

  it('checks on the Terminal every 5 minutes', () => {
    const check = vi.fn()
    const stop = watchPage(check, true, fakePage())
    expect(TERMINAL_CHECK_MS).toBe(5 * 60_000)
    vi.advanceTimersByTime(TERMINAL_CHECK_MS - 1)
    expect(check.mock.calls).toEqual([[true]])
    vi.advanceTimersByTime(1)
    expect(check.mock.calls).toEqual([[true], [false]])
    stop()
  })

  it('takes a move to another page as a moment, not the page it opened on', () => {
    const moved = createRouteWatch('/')
    expect(moved('/')).toBe(false)
    expect(moved('/hunt')).toBe(true)
    expect(moved('/hunt')).toBe(false)
    expect(moved('/')).toBe(true)
  })
})

it('counts games, finale play and scan results as busy, not the lists', () => {
  for (const path of ['/words/2026-12-19', '/snowflake/2026-12-19', '/connections/3', '/order/1', '/play', '/decoder', '/g/abc', '/c/abc', '/found/x', '/present/AB']) {
    expect(busyPath(path), path).toBe(true)
  }
  for (const path of ['/', '/words', '/snowflake', '/connections', '/hunt', '/day/2026-12-19']) expect(busyPath(path), path).toBe(false)
})
