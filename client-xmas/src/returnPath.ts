// LoginPage always lands on "/", so a scanned gift URL is kept here across login.
const KEY = 'xmas.returnPath'

type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

export function isGiftPath(path: string): boolean {
  return /^\/[gc]\/[^/]+\/?$/.test(path)
}

export function rememberGiftPath(path: string, store: Store = sessionStorage): void {
  if (isGiftPath(path)) store.setItem(KEY, path)
}

export function pendingGiftPath(store: Store = sessionStorage): string | null {
  const path = store.getItem(KEY)
  return path && isGiftPath(path) ? path : null
}

export function forgetGiftPath(store: Store = sessionStorage): void {
  store.removeItem(KEY)
}
