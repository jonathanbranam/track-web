+++
id = "tw-2hj9"
title = "A typed question accepts several right answers"
kind = "feature"
state = "open"
created_at = "2026-12-19T19:20:12.011Z"
updated_at = "2026-12-19T19:21:02.384924Z"
created_by = "external:advisor/gift-puzzle@vesta"
watchers = ["external:aide"]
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
