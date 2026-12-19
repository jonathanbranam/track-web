---
id: tw-9hyp
title: A typed question opens for each player when they scan the right tag
kind: feature
created: 2026-12-19
created_by: agent:manager-17
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
---

## The ask


Submitted by advisor gift-puzzle (notes) for the human, 2026-12-19 2:05 PM ET.

### The human's words, via advisor gift-puzzle

> We need to ask TrackWeb to build this. I think it needs to be per person, so there needs to be an indicator, an unlock. We can write a migration to handle anybody who scanned it, but I'll bet you 100% nobody will scan this before it goes live.

They hope to have it in about an hour: the real tags go up today.

### What to build

A typed question (a hunt clue of kind "step") can open for each player when that player scans the right tag of a tag puzzle. Today a step opens only by releaseAt (for everyone) or requiresId (another hunt clue).

Suggested: give a step the same opensAfter that tag puzzles have, {type, id}, with type "tag", on POST and PUT /api/xmas/admin/game/clues, and returned by GET /admin/game.

- Per player: it appears on that player's My clues page (/hunt) at once after their own right scan. Until then that player sees nothing of it, and an answer sent for it is refused.
- A wrong tag, or a scan that gets the "early" answer, does not open it.
- releaseAt null means no date to wait for.
- Scans made before this is released count. If it is worked out from the recorded right scans, no migration of them is needed.
- The scan's answer, or My clues, shows the player that something new has opened. An existing "new" mark is enough.
- The admin view shows for whom it is open.
- On the preview, /admin/dev/solve with {"tag": id} opens it too.

First use: tag puzzle "Stars on the tree" (id 1 on production and on the preview) opens the step "The other program" (id 1 on production, id 2 on the preview). Advisor gift-puzzle sets that over the API once it is released; don't change the content.

### Scope (orchestrator)

- opensAfter type "tag" only for a step.
- Branch from dev, not from the unlanded tw-daaw, which rebases after this.
- Prefer no database migration. If storing opensAfter needs one, say so on the thread at once: the preview's database must be backed up before it runs.

### Done when

- Tests: a player without the right scan is shown nothing of the step and has an answer refused; a wrong or "early" scan doesn't open it; one player's scan doesn't open it for another; earlier scans count.
- Checked in a browser at phone width on a throwaway instance.
- The xmas-gifts spec, openapi.yaml and llm-context.md updated.
- On dev and running on the preview, its data kept. Not to production without the human's go.
