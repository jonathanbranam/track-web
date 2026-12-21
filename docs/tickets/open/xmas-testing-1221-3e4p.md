---
id: tw-3e4p
title: "Xmas: issues from the human's testing, Mon 12/21 (dev reset leaves hints)"
kind: fix
created: 2026-12-21
created_by: external:advisor/xmas
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
---

## The ask

A list the human is adding to while testing. NOT ready: the human says when the list is done.

## 1. The dev reset does not clear Easier mode hints

The human, 2026-12-21: "testing some things. Start a ticket for issues. Can we fix this? I reset Alice this is just for the dev site:
> Hints: the reset doesn't clear Easier mode hints. If you already opened some of today's hints as Alice, they'll still show"

Cause (read in the code, not run): `TARGETS` in `src/repositories/sqlite/xmasReset.ts` has no entry for `xmas_hints_opened`, the table that counts how many hints each player has opened (migration 0086, tw-3yd2). The Snowflake letter hints everyone gets are already cleared.

Wanted:
- Resetting `words`, `connections` or `snowflakes` also clears that game's rows in `xmas_hints_opened`, for the chosen player or the whole family.
- A reset limited to one password or one Connections grid clears only that one's opened hints. The table's `key` is the date for a password and the grid id for Connections.
- The hint lists themselves (`xmas_hints`) are content and stay.
- Add cases to `src/routes/xmasReset.test.ts`.

Development reset only (`/admin/dev/reset`); nothing changes for players. No migration.
