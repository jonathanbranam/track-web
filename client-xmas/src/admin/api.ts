export interface Tag {
  publicId: string
  assigned: boolean
  retired: boolean
  url: string
}

export interface Gift {
  id: number
  publicId: string
  boxId: string
  recipient: string | null
  note: string | null
  paper: string | null
  retired: boolean
  url: string
  scans: { userId: number; userName: string; scannedAt: string }[]
}

export interface GiftChanges {
  recipient: string | null
  note: string | null
  paper: string | null
}

export interface Player {
  name: string
  userId: number
}

/** The 'Branams' group without the admin; groupFound is false when there is no such group. */
export interface Family {
  groupFound: boolean
  players: Player[]
}

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message)
  }
}

async function request<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const res = await fetch(`/api/xmas/admin${path}`, {
    method,
    credentials: 'include',
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new ApiError(res.status, typeof data.error === 'string' ? data.error : `Request failed (${res.status})`)
  }
  return data as T
}

export const adminApi = {
  players: () => request<Family>('/players'),
  tags: () => request<{ tags: Tag[] }>('/tags'),
  createTags: (count: number) => request<{ tags: Tag[] }>('/tags', 'POST', { count }),
  tag: (publicId: string) =>
    request<{ publicId: string; retired: boolean; gift: Gift | null }>(`/tags/${encodeURIComponent(publicId)}`),
  deleteTag: (publicId: string) =>
    request<{ deleted: boolean }>(`/tags/${encodeURIComponent(publicId)}`, 'DELETE'),
  deleteBlankTags: () => request<{ deleted: number }>('/tags/delete-blank', 'POST'),
  setRetired: (publicId: string, retired: boolean) =>
    request<{ retired: boolean }>(`/tags/${encodeURIComponent(publicId)}/${retired ? 'retire' : 'unretire'}`, 'POST'),
  gifts: () => request<{ gifts: Gift[] }>('/gifts'),
  papers: () => request<{ papers: string[] }>('/papers'),
  createGift: (publicId: string) => request<{ gift: Gift }>('/gifts', 'POST', { publicId }),
  updateGift: (id: number, changes: GiftChanges) =>
    request<{ gift: Gift }>(`/gifts/${id}`, 'PATCH', changes),
  setGiftRetired: (id: number, retired: boolean) =>
    request<{ gift: Gift }>(`/gifts/${id}/${retired ? 'retire' : 'unretire'}`, 'POST'),
  giftByBoxId: (boxId: string) => request<{ gift: Gift }>(`/gifts/box/${encodeURIComponent(boxId)}`),
}
