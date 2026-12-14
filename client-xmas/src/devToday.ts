// The development-only fake today, as the server last reported it. It arrives
// with the phase (asked for on every page) and is null in production.
import { useSyncExternalStore } from 'react'

let current: string | null = null
const listeners = new Set<() => void>()

export function publishDevToday(date: string | null) {
  if (date === current) return
  current = date
  listeners.forEach((listener) => listener())
}

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function useDevToday(): string | null {
  return useSyncExternalStore(subscribe, () => current)
}
