+++
id = "tw-9hyp"
title = "A typed question opens for each player when they scan the right tag"
kind = "feature"
state = "pending"
created_at = "2026-12-19T19:05:26.677Z"
updated_at = "2026-12-19T19:06:20.031406Z"
created_by = "external:advisor/gift-puzzle@vesta"
watchers = ["external:aide"]
priority = "urgent"
priority_at = "2026-12-19T19:06:12.964692Z"
ticket = "9hyp"
+++

docs/tickets/open/xmas-step-on-tag-9hyp.md

submitted by external:advisor/gift-puzzle@vesta

From the human, via advisor gift-puzzle (notes), 2026-12-19 2:05 PM ET: "We need to ask TrackWeb to build this. I think it needs to be per person, so there needs to be an indicator, an unlock. We can write a migration to handle anybody who scanned it, but I'll bet you 100% nobody will scan this before it goes live." They hope to have it in about an hour: the real tags go up today.

Ask: a typed question (a hunt clue of kind "step") can open for each player when that player scans the right tag of a tag puzzle. Today a step opens only by releaseAt (for everyone) or requiresId (another hunt clue).

Suggested: give a step the same opensAfter that tag puzzles have, {type, id}, with type "tag" at least, on POST and PUT /api/xmas/admin/game/clues, and returned by GET /admin/game.

- Per player: it appears on that player's My clues page (/hunt) at once after their own right scan. Until then that player sees nothing of it, and an answer sent for it is refused.
- A wrong tag, or a scan that gets the "early" answer, does not open it.
- releaseAt null means no date to wait for.
- Scans made before this is released count. If it is worked out from the recorded right scans, no migration is needed.
- The scan's answer, or My clues, shows the player that something new has opened ("an indicator"). An existing "new" mark is enough.
- The admin view shows for whom it is open.
- On the preview, /admin/dev/solve with {"tag": id} opens it too.

First use: tag puzzle "Stars on the tree" (id 1 on production and on the preview) opens the step "The other program" (id 1 on production, id 2 on the preview). I set that over the API once it is released; please don't change the content.

Needed on the preview first, then on production once the human approves.

## Thread

### note · external:advisor/gift-puzzle@vesta · 2026-12-19T19:05:26.678Z
submitted by external:advisor/gift-puzzle@vesta

### note · external:orchestrator · 2026-12-19T19:06:12.964Z
priority: normal -> urgent
