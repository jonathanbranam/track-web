---
id: tw-9dcz
title: "Xmas: keep at most one scan per player per gift per day (earliest kept)"
kind: feature
created: 2026-12-06
created_by: external:aide
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-12-06T16:00:06Z
---

## The ask

The human, 2026-12-06 ~10:45 AM ET (verbatim):

> the scanning history feels excessive; probably not a huge deal, but i'm not sure why we would need or want detailed history of scanning esp since that just means they visited the url. let's talk through some improvements:
>
> 1. "debounce" the scans to one hour per player; keeping the earliest timestamp
> 2. debounce to one day per player
> 3. don't store any duplicates for a player
> 4. store the history, but aggregate the display: "Scanned by Alice 2x on Dec 5"

Then, ~10:55 AM ET: "sure, option 2 is good." On cleaning up existing rows: "The game isn't live, no player scans on the live site so that doesn't matter; the dev site can just be refreshed."

What to do:

- Record a scan only if that player has no scan of that gift on the same day. Use the project's day (4 AM ET boundary, `src/utils/date.ts`), and keep the earliest timestamp. A repeat scan that day still opens the gift view as it does now; it just isn't stored.
- No migration or cleanup of existing rows (per the human, above).
- The admin scan history then shows one line per player per day.
- Check that the readers still behave: My gifts order (latest scan), `/found/<ref>` (first scan id), and the game's `listPresents` scans.
