---
id: tw-b24j
title: "Xmas My gifts: open a gift to see its scan page and wrapping paper"
kind: feature
created: 2026-12-06
created_by: external:aide
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-12-06T01:32:48Z
---

## The ask

The human, 2026-12-05 via aide (verbatim):

> in my gifts, I think we need some more info here so people can go back and find gifts; some thoughts:
> 1. players should be able to click on a gift and then view the same page as when they scan it
> 2. players should see the wrapping paper from the system
> 3. (maybe) players should be able to make notes about the gift

This ticket is items 1 and 2 (item 3 is a "maybe", held for the human; not in scope).

- On My gifts (`client-xmas/src/player/MyGiftsPage.tsx`), each gift card is tappable and opens the same page a scan shows (the broken-system view, `ScanPage`/`BrokenSystem`), without recording a new scan.
- Each gift card shows the gift's wrapping paper as set by the admin (the paper field on the gift).
- Don't leak anything the scan page doesn't already show (no recipient, no gift name).
