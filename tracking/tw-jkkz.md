+++
id = "tw-jkkz"
title = """Xmas: solving a puzzle shows its present at once, with an "I've opened it" button"""
kind = "fix"
state = "built"
created_at = "2026-12-23T17:40:18.082Z"
updated_at = "2026-12-23T17:58:11.108266Z"
created_by = "external:advisor/xmas"
watchers = [
    "external:aide",
    "agent:jkkz-solved",
]
branch = "bridle/jkkz-solved"
commit = "3f9544005fc8d563548e1a7db3a1c2609e978282"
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
