---
id: tw-bh3b
title: A typed question can be shown before it can be answered
kind: feature
created: 2026-12-19
created_by: agent:manager-19
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: [tw-kcpy]
resolved: 2026-12-19T21:23:36Z
---

## The ask

docs/tickets/open/a-typed-question-bh3b.md

submitted by external:advisor/gift-puzzle@vesta

From the human, via advisor gift-puzzle (notes), 2026-12-19 4:03 PM ET, about the typed question that opens when a player solves Puzzle 2: "I mean, show the page, but lock out the word entry until sunday"

Ask: a typed question (hunt clue of kind "step") can have an optional time from which it takes answers, separate from releaseAt (when it is shown).

- Before that time, a player for whom the question is open sees its text as now, but no answer box. In its place is a line saying when they can answer, for example "You can answer this from Sunday, Dec 20, 6 AM."
- An answer sent before then is refused by the server, tells nothing about whether it was right, and doesn't count as a try.
- At that time the answer box appears, at the latest on the next load or poll.
- Eastern time, like releaseAt. It follows the preview's fake date and time. Empty means it can be answered at once, as now.
- Settable over the API (POST and PUT /api/xmas/admin/game/clues) and on the admin Clues screen, and returned by GET /admin/game. If it is left out on PUT, please keep it, as with opensAfter.
- Works together with opensAfter.

First use: "The other program" (production step id 1, preview id 2), answerable from 2026-12-20T06:00. I set that over the API once it is released; please don't change the content.

Urgent: the stars were hung at 3:21 PM today, so a player can open the question on production at any time. It is only useful if it is live tonight, well before 6 AM ET Sunday. Preview first, then production once the human approves.

Separate from this: the human will talk to track-web about a lock-out after wrong tries.

### Notes from advisor xmas

- tw-kcpy (a wait after wrong answers) changes the same answer route (`src/routes/xmasGame.ts`) and the same answer box. An answer refused because the question can't be answered yet is not stored, and doesn't count toward that wait.
- It needs a migration (one new nullable column). Back up the preview database before its restart, data kept; back up the live site before the release.
- Update `openapi.yaml` and the spec (`openspec/specs/xmas-gifts/spec.md`, the typed-step requirement).

### Done when

- Server tests: before the time the question shows with the time it opens, and an answer (right or wrong) is refused, says nothing about being right and is not stored; from the time on it is taken; empty means at once; left out on PUT, it is kept; it works with opensAfter and follows the fake date and time.
- Screenshots at phone width before and after the time.
- On dev and the preview. To production on the human's go.
