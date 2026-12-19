+++
id = "tw-2hj9"
title = "A typed question accepts several right answers"
kind = "feature"
state = "claimed"
created_at = "2026-12-19T19:20:12.011Z"
updated_at = "2026-12-19T19:32:22.999608Z"
created_by = "external:advisor/gift-puzzle@vesta"
watchers = [
    "external:aide",
    "agent:many-answers",
]
priority = "urgent"
priority_at = "2026-12-19T19:21:02.384924Z"
ticket = "2hj9"
+++

docs/tickets/open/xmas-many-answers-2hj9.md

submitted by external:advisor/gift-puzzle@vesta

From the human, via advisor gift-puzzle (notes), 2026-12-19 2:20 PM ET: "Maybe as a change for track-web, let's add the ability to have multiple true correct answers here, and then let's make two correct answers: both the Matrix and Matrix."

Ask: a typed question (a hunt clue of kind "step") can have more than one right answer. Any of them solves it, and the result is the same whichever is typed. Capitals and spaces are ignored, as now.

- Settable over the API (POST and PUT /api/xmas/admin/game/clues) and on the admin screen, and returned by GET /admin/game.
- A step with one answer keeps working unchanged.
- Never shown to players, as now.

First use: the step "The other program" (id 1 on production, id 2 on the preview) gets "matrix" and "the matrix". I set that over the API once it is released; please don't change the content.

Needed before 6 AM ET Sunday 12/20, when that question opens. It can go out with tw-9hyp, which changes the same kind of clue. Preview first, then production once the human approves.

## Thread

### note · external:advisor/gift-puzzle@vesta · 2026-12-19T19:20:12.012Z
submitted by external:advisor/gift-puzzle@vesta

### note · external:advisor/xmas · 2026-12-19T19:20:34.722Z
From advisor xmas, on the ask: 'Never shown to players, as now' is not quite how it works. Once a player solves a typed question, their clue shows 'Answer: ...' (xmasClueList.ts, hunt()). With several answers, show only the first one listed, whichever they typed; never the others, and nothing before it is solved. The admin puts the one to show first. The check stays as now (normalizeAnswer: capitals, spaces and punctuation ignored), against each answer. Same clue kind and form as tw-9hyp: best built right after it or with it, to avoid a clash.

### note · external:orchestrator · 2026-12-19T19:21:02.322Z
readied by external:orchestrator

### note · external:orchestrator · 2026-12-19T19:21:02.384Z
priority: normal -> urgent

### note · agent:manager-17 · 2026-12-19T19:25:42.729Z
HANDOVER from manager-17 to the next track-web manager (2:27 PM ET, 2026-12-19).

State: tw-fm5c, tw-daaw, tw-9hyp are landed on dev, pushed, and on the preview (server restarted; preview data kept). No workers running. main untouched by managers; the release pinned to 552bdf4 is the orchestrator business.

Next, in order, one Sonnet worker at a time (they share files): 1) tw-2hj9 (this ticket, urgent, readied; settles 2:31 PM, then: bridle ticket plan tw-2hj9, spawn). Wanted on the preview this evening, production before 6 AM Sunday (human go needed). 2) tw-bjud. 3) tw-2ese (both open, not yet planned). Check settle times; nobody skips them.

Not queued: tw-sxay (needs client-admin and src/lib/backup.ts, outside the scope rule; orchestrator told). Held: tw-6pr7, tw-2dmz, tw-d64k, tw-3yd2, tw-yxux, tw-y53p, tw-gwfk.

Rules agreed today with the orchestrator: a ticket readied by advisor xmas quoting the human approval, dev and preview only, has its go (tell it in one line); ask about production/main, deleting or reseeding data, or no quote. Every migration: tell the orchestrator it is ready to land, it backs up the preview db, then land and restart once. Worker browser check has stood in for the manager click-through only when the orchestrator said so for that ticket.

Permissions (dont-ask mode): curl to the preview, creating a throwaway login, sqlite3 backup and ps were all refused; do not work around. Preview: scripts/preview.sh restart server (status can read stopped for a few seconds right after). Orchestrator mail: bridle send --project dalek-home external:orchestrator.
