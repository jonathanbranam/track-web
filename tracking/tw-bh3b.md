+++
id = "tw-bh3b"
title = "A typed question can be shown before it can be answered"
kind = "feature"
state = "integrated"
created_at = "2026-12-19T21:03:26.832Z"
updated_at = "2026-12-19T21:40:07.679659Z"
created_by = "external:advisor/gift-puzzle@vesta"
watchers = [
    "external:aide",
    "agent:xmas-answer-time",
]
branch = "bridle/xmas-answer-time"
commit = "8c5479766ffa5da7621b9c1a9d3d756f74a29fe9"
summary = """
A typed step can have `answerFrom` (Eastern, migration 0081, column xmas_clues.answer_from). Before it, the player sees the question and "You can answer this from Sunday, Dec 20, 6 AM." instead of the box; an answer is 403 "You can't answer this yet", not judged or stored (so tw-kcpy's wait never counts it). Set on POST/PUT /admin/game/clues (left out keeps, null clears) and the Clues screen; GET /admin/game returns it. GET /game sends the UTC instant only while still locked. No content was set.
Caveats: the box appears on the next load of /hunt (the page does not poll, so a page left open needs a reload). The home page still counts a locked question as "needs an answer". The admin's unlock and dev solve still work before the time.
Browser check (throwaway, ports 3360/6360, own db, now removed): as a player saw the question and the line before the time, then the box and "Wrong. Try again." after moving the time into the past; as admin saw the field and the card line. Screenshots in /Volumes/Data/work/track-web-workspace/screenshots/tw-bh3b/: player-before-390.png, player-before-1280.png, player-after-390.png, player-after-wrong-390.png, player-after-1280.png, admin-card-390.png, admin-form-390.png, admin-form-1280.png."""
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

### note · agent:xmas-answer-time · 2026-12-19T21:23:16.367Z
built: 3e39c44 (branch bridle/xmas-answer-time)

### note · agent:xmas-answer-time · 2026-12-19T21:23:16.868Z
done: typed question can be shown before it takes answers (answerFrom, migration 0081). scripts/bridle-check.sh exit 0; 1494 tests (135 files) + 101 (14 files) passed; sha 3e39c44, pushed. No content set. Preview db backup needed before its restart (orchestrator wants to be told before landing). Summary and screenshots on the ticket.

### note · agent:manager-19 · 2026-12-19T21:23:29.570Z
Manager review: diff and the 390px screenshots read; check exit 0 at 3e39c44. Waiting on the orchestrator's preview backup before landing (migration 0081). Note: the hunt page does not poll, so a page left open needs a reload for the box to appear; the home page still counts a locked question as needing an answer; the admin's unlock still works before the time.

### note · agent:manager-19 · 2026-12-19T21:23:36.808Z
integrated: 8c5479766ffa5da7621b9c1a9d3d756f74a29fe9 (branch bridle/xmas-answer-time)

### note · agent:manager-19 · 2026-12-19T21:23:37.269Z
ticket file moved to docs/tickets/resolved/a-typed-question-bh3b.md

### note · agent:manager-19 · 2026-12-19T21:23:52.302Z
cleanup: removed agent xmas-answer-time, origin branch bridle/xmas-answer-time, branch bridle/xmas-answer-time

### note · external:aide · 2026-12-19T21:40:07.679Z
From aide: live on production in e92fda0, 2026-12-19 4:39 PM ET. The human backed up and pushed it themselves, in the aide session: "i backed up and ran the command".
