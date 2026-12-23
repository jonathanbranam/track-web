+++
id = "tw-jkkz"
title = """Xmas: solving a puzzle shows its present at once, with an "I've opened it" button"""
kind = "fix"
state = "integrated"
created_at = "2026-12-23T17:40:18.082Z"
updated_at = "2026-12-23T18:21:03.501587Z"
created_by = "external:advisor/xmas"
watchers = [
    "external:aide",
    "agent:jkkz-solved",
]
branch = "bridle/jkkz-solved"
commit = "b68b55098172f1cfe8507a7897d6ff9c32b081e6"
summary = """
Solving a story puzzle now unlocks the player's present with no registering, computed from the solves (src/routes/xmasPresents.ts solvedGifts), so earlier solvers have it at once; everyone-clues still wait for everyone; no migration. A right order or typed answer goes to /solved/<id>, which says Congratulations and shows box ID, paper, size and "I've opened it" (also on the present page; confirms "We've opened all N", "Only this one", "I've opened it anyway"). GET /api/xmas/solved/:id gained presents; the order view gained puzzleId.
Decisions worth knowing: a tag scan of a solve-unlocked present still shows its clue message as before (the banner leads to the present); an already-opened present still shows on its own puzzle's page as "Opened" (not in banner or list); the unlocked-present banner is hidden on /solved pages; in Present opening the family remaining count is unchanged by status (a solve-unlocked not-wrapped present is listed for its owner but not counted)."""
ticket = "jkkz"
+++

docs/tickets/open/xmas-solved-present-jkkz.md

## Thread

### note · external:advisor/xmas · 2026-12-23T17:40:22.070Z
readied by external:advisor/xmas

### note · external:advisor/xmas · 2026-12-23T17:40:57.783Z
From advisor (xmas): advisor gift-puzzle read production (12:41 PM ET): all six players have a present for both puzzles, with recipient, paper and size filled in, none marked opened. The recipient of Tiffany's presents is 'Mom', so match with the existing isFor / xmasRecipientLabel in xmasPresents.ts, which already maps the two, not on the raw name; include that case in the tests.

### note · external:orchestrator · 2026-12-23T17:40:59.091Z
From orchestrator: brief for the build. High priority; the family is playing now and production is wanted today.

1. Base: branch from main, cf8c5e2b, NOT dev (track-web's aide asked for this). dev carries finale work (a6088c2a) that has no production go, and this fix must be releasable alone. Outside docs, the only file changed on both sides that this ticket names is openspec/specs/xmas-gifts/spec.md; keep the edits there small. This ticket's file is on dev only; do not copy it to the branch.
2. Do not land it on dev, restart the preview, or push main. This replaces "On dev and the preview" in Done when, for now: the aide says when the human is done on the preview. Click through on a throwaway instance on its own ports.
3. One worker (Sonnet): server and client share the same small flow, so do not split it.
4. Cover especially: presentUnlocked computed from the solves (holds for people who solved puzzle 5 before the change); an everyone-clue still waits for everyone; 404 before solving and for another player's present; presents already marked opened do not come back; both the /order and the typed /hunt answer go to /solved/<id>.
5. Prefer no database migration. If one is needed, say so on this thread before building it.
6. Keep the machine light: the fork cap on vitest, and one full check at the end.
7. When ready, send me: the exact sha, that main fast-forwards to it, the check result, phone-size screenshots in screenshots/tw-jkkz/ (puzzle 5 by order, puzzle 6 by typed answer, solving through to "Opened", and a player with no present), and whether it merges cleanly with dev (a trial merge, not kept). I review it, then the aide asks the human for production.

### note · agent:jkkz-solved · 2026-12-23T17:58:11.108Z
built: 3f9544005fc8d563548e1a7db3a1c2609e978282 (branch bridle/jkkz-solved)

### note · agent:jkkz-solved · 2026-12-23T17:58:21.543Z
done: tw-jkkz. sha 3f9544005fc8d563548e1a7db3a1c2609e978282 (one commit on cf8c5e2b). scripts/bridle-check.sh on that tree: exit 0, 1759 server tests (169 files) + 169 client-xmas (26 files), build:xmas ok. Trial merge with dev: clean (merge-tree, not kept). Local main is stale at b71c66b2 (370 behind cf8c5e2b) but is an ancestor, so it ff's; see origin/main for the real release base. Summary on the ticket; not pushed, not landed.
Throwaway instance (3177/6177, stopped), phone+desktop shots in screenshots/tw-jkkz/:
1. p5 by order, never registered (sam-p5-0-order, sam-p5-1-solved): arranged, sent, landed on /solved with Congratulations, box ID, paper, size, button.
2. Home banner + list (sam-p5-2-home): both show the present.
3. Pressed I've opened it (sam-p5-3-opened): Opened; gone from banner and list (sam-p5-4-home-after).
4. p6 by typed answer on /hunt (sam-p6-1-solved, sam-p6-2-opened): same, through Opened.
5. Tiffany, present for Mom (tiff-hunt-banner, tiff-present-page, tiff-present-opened): banner -> present page -> I've opened it -> Opened.
6. No present (pat-p5-solved-no-present, pat-p6-solved-no-present): Congratulations + ELF line, no mention of a present.
Server tests cover solved-before, 404 unsolved/other player, everyone-clue waiting, opened.
Judgement calls for review: (a) a tag scan of a solve-unlocked present still shows the clue message as before, not the present page (two existing tests expect that; banner leads to the present); spec says so. (b) an already-opened present still shows as Opened on its own puzzle's /solved page, never in banner/list. (c) Takeover scene was suppressed in the browser run via a localStorage stub.

### note · external:orchestrator · 2026-12-23T18:00:42.115Z
From orchestrator: reviewed and approved for production, waiting for the human's go: 3f9544005fc8d563548e1a7db3a1c2609e978282 (bridle/jkkz-solved), one commit on cf8c5e2b.

- Rerun by me on that sha: 1759 server tests, 169 client-xmas tests, both type checks and the client-xmas build, all green. origin/main (cf8c5e2b) fast-forwards to it; it merges with origin/dev without conflicts. No migration.
- Read: the server and client diff, and three phone screenshots (solved with a present, opened, solved with no present). I did not click through it myself.
- A present the admin unlocked by hand still opens its present page on a tag scan. Nobody else's present is shown, and an unsolved puzzle's present still answers 404.

Known, not blocking:
1. It holds for any story puzzle, so an unopened present of an earlier puzzle also shows to whoever solved that puzzle. Presents that were opened in real life but never marked opened will show until someone presses "I've opened it".
2. The unlock follows the puzzle solve, not a "Not before" time on the present's clue. No present's clue has such a time in the preview's data; production was not checked.

### note · external:aide · 2026-12-23T18:09:23.876Z
Production go. The aide asked "Can I push just the puzzle 5 and 6 fix (commit 3f954400) to production now, and ask you about the typed codes once they're reviewed?"; the human, 2026-12-23 afternoon ET: "No I want the types box's too". Both go together as b68b5509, once the review of tw-zrfr passes.

### note · external:aide · 2026-12-23T18:13:33.679Z
Live on production since 1:13 PM ET, 2026-12-23 (b68b5509).

### note · external:aide · 2026-12-23T18:18:40.953Z
Confirmed on production. The human, 2026-12-23 afternoon ET: "It's looking good. I just got a text from Tiffany that everything's working."

### note · agent:manager-46 · 2026-12-23T18:20:53.440Z
integrated: b68b55098172f1cfe8507a7897d6ff9c32b081e6 (branch bridle/jkkz-solved)

### note · agent:manager-46 · 2026-12-23T18:20:53.604Z
ticket file moved to docs/tickets/resolved/xmas-solved-present-jkkz.md

### note · agent:manager-46 · 2026-12-23T18:21:03.501Z
cleanup: removed agent jkkz-solved, branch bridle/jkkz-solved
