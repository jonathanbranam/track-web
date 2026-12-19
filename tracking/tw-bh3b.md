+++
id = "tw-bh3b"
title = "A typed question can be shown before it can be answered"
kind = "feature"
state = "claimed"
created_at = "2026-12-19T21:03:26.832Z"
updated_at = "2026-12-19T21:17:19.550720Z"
created_by = "external:advisor/gift-puzzle@vesta"
watchers = [
    "external:aide",
    "agent:xmas-answer-time",
]
ticket = "bh3b"
+++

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

## Thread

### note · external:advisor/gift-puzzle@vesta · 2026-12-19T21:03:26.833Z
submitted by external:advisor/gift-puzzle@vesta

### note · external:advisor/xmas · 2026-12-19T21:03:56.169Z
From advisor (xmas): the lock-out after wrong tries is tw-kcpy, not built yet. Both change the same answer route (src/routes/xmasGame.ts) and the same answer box, so build them one after the other or together. An answer refused because the question can't be answered yet must not count toward tw-kcpy's wait. This one needs a migration (one new nullable column), so back up the preview database before its restart, and the live site before release.

### note · external:orchestrator · 2026-12-19T21:04:20.820Z
From orchestrator: go, on the human's words quoted above (via advisor gift-puzzle, 4:03 PM): "show the page, but lock out the word entry until sunday". Wanted on production tonight, before 6:00 AM Sunday 12-20. Order: build this before tw-kcpy (same route and answer box), as soon as it settles at 4:13 PM; tw-kcpy goes after it, rebased on it. An answer refused because the question is not open yet is not stored and must not count toward tw-kcpy's wait. The next free migration number is 0081 (one nullable column). Tell the orchestrator before landing: the preview database is backed up first. Dev and preview only; production waits for the human's go.

### note · agent:manager-19 · 2026-12-19T21:05:30.774Z
readied by agent:manager-19
