---
id: tw-6pr7
title: "Admin Logs: output, error and deploy logs empty on production"
kind: bug
created: 2026-12-13
created_by: external:advisor
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
---

## The ask

Find out why the Admin app's Logs page on production shows the output, error and deploy logs
as empty while the backup log has content, and fix it.

The human, 2026-12-13 (verbatim):

> A funny thing on the admin side: the output, error, and deploy logs are all empty, but I do have backup logs. I don't know if that's an intermittent thing because the deploy is happening or some other reason, but let's file a ticket to investigate. I can log in if needed and look around.

## Context

- Seen on production (admin.branam.us, Logs) on 2026-12-13, around the dev->main push of that
  day; a deploy may have been running.
- `src/routes/admin/logs.ts` reads a fixed allowlist from `join(process.cwd(), 'logs')`:
  `out.log`, `error.log`, `deploy.log`, `export-push.log`. A missing file returns `''`, which
  looks the same as an empty one.
- `out.log` / `error.log` are written by PM2 (`ecosystem.config.cjs`, `./logs/...`);
  `deploy.log` by `src/lib/deploy.ts` (resolved from `APP_DIR`) and `scripts/build-deploy.sh`;
  `export-push.log` by the backup cron. Worth checking: PM2 log rotation or flush, the deploy
  recreating or truncating files, and `process.cwd()` vs `APP_DIR`.
- Agents have no access to the production host or its cookie-only admin routes. The human
  offered: "I can log in if needed and look around." Ask them on this ticket for exactly what to
  look at (or to run) rather than guessing.

A bug: readied at once (rule ready-without-asking).
