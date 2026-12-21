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
resolved: 2026-12-21T13:05:46Z
---

## The ask

Two small fixes the human found while testing. Readied on their word, 2026-12-21: "go ahead and queue up the reset of the hints ticket as well". Integrate after tw-y5ec, which goes to production first.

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

## 2. American spelling: "center", not "centre"

The human, 2026-12-21, on the Snowflake button "Show a word's centre letters (-5 points) (1 left)": "Why did you spell centre like that? we're in USA so "center""

Wanted: American spelling in all text people see, including labels read by screen readers and server error messages.
- `client-xmas/src/snowflake/SnowflakePage.tsx`: the hint button, the list label, the intro line, the letter's label.
- `client-xmas/src/snowflake/logic.ts`: "Every word needs the centre letter".
- `client-xmas/src/admin/SnowflakesPage.tsx`: "(centre X)", "centre included", "Centre letter".
- `src/utils/xmasSystem.ts`: "Christmas is cancelled" becomes "canceled".
- Check for others in the Christmas site's text.

Text only. Keep the `centre` column, API field, result code and variable names: the gift-puzzle advisor loads Snowflakes through that API, and renaming needs a migration for no gain.
