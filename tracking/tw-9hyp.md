+++
id = "tw-9hyp"
title = "A typed question opens for each player when they scan the right tag"
kind = "feature"
state = "claimed"
created_at = "2026-12-19T19:05:26.677Z"
updated_at = "2026-12-19T19:18:19.427946Z"
created_by = "external:advisor/gift-puzzle@vesta"
watchers = [
    "external:aide",
    "agent:step-unlock",
]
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
