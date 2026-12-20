---
id: tw-5ppk
title: "Xmas: check for a new version on a page change or return, with no timer for players"
kind: chore
created: 2026-12-20
created_by: external:advisor/xmas
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: [tw-dsq5]
---

## The ask

Filed by advisor xmas for the human, 2026-12-20. **Wait: the human has more feedback to add. Don't ready it without their word.**

### The human's words, 2026-12-20 (verbatim)

> > an open page looks for a new release or a new game day (6 AM) about once a minute
>
> Let's tune that down to 5-10 minutes or something. (small ticket, we can open it and wait for other feedback from me)

### Today

`CHECK_MS = 60_000` in `client-xmas/src/update/useUpdate.ts`, for players, admin pages and the GIFTNET Terminal alike. A page also checks when it is shown again and when the player moves to another page (tw-dsq5).

### What to build

- Make the timed check every 5 minutes (the advisor's pick from the human's 5 to 10).
- Keep the checks on showing the page again and on moving to another page.
- The Terminal takes a new day one check later (`checker.ts`), so that the takeover scene can play first. At 5 minutes it reloads for a new day up to about 10 minutes after 6 AM ET. Accept that, unless the human says otherwise.
- Update the spec ("about once a minute while it is showing", xmas-gifts). No migration.

### Further feedback from the human

None yet.

### Done when

- The existing update tests pass. On dev and the preview, data kept. To production on the human's go.
