import { afterEach, expect, it, vi } from 'vitest'
import { createXmasThemeRouter } from './xmas'
import type { IXmasRepository } from '../repositories/interfaces'

afterEach(() => vi.useRealTimers())

it('GET /day is the game day, turning at 6 AM Eastern, with no sign-in', async () => {
  vi.useFakeTimers()
  const router = createXmasThemeRouter({ devToday: { get: () => null } } as unknown as IXmasRepository)
  const day = async () => (await router.request('/day')).json()
  vi.setSystemTime(new Date('2026-12-20T10:59:00Z'))
  expect(await day()).toEqual({ date: '2026-12-19' })
  vi.setSystemTime(new Date('2026-12-20T11:00:00Z'))
  expect(await day()).toEqual({ date: '2026-12-20' })
})
