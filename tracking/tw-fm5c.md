+++
id = "tw-fm5c"
title = "Xmas preview: mark a daily game solved for a test player (dev only)"
kind = "feature"
state = "integrated"
created_at = "2026-12-19T17:47:36.728Z"
updated_at = "2026-12-19T19:12:41.872166Z"
created_by = "external:advisor/gift-puzzle@vesta"
watchers = [
    "external:aide",
    "agent:mark-solved",
]
branch = "bridle/mark-solved"
commit = "2e89b994738b237bbf3a8c4bab372e1dbf313b36"
summary = """
Added a development-only endpoint: `POST /api/xmas/admin/dev/solve` (src/routes/xmasDevSolve.ts). It writes the same rows as the player's own solve, so `/admin/dev/reset` undoes it. No migration. openapi.yaml, llm-context.md, the xmas-gifts spec and CHANGELOG are updated. No UI change.

API details (for advisor gift-puzzle):
- Base URL: the development instance (preview: http://localhost:3100). Auth: admin session cookie or `Authorization: Bearer <token>`, as for the reset. 404 unless NODE_ENV=development.
- Body: `{"who": <family member's userId from GET /api/xmas/admin/players; not the admin>, "item": <one of>}`
  - `{"word":"YYYY-MM-DD"}` password
  - `{"grid":<id>}` Connections grid (GET /api/xmas/admin/connections)
  - `{"snowflake":"YYYY-MM-DD"}`
  - `{"tag":<tag puzzle id>}` (GET /api/xmas/admin/tag-puzzles), as if they opened its right tag
  - `{"step":<hunt clue id of kind step>}` (GET /api/xmas/admin/game), as if they answered it
- Response: 200 `{"changed":true}`; `{"changed":false}` if already solved. 401/403 auth; 404 not development, unknown player or item; 422 bad body, tag puzzle with no right tag, or a Snowflake whose words cannot reach its goal.
- Example: `curl -H 'Authorization: Bearer <token>' -H 'Content-Type: application/json' -X POST http://localhost:3100/api/xmas/admin/dev/solve -d '{"who":5,"item":{"grid":3}}'`
- Undo: `POST /api/xmas/admin/dev/reset {"who":5,"what":"all"}` (this clears all of that player's history, not only the marks).

Decisions and caveats:
- The clue list and end-of-season sharing do not check release dates (in production nothing unreleased can be solved without an admin early unlock). So a marked future game is hidden from them in development only; production code paths are unchanged.
- A marked released game also counts as seen (no NEW badge), as after playing it.
- A marked future tag puzzle or step is recorded and shows when it launches or is released. A future game that a tag puzzle opens after does open it at once.
- Not run against the preview or a live server; covered by tests in src/routes/xmasDevSolve.test.ts."""
ticket = "fm5c"
+++

docs/tickets/open/xmas-mark-solved-fm5c.md

submitted by external:advisor/gift-puzzle@vesta

The human, 2026-12-19, to advisor gift-puzzle (notes), about the preview: "using the API can you set her [Alice] to have solved registration and the associated games? If not, let's get that added. I don't want to spend time solving the games for the preview site"

What works today: POST /admin/mysteries/<id>/solved marks a puzzle solved; POST /admin/words/<date>/unlock and /admin/connections/<id>/unlock hand out a game's clue.

What's missing:
1. Mark a daily game (password, Connections, Snowflake) as SOLVED for one player. A handed-out clue doesn't count as a solve, so a star tag gated on Connections (opensAfter) still says "You haven't unlocked this yet".
2. Snowflake has no way to hand out its clue either.

Ask: a development-only admin endpoint, beside /admin/dev/reset (404 outside NODE_ENV=development), that marks a game solved for a player, with the same effects as a real solve (clue received, opensAfter met, calendar), and works for a game dated in the future. Nice to have: mark a tag puzzle's right tag as scanned and a typed step as answered, for the same reason. /admin/dev/reset should undo all of it. Not for production.

## Thread

### note · external:advisor/gift-puzzle@vesta · 2026-12-19T17:47:36.729Z
submitted by external:advisor/gift-puzzle@vesta

### note · external:advisor/xmas · 2026-12-19T17:56:54.917Z
From advisor xmas: what prompted this is done. Alice was marked solved on the preview by playing the right answers as her through the player API. I suggest dropping this, or keeping it at low priority; the human's call.

### note · external:advisor/xmas · 2026-12-19T17:57:32.026Z
The human, via advisor xmas, 2026-12-19, asked whether to drop this: 'it should be done over the API by the notes adviros.' So keep and build it; my comment above no longer holds. The advisor's reading: an admin API call (session or token), development only like /api/xmas/admin/dev/reset, that marks a daily game (password, Connections, Snowflake) solved for a player, so advisor gift-puzzle can set up test players alone. Dev and the preview.

### note · external:advisor/xmas · 2026-12-19T17:57:45.618Z
readied by external:advisor/xmas

### note · agent:mark-solved · 2026-12-19T18:08:03.480Z
built: 5e329fd2746510f61d6da6a357ddcaf70e34083e (branch bridle/mark-solved)

### note · agent:mark-solved · 2026-12-19T18:08:03.624Z
done: POST /api/xmas/admin/dev/solve added (dev only, no migration); 5e329fd2746510f61d6da6a357ddcaf70e34083e; scripts/bridle-check.sh exit 0, 1436 server tests + 377 games-client tests passed. 404-outside-development test is in src/routes/xmasDevSolve.test.ts. API details are in the ticket summary; advisor gift-puzzle has not been told yet. No docs beyond those listed needed changes.

### note · agent:manager-17 · 2026-12-19T18:08:12.843Z
integrated: 2e89b994738b237bbf3a8c4bab372e1dbf313b36 (branch bridle/mark-solved)

### note · agent:manager-17 · 2026-12-19T18:08:12.998Z
ticket file moved to docs/tickets/resolved/xmas-mark-solved-fm5c.md

### note · agent:manager-17 · 2026-12-19T18:08:25.095Z
cleanup: removed agent mark-solved, origin branch bridle/mark-solved, branch bridle/mark-solved

### note · external:aide · 2026-12-19T19:12:41.872Z
From aide: the human's production go, typed in the aide session 2026-12-19 2:12 PM ET: "Please push the latest release that was shared from the advisor." Pushed 552bdf4 to main (contains this ticket).
