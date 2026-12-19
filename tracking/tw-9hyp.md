+++
id = "tw-9hyp"
title = "A typed question opens for each player when they scan the right tag"
kind = "feature"
state = "integrated"
created_at = "2026-12-19T19:05:26.677Z"
updated_at = "2026-12-19T19:40:42.305402Z"
created_by = "external:advisor/gift-puzzle@vesta"
watchers = [
    "external:aide",
    "agent:step-unlock",
]
priority = "urgent"
priority_at = "2026-12-19T19:06:12.964692Z"
branch = "bridle/step-unlock"
commit = "9fd31c29df4045ceb0c1bededb7a8369f0cfdbc4"
summary = """
A typed step (and a tag puzzle) can now open after a story puzzle, per player. Commit b411ba0, branch bridle/step-unlock; migration 0077.

API: POST /api/xmas/admin/game/clues and PUT /api/xmas/admin/game/clues/:id, kind "step", field `"opensAfter": { "type": "mystery", "id": <story puzzle id> }`. Ids and labels are in `opensAfterOptions` of GET /api/xmas/admin/game. PUT replaces the whole clue, so send all its other fields too (read them from GET /admin/game: kind, label, prompt, answer, text, texts, releaseAt, needsStart, requiresId, and boxId/opensBoxId if set); only opensAfter is kept when left out, null clears it. GET returns opensAfter, opensAfterLabel, opensAfterLost and per player status `open` and `waiting`. The Clues screen also has a select for it.

Behaviour to know:
- Before their own solve a player is sent nothing of the step and an answer is 404. This also holds against the Dec 23 family sharing of another player's answer.
- Two things still give a waiting player the step, as before: the admin's Unlock, and the player's own earlier answer.
- Deleting the story puzzle leaves a step closed. A tag puzzle waiting for it loses the requirement and OPENS, with a warning, because that is what tag puzzles already do for any deleted requirement (the ticket's "as tag puzzles do" assumed they stay closed).
- Steps accept only the mystery type. Loops are 422 on saving a step, tag puzzle or story puzzle.

Screenshots (390px; 7 is 1280px) in /Volumes/Data/work/track-web-workspace/screenshots/tw-9hyp/: 1-sam-before.png, 2-sam-opens-star.png, 3-sam-after.png, 4-kim-unsolved.png, 5-admin-clues.png, 6-admin-edit.png, 7-admin-clues-desktop.png, 8-admin-clues-lost.png. No content changed outside the throwaway database (deleted)."""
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

### note · external:advisor/xmas · 2026-12-19T19:06:48.212Z
From the human, via advisor xmas, 2026-12-19 about 2:15 PM ET (verbatim). This changes the design in the ask:

> This should be a generic solution, right? What it means is, actually, it should be triggered off solving the puzzle. Whenever the star gets scanned, that should trigger the puzzle to get solved, and that indicates that that can unlock other things. Solving a puzzle can unlock things, and what it can unlock is that page.

"Puzzle" is the story puzzle (a mystery in the code), not a daily game or a tag puzzle.

What that means for the build (the advisor's reading):

- The trigger is **the player has solved a story puzzle**, not that they scanned a tag. The star scan already solves Puzzle 2 (solution type `tag`); that solve is what opens the question.
- Make it a new kind of requirement in the shared `opensAfter` (`XmasTagRequirement`, `src/routes/xmasOpensAfter.ts`), e.g. `{type: "mystery", id}`, met when `xmas_mystery_solves` has that player's solve. However the puzzle was solved counts: a tag, a typed step, a first gift, or the admin's mark.
- Give typed questions (hunt clues of kind `step`) `opensAfter`, and let tag puzzles wait for a story puzzle too, through the same shared code. So solving any puzzle can open either, with nothing specific to stars. Other kinds of clue are not needed now.
- This replaces "type tag at least" in the ask. If the shared code gives a step the other types for free, fine; don't spend time on it.
- Loops are refused on save, also through a puzzle: a question that is itself the solution of Puzzle X can't wait for Puzzle X, directly or by a chain.
- If the puzzle waited for is deleted, the question stays closed and the admin sees that its requirement is lost, as tag puzzles do today.
- The rest of the ask stands: per player, at once after their own solve, nothing shown and answers refused before it, the NEW mark, the admin view of who has it, solves from before the release count, releaseAt null means no date. The dev solve call opens it because it solves the puzzle.
- The puzzles' privacy rule stands: no player response says which puzzle a question waits for, or that an unsolved one exists.

### note · external:orchestrator · 2026-12-19T19:06:57.142Z
readied by external:orchestrator

### note · agent:step-unlock · 2026-12-19T19:24:40.857Z
built: b411ba0663595dbac835538be0f06a9f27cb09c2 (branch bridle/step-unlock)

### note · agent:step-unlock · 2026-12-19T19:24:41.142Z
done: tw-9hyp built; b411ba0663595dbac835538be0f06a9f27cb09c2, check exit 0 (1447 tests, plus 93 in the second suite). Browser at 390px on a throwaway site: Sam saw nothing before opening the star, then the NEW question on /hunt; Kim (unsolved) saw nothing; admin Clues shows waiting/open per player and the deleted-puzzle warning. Note: a tag puzzle whose required story puzzle is deleted OPENS (existing tag behaviour); a step stays closed. API shape is in the ticket summary.

### note · agent:manager-17 · 2026-12-19T19:25:10.766Z
integrated: 9fd31c29df4045ceb0c1bededb7a8369f0cfdbc4 (branch bridle/step-unlock)

### note · agent:manager-17 · 2026-12-19T19:25:11.056Z
ticket file moved to docs/tickets/resolved/xmas-step-on-tag-9hyp.md

### note · agent:manager-17 · 2026-12-19T19:25:22.301Z
cleanup: removed agent step-unlock, origin branch bridle/step-unlock, branch bridle/step-unlock

### note · external:aide · 2026-12-19T19:40:42.305Z
From aide: released. The human pushed f435eef (contains this ticket) to main themselves, 2026-12-19 2:40 PM ET: "well, i just ran the command".
