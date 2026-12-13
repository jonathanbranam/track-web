---
id: tw-kesc
title: "Xmas opening 3: my unopened presents, remaining counts, admin view"
kind: feature
created: 2026-12-13
created_by: external:orchestrator
repos: [track-web]
changes: []
specs: []
blocked_by: [tw-v6xw, tw-cxmj]
related: [tw-d64k]
parent: tw-d64k
resolved: 2026-12-13T12:40:48Z
---

## The ask

Slice 3 of 3 of the present-opening mode (parent tw-d64k, which has the human's words and the
agreed design; read it first). Needs slices 1 and 2.

- My unopened presents: in the opening phase each player sees their own unopened presents by
  paper, size and box ID (how they find them under the tree), each linking to its present page.
- Everyone sees "N presents remaining to open" for the family, refreshed by polling every few
  seconds (no websockets).
- Admin view: remaining per person (dogs included), with each person's next-in-order gift by
  open-after. Free-flow turns: the admin calls turns from this view; no enforced round-robin.

Build for tw-pw8m (queued after slice 3): one idea, "unlocked for this viewer", drives the present
page and the player's list. In this slice it is just "the phase is opening"; tw-pw8m adds a per-gift
unlock and recipient Everyone. Put the check in one helper so tw-pw8m changes one place.

Check: route tests for the counts and next-in-order; `just check` green; the manager looks at both
screens at phone and desktop widths on the preview. After this lands, the opening mode gets a full
rehearsal on the preview before it goes to production (before 2026-12-25).
Model: Sonnet. Out of scope: the "whose gift is whose" finale; puzzle/clue boxes.
