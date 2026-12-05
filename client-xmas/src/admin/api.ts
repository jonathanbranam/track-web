import type { Status } from './logic'

export interface Tag {
  publicId: string
  assigned: boolean
  written: boolean
  retired: boolean
  url: string
}

import type { SystemPage } from '../player/system'

export type { Status }

export interface Gift {
  id: number
  /** Null while the gift has no tag. */
  publicId: string | null
  boxId: string
  recipient: string | null
  note: string | null
  paper: string | null
  status: Status
  notes: string | null
  retired: boolean
  url: string | null
  scans: { userId: number; userName: string; scannedAt: string }[]
}

export interface GiftChanges {
  recipient: string | null
  note: string | null
  paper: string | null
  status: Status
  notes: string | null
}

/** What happens to the tag a gift had when it gets another. */
export type OldTag = 'retire' | 'free'

/** The server's "the next tag scanned is for this gift". */
export interface Armed {
  gift: Gift
  oldTag: OldTag
  secondsLeft: number
}

export interface Player {
  name: string
  userId: number
}

/** The 'Branams' group without the admin; groupFound is false when there is no such group. */
export interface Family {
  groupFound: boolean
  players: Player[]
  /** Names a gift can be for. */
  recipients: string[]
}

export interface SystemSettings {
  systemName: string
  goodAiName: string
  stageDates: { failing: string; takeover: string; restored: string }
  lines: { 1: string[]; 2: string[]; 3: string[] }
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
  system: () => request<{ settings: SystemSettings; stage: number }>('/system'),
  saveSystem: (settings: SystemSettings) =>
    request<{ settings: SystemSettings; stage: number }>('/system', 'PUT', settings),
  previewSystem: (stage: string) => request<SystemPage>(`/system/preview/${encodeURIComponent(stage)}`),
  players: () => request<Family>('/players'),
  tags: () => request<{ tags: Tag[] }>('/tags'),
  createTags: (count: number) => request<{ tags: Tag[] }>('/tags', 'POST', { count }),
  tag: (publicId: string) =>
    request<{ publicId: string; retired: boolean; gift: Gift | null }>(`/tags/${encodeURIComponent(publicId)}`),
  deleteTag: (publicId: string) =>
    request<{ deleted: boolean }>(`/tags/${encodeURIComponent(publicId)}`, 'DELETE'),
  nextUnwrittenTag: () => request<{ publicId: string; url: string }>('/tags/next-unwritten', 'POST'),
  markWritten: (publicId: string) => request<{ ok: boolean }>(`/tags/${encodeURIComponent(publicId)}/written`, 'POST'),
  deleteBlankTags: () => request<{ deleted: number }>('/tags/delete-blank', 'POST'),
  setRetired: (publicId: string, retired: boolean) =>
    request<{ retired: boolean }>(`/tags/${encodeURIComponent(publicId)}/${retired ? 'retire' : 'unretire'}`, 'POST'),
  gifts: () => request<{ gifts: Gift[] }>('/gifts'),
  papers: () => request<{ papers: string[] }>('/papers'),
  createGift: (publicId: string) => request<{ gift: Gift }>('/gifts', 'POST', { publicId }),
  createUntaggedGift: (changes: GiftChanges) => request<{ gift: Gift }>('/gifts', 'POST', changes),
  gift: (id: number) => request<{ gift: Gift }>(`/gifts/${id}`),
  armed: () => request<{ armed: Armed | null }>('/arm'),
  arm: (id: number, oldTag: OldTag) => request<{ armed: Armed }>(`/gifts/${id}/arm`, 'POST', { oldTag }),
  disarm: () => request<{ armed: null }>('/arm', 'DELETE'),
  linkTag: (id: number, publicId: string, oldTag: OldTag) =>
    request<{ gift: Gift }>(`/gifts/${id}/tag`, 'POST', { publicId, oldTag }),
  setPaper: (id: number, paper: string | null) => request<{ gift: Gift }>(`/gifts/${id}`, 'PATCH', { paper }),
  deleteGift: (id: number) => request<{ deleted: boolean }>(`/gifts/${id}`, 'DELETE'),
  importGifts: (gifts: unknown) => request<{ gifts: Gift[] }>('/gifts/import', 'POST', { gifts }),
  updateGift: (id: number, changes: GiftChanges) =>
    request<{ gift: Gift }>(`/gifts/${id}`, 'PATCH', changes),
  setGiftRetired: (id: number, retired: boolean) =>
    request<{ gift: Gift }>(`/gifts/${id}/${retired ? 'retire' : 'unretire'}`, 'POST'),
  giftByBoxId: (boxId: string) => request<{ gift: Gift }>(`/gifts/box/${encodeURIComponent(boxId)}`),
}
