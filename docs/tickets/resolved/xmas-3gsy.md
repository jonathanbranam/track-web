---
id: tw-3gsy
title: "Xmas: let an API token (user 1) use the gift admin API, for the notes aide"
kind: feature
created: 2026-12-06
created_by: external:aide
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-12-06T21:02:01Z
---

## The ask

The human, 2026-12-06 ~4:00 PM ET (verbatim):

> i'd like to have an API for this, similar to the Trips API that I can author a token for (or use that one) and have an agent (specifically the aide@notes) interact with the site. in particular to help me catalog gifts; update status, and query the site to check on gift management. the primary thing would be gift management to begin with as an API endpoints.

### What aide found

The gift endpoints already exist under `/api/xmas/admin/` (listed in `openapi.yaml`): list gifts, look up by box ID, create/edit (status, paper, recipient, notes, tag location), import JSON, papers, retire/unretire, link a tag. Bearer tokens already authenticate ordinary routes (`createAuthMiddleware`). The gap is that `createRequireAdminMiddleware` (`src/middleware/auth.ts`) only reads the session cookie, so a token for user 1 gets 401 on every `/admin/*` route.

### What to do

- Let the xmas admin routes (`router.use('/admin/*', ...)` in `src/routes/xmas.ts`) accept a valid, unexpired Bearer token whose user is 1, as well as the session cookie. **Only the xmas admin routes:** the other admin routers (deploy, backups, users, logs) stay cookie-only, so a token handed to an agent can't deploy or restore. Aide chose this default; the human can widen it.
- Non-admin tokens still get 403; bad or expired tokens get 401.
- Tests: an xmas admin gift route with a user-1 token returns 200; with a user-2 token 403; with no or expired token 401; a non-xmas admin route (for example `/api/admin/backups`) with a user-1 token is still 401.
- Docs for agents: a short "Gift management API" section in `llm-context.md` (served at `/api/llm-context.md`). Cover how to authenticate (`Authorization: Bearer <token>`), the gift fields and status values, and example calls for the common jobs: list gifts, find by box ID, create or update a gift (status, paper, recipient, notes, tag location), import JSON, list papers. Check that `openapi.yaml` has request and response bodies for those gift routes; fill any gaps.
- Token creation already exists: the Admin app's API tokens screen, or `npm run admin -- tokens:create --user-id 1 --label "notes aide xmas" --days <1-180>`. No new token type.

Not in scope: new query or filter endpoints (the agent can filter the gift list itself), and token scopes.
