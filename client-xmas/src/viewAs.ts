// The player the admin is viewing as. Kept in localStorage because scanning a tag
// opens a new tab. The server honours it for the admin only.
const KEY = 'xmas.viewAs'

export interface ViewAs {
  userId: number
  name: string
}

type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

export function loadViewAs(store: Store = localStorage): ViewAs | null {
  try {
    const value = JSON.parse(store.getItem(KEY) ?? 'null')
    return Number.isInteger(value?.userId) && typeof value.name === 'string' ? value : null
  } catch {
    return null
  }
}

export function saveViewAs(viewAs: ViewAs | null, store: Store = localStorage): void {
  if (viewAs) store.setItem(KEY, JSON.stringify(viewAs))
  else store.removeItem(KEY)
}

export function scansUrl(viewAs?: number, ref?: string): string {
  const path = ref === undefined ? '/api/xmas/scans' : `/api/xmas/scans/${encodeURIComponent(ref)}`
  return viewAs === undefined ? path : `${path}?viewAs=${viewAs}`
}
