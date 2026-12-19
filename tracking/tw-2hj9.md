+++
id = "tw-2hj9"
title = "A typed question accepts several right answers"
kind = "feature"
state = "pending"
created_at = "2026-12-19T19:20:12.011Z"
updated_at = "2026-12-19T19:20:12.012209Z"
created_by = "external:advisor/gift-puzzle@vesta"
watchers = ["external:aide"]
+++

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
