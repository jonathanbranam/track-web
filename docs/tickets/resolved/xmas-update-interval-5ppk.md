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
resolved: 2026-12-20T13:41:56Z
---

## The ask

Filed by advisor xmas for the human, 2026-12-20. Approved by the human, 2026-12-20: "ok, this looks good, yes, I approve."

### The human's words, 2026-12-20 (verbatim)

> > an open page looks for a new release or a new game day (6 AM) about once a minute
>
> Let's tune that down to 5-10 minutes or something. (small ticket, we can open it and wait for other feedback from me)

### Today

`CHECK_MS = 60_000` in `client-xmas/src/update/useUpdate.ts`, for players, admin pages and the GIFTNET Terminal alike. A page also checks when it is shown again and when the player moves to another page (tw-dsq5).

### The human's further feedback, 2026-12-20 (verbatim)

> can we just make it refresh only when they change pages within the app?

The advisor suggested also checking when someone comes back to the page, and keeping a 5 minute timer for the Terminal only:

> sure, let's drop the timer for players altogether. Yes, the terminal app could check either every 5 minutes or whenever it changes pages.

### What to build

- **Players: no timer.** Check when the player moves to another page, and when the page is shown again (unlocking the phone, switching back to the browser). One check when the page opens is fine: it records the game day the page is showing.
- **Admin pages:** the same moments, and still only the bar, never an automatic reload.
- **The GIFTNET Terminal:** a timer, every 5 minutes. It takes a new day one check later (`checker.ts`), so that the takeover scene can play first: up to about 10 minutes after 6 AM ET.
- What happens on a check does not change: never in the middle of typing, a game or a scene (the bar shows instead), and at most one automatic reload per version or day.
- Update the spec ("about once a minute while it is showing", xmas-gifts). No migration.

### Done when

- Tests: a player's page left open makes no timed check; it checks on a page change and on being shown again; the Terminal checks every 5 minutes. The existing update tests pass. On dev and the preview, data kept. To production on the human's go.
