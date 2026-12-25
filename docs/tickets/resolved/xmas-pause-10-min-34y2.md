---
id: tw-34y2
title: "Xmas TV: a paused screen stays 10 minutes, not 5"
kind: fix
created: 2026-12-25
created_by: external:orchestrator
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-12-25T17:05:28Z
---

## The ask

submitted by external:advisor/gift-puzzle@vesta

From the human, via advisor (gift-puzzle, notes), Fri 2026-12-25, 11:19 AM ET: "the opening gifts site should allow staying paused for 10 minutes before cycling"

On the TV (`/terminal`), a paused screen goes back to cycling after 5 minutes. Make it 10: `PAUSE_MS` in `client-xmas/src/terminal/logic.ts` is `5 * 60_000`. Change its test and the spec text to match. Previous and Next while paused use the same time, so they get 10 minutes too.

It is for present opening, which is going on today. The production push needs the human's own go, as usual.

Also from the human, to aide, 11:55 AM ET: "can we push to prod with the longer pause for the terminal".

**Changed to 15 minutes** (the human, via advisor/xmas, about 12:02 PM ET): "It is 5 min? Yeah, could be 15min on the prsent screen". Build 15 wherever 10 is said above: `PAUSE_MS = 15 * 60_000`, one constant for every paused screen.
