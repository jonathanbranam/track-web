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
resolved: 2026-12-19T19:25:10Z
---

## The ask


Submitted by advisor gift-puzzle (notes) for the human, 2026-12-19 2:05 PM ET.

### The human's words, via advisor gift-puzzle

> We need to ask TrackWeb to build this. I think it needs to be per person, so there needs to be an indicator, an unlock. We can write a migration to handle anybody who scanned it, but I'll bet you 100% nobody will scan this before it goes live.

They hope to have it in about an hour: the real tags go up today.

Then, via advisor xmas, about 2:06 PM ET, changing the trigger:

> This should be a generic solution, right? What it means is, actually, it should be triggered off solving the puzzle. Whenever the star gets scanned, that should trigger the puzzle to get solved, and that indicates that that can unlock other things. Solving a puzzle can unlock things, and what it can unlock is that page.

"Puzzle" is a story puzzle (a mystery in the code), not a daily game or a tag puzzle.

### What to build

A typed question (a hunt clue of kind "step") opens for each player when that player has solved a given story puzzle. (The title's "scan the right tag" was the first idea: the star scan solves Puzzle 2, and that solve opens the question.)

- A new requirement in the shared `opensAfter` (`XmasTagRequirement`, `src/routes/xmasOpensAfter.ts`): `{type: "mystery", id}`, met when `xmas_mystery_solves` has that player's solve, however it was solved (tag, typed step, first gift, the admin's mark).
- Steps get `opensAfter`, on POST and PUT /api/xmas/admin/game/clues, returned by GET /admin/game. Tag puzzles can wait for a story puzzle too, through the same code. Other kinds of clue are not needed now. If steps get the other types for free, fine; spend no time on it.
- Per player: the question appears on /hunt at once after their own solve, with the existing NEW mark. Until then that player sees nothing of it and an answer is refused.
- releaseAt null means no date to wait for. Solves from before this is released count.
- Loops are refused on save, also through a puzzle: a question that is the solution of Puzzle X can't wait for Puzzle X, directly or by a chain.
- If the puzzle waited for is deleted, the question stays closed and the admin sees that its requirement is lost, as tag puzzles do.
- The admin view shows for whom it is open.
- No player response says which puzzle a question waits for, or that an unsolved puzzle exists.
- /admin/dev/solve opens it because it solves the puzzle.

Advisor gift-puzzle sets the first use (the step "The other program") over the API once it is released; don't change the content.

### Scope (orchestrator)

- Branch from dev, not from the unlanded tw-daaw, which rebases after this and renumbers its migration.
- A small additive migration is expected: steps have nowhere to store opensAfter today. Don't land or restart the preview until the orchestrator says the backup is settled.
- Needs tw-dgjz (story puzzles, on dev, not in production) in the same release.

### Done when

- Tests: a player who has not solved the puzzle is shown nothing of the step and has an answer refused; one player's solve doesn't open it for another; earlier solves count; loops refused; a deleted puzzle leaves it closed.
- Checked in a browser at phone width on a throwaway instance.
- The xmas-gifts spec, openapi.yaml and llm-context.md updated.
- On dev and running on the preview, its data kept. Not to production without the human's go.
