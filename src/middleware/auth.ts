import { createMiddleware } from 'hono/factory'
import { getCookie } from 'hono/cookie'
import { createHash } from 'crypto'
import { hashSessionToken, SESSION_COOKIE } from '../utils/session'
import type { IApiTokenRepository, ISessionRepository } from '../repositories/interfaces'
import type { AppEnv } from '../types'

// Resolve a cookie session: hash the opaque token, look up a live row, reject if
// missing or expired. Returns the owning userId or null.
function resolveSession(sessionRepo: ISessionRepository, token: string | undefined): number | null {
  if (!token) return null
  const session = sessionRepo.findByHash(hashSessionToken(token))
  if (!session || session.expiresAt <= new Date().toISOString()) return null
  return session.userId
}

export function createSessionMiddleware(sessionRepo: ISessionRepository) {
  return createMiddleware<AppEnv>(async (c, next) => {
    const userId = resolveSession(sessionRepo, getCookie(c, SESSION_COOKIE))
    if (userId === null) return c.json({ error: 'Unauthorized' }, 401)
    c.set('userId', userId)
    await next()
  })
}

// Admin = the single owner account, user 1. Requires a valid session AND
// userId === 1; non-admins get 403, unauthenticated requests get 401.
export function createRequireAdminMiddleware(sessionRepo: ISessionRepository) {
  return createMiddleware<AppEnv>(async (c, next) => {
    const userId = resolveSession(sessionRepo, getCookie(c, SESSION_COOKIE))
    if (userId === null) return c.json({ error: 'Unauthorized' }, 401)
    if (userId !== 1) return c.json({ error: 'Forbidden' }, 403)
    c.set('userId', userId)
    await next()
  })
}

// The only place an API key is accepted, so what a key may do is decided here. A
// read-only key may only GET or HEAD; anything else is refused before any handler.
function checkApiToken(
  tokenRepo: IApiTokenRepository,
  authHeader: string,
  method: string
): { userId: number } | { status: 401 | 403; error: string } {
  const hash = createHash('sha256').update(authHeader.slice(7)).digest('hex')
  const token = tokenRepo.findByHash(hash)
  if (!token || token.expiresAt <= new Date().toISOString()) return { status: 401, error: 'Unauthorized' }
  if (token.readOnly && method !== 'GET' && method !== 'HEAD') {
    return { status: 403, error: 'This API key is read-only: only GET and HEAD requests are allowed' }
  }
  return { userId: token.userId }
}

export function createAuthMiddleware(tokenRepo: IApiTokenRepository, sessionRepo: ISessionRepository) {
  return createMiddleware<AppEnv>(async (c, next) => {
    const authHeader = c.req.header('Authorization')
    if (authHeader?.startsWith('Bearer ')) {
      const key = checkApiToken(tokenRepo, authHeader, c.req.method)
      if ('error' in key) return c.json({ error: key.error }, key.status)
      c.set('userId', key.userId)
      await next()
      return
    }

    const userId = resolveSession(sessionRepo, getCookie(c, SESSION_COOKIE))
    if (userId === null) return c.json({ error: 'Unauthorized' }, 401)
    c.set('userId', userId)
    await next()
  })
}

// Admin by session cookie, or by a valid unexpired Bearer token of user 1. For the
// xmas gift admin routes only (tw-3gsy), so an agent can manage gifts; every other
// admin router stays cookie-only (createRequireAdminMiddleware), so a token cannot
// deploy or restore. A Bearer header decides alone: bad or expired is 401, never
// a fall back to the cookie. Non-admin is 403.
export function createRequireAdminOrAdminTokenMiddleware(tokenRepo: IApiTokenRepository, sessionRepo: ISessionRepository) {
  return createMiddleware<AppEnv>(async (c, next) => {
    let userId: number | null
    const authHeader = c.req.header('Authorization')
    if (authHeader?.startsWith('Bearer ')) {
      const key = checkApiToken(tokenRepo, authHeader, c.req.method)
      if ('error' in key && key.status === 403) return c.json({ error: key.error }, 403)
      userId = 'userId' in key ? key.userId : null
    } else {
      userId = resolveSession(sessionRepo, getCookie(c, SESSION_COOKIE))
    }
    if (userId === null) return c.json({ error: 'Unauthorized' }, 401)
    if (userId !== 1) return c.json({ error: 'Forbidden' }, 403)
    c.set('userId', userId)
    await next()
  })
}
