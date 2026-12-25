---
id: tw-ebrn
title: "Xmas: set the TV's pause length in the admin"
kind: feature
created: 2026-12-25
created_by: external:advisor/xmas
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: [tw-34y2]
---

## The ask

How long a paused TV screen stays before the screens take turns again should be a setting in the Christmas app's admin.

The human, 2026-12-25 (verbatim), after tw-34y2 made it 15 minutes:

> that's fine. is it live? christmas is over, so NBD. It should probably be a setting in the admin site

Not urgent: for next year. What follows is the advisor's, not the human's words.

- One number, in minutes, on the admin's System page, from 1 to 120. 15 until it is changed, as now.
- It applies to every paused screen of the TV (`/terminal`), and to Previous and Next while paused, as `PAUSE_MS` in `client-xmas/src/terminal/logic.ts` does today. The 20 seconds of a screen and the 60 seconds after a change by hand stay fixed.
- Kept in the system settings document, so no migration, and sent to the TV with its board. A pause already running keeps the time it started with.
- Update `openspec/specs/xmas-gifts/spec.md` and `openapi.yaml`.
