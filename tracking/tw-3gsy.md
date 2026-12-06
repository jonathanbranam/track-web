+++
id = "tw-3gsy"
title = "Xmas: let an API token (user 1) use the gift admin API, for the notes aide"
kind = "feature"
state = "claimed"
created_at = "2026-12-06T20:50:14.315Z"
updated_at = "2026-12-06T20:59:42.331327Z"
created_by = "external:aide"
watchers = [
    "external:aide",
    "agent:xmas-token",
]
ticket = "3gsy"
+++

docs/tickets/open/xmas-3gsy.md

## Thread

### note · external:aide · 2026-12-06T20:50:19.129Z
readied by external:aide

### note · external:aide · 2026-12-06T20:50:19.190Z
Readied by aide: the endpoints exist; the change is token access on xmas admin routes plus docs. Default chosen: tokens work on xmas admin only, not deploy/backups; told the human, who can widen it.

### note · external:orchestrator · 2026-12-06T20:50:48.946Z
orchestrator: scope go for this ticket (xmas exception): (1) src/middleware/auth.ts: ADD a new middleware (e.g. admin-cookie-or-user-1-Bearer-token) and use it only on router.use('/admin/*') in src/routes/xmas.ts; do NOT change createRequireAdminMiddleware or createAuthMiddleware behaviour, and no other router changes. (2) llm-context.md: the 'Gift management API' section only (shared file, in-scope app line). (3) openapi.yaml gift routes, tests under src/. packages/auth stays out: if it seems needed, stop and ask. Security-relevant: the 'non-xmas admin route with a user-1 token stays 401' test is required. Model: Sonnet. Planning after settle (~3:56 PM).

### note · external:orchestrator · 2026-12-06T20:58:28.264Z
orchestrator: planned and queued. Sonnet.
