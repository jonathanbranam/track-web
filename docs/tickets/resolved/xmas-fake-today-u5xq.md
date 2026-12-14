---
id: tw-u5xq
title: "Xmas: development-only fake today (admin UI and API)"
kind: feature
created: 2026-12-14
created_by: external:advisor
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-12-14T03:03:04Z
---

## The ask

In development only, let the admin set a fake "today" for the Christmas site, from the admin UI
and the API, to preview what players see on different days.

The human, 2026-12-13 (verbatim):

> ok, something else I think I need in dev is to set "today's date" from the admin UI and the API. That is a fake date so I can preview different days, only in development.

## Notes from advisor

- **Development only**, like the play-history reset (`src/routes/xmasReset.ts`, `env.isDev`):
  outside development the API route answers 404 as if absent, the setting is ignored even if a
  row exists, and the admin UI control is not shown. Production behaviour must not change.
- **API:** admin only, e.g. `GET|PUT|DELETE /api/xmas/admin/dev/today` with `{ date: "YYYY-MM-DD" }`;
  DELETE (or null) returns to the real date. Document it in `openapi.yaml` and `llm-context.md`
  (next to "Reset play history (development only)").
- **UI:** on the admin `/system` page, a date field with "Use real date", plus a clear banner on
  every xmas screen (admin and player, View As included) while a fake date is set, so nobody
  mistakes it for real.
- **One clock:** the date is read in several places today (`easternDate()` in
  `src/utils/xmasWordGuess.ts`, and `new Date()` / `Date.now()` in `src/routes/xmas.ts`,
  `xmasCalendar.ts`, `xmasConnections.ts`, `xmasGame.ts`, `xmasWords.ts`,
  `src/repositories/sqlite/xmas.repository.ts`). Route them through one xmas "now" that applies
  the override, so everything agrees: the broken-system stage, Daily Word and Connections release,
  clue not-before times, the share date, the advent calendar (today, days left) and "new since
  last visit". Keep the real time of day on the fake date (a clue at 9 AM unlocks at 9 AM real
  time on the fake day).
- Recorded timestamps (scans, guesses, solves) may stay real or use the fake now; pick one,
  say which on the thread, and make the calendar and progress read consistently with it.
- The preview runs in development (NODE_ENV=development), so it gets this; production does not.
  Setting the date is not a content reset (rule dev-servers allows it); do not reset or reseed
  the preview's content.

A dev tool with one clear ask: readied at once (rule ready-without-asking).
