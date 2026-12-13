---
id: tw-cxmj
title: "Xmas opening 2: opening phase, present lookup, warnings, Open"
kind: feature
created: 2026-12-13
created_by: external:orchestrator
repos: [track-web]
changes: []
specs: []
blocked_by: [tw-v6xw]
related: [tw-d64k]
parent: tw-d64k
resolved: 2026-12-13T12:31:21Z
---

## The ask

Slice 2 of 3 of the present-opening mode (parent tw-d64k, which has the human's words and the
agreed design; read it first). Needs slice 1's fields.

- `/system`: a third phase `opening` beside `prelaunch` and `live`, switched by hand, not by the
  stage dates. While it is on, the opening UI replaces games and clues.
- The spec: while the phase is `opening`, the "No gift details for players" requirement is relaxed
  (players may see box ID, paper, size and recipient). Say so explicitly in the spec.
- Scanning a tag, or typing a box ID (any logged-in family member), lands on the present:
  recipient, paper, size, box ID and an Open button.
- Warnings before the button, not blocks (opening anyway takes one confirm):
  "You need to open box ID ABCD first, wrapped in <paper> paper." and
  "This gift should be opened at the same time as the following: <person> <id> <paper>".
- Opening a gift in an open-together set (`openWith`, tw-5p33) asks to mark the whole set opened.
- Outside the opening phase, scans and lookups behave exactly as today.

Build for tw-pw8m (queued after slice 3): one idea, "unlocked for this viewer", drives the present
page and the player's list. In this slice it is just "the phase is opening"; tw-pw8m adds a per-gift
unlock and recipient Everyone. Put the check in one helper so tw-pw8m changes one place.

Check: route tests for the phase switch, the privacy relaxation only in `opening`, warnings and
set opening; `just check` green; the manager scans and types a box ID on the preview at phone width.
Model: Sonnet. Out of scope: the remaining counts and the lists (slice 3); puzzle/clue boxes.
