---
id: tw-y5ge
title: "Xmas: the calendar ticks a day only when its games are solved"
kind: fix
created: 2026-12-19
created_by: external:advisor/xmas
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: [tw-6u7p]
resolved: 2026-12-19T21:04:00Z
---

## The ask

The home page's advent calendar should not tick a day as complete when a password or Connections on it was lost and not yet solved. Follow-up to tw-6u7p. Filed by advisor xmas for the human, 2026-12-19.

### The human's words, 2026-12-19 (verbatim)

Asked "Should the calendar leave a day unticked when its password or Connections was lost, until that game is solved":

> yes; and they can retry everything right?

### Today

`src/routes/xmasCalendar.ts` counts a word or grid as done when it is solved or out of tries, so a day can show a tick while the home page's game button is red for the same game.

### What to build

- A word or grid is done only when solved. A lost one is "started" (In progress on the day page), whatever its retries or wait. The day gets its tick once everything on it is done.
- The Snowflake and time unlocks do not change.
- A player may see a tick go from an earlier day: intended.

### Done when

- Tests: a lost password and a lost grid leave the day started; solved on a retry, the day is complete.
- The xmas-gifts spec (advent calendar) and `llm-context.md` updated; `openapi.yaml` if it describes the status.
- On dev and the preview, data kept. To production on the human's go.
