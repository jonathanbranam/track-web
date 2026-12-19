// The development-only fake today, as the server last reported it. It arrives
// with the phase (asked for on every page) and is null in production.
import { useSyncExternalStore } from 'react'

export interface DevToday {
  date: string
  /** 'HH:mm' Eastern, when a time is set. */
  time: string | null
}

let current: DevToday | null = null
const listeners = new Set<() => void>()

export function publishDevToday(date: string | null, time: string | null = null) {
  if (date === (current?.date ?? null) && time === (current?.time ?? null)) return
  current = date === null ? null : { date, time }
  listeners.forEach((listener) => listener())
}

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function useDevToday(): DevToday | null {
  return useSyncExternalStore(subscribe, () => current)
}
