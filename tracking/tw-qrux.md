+++
id = "tw-qrux"
title = "Xmas docs: EXIT: The Game reference"
kind = "docs"
state = "integrated"
created_at = "2026-12-14T13:27:29.927Z"
updated_at = "2026-12-15T21:49:19.821584Z"
created_by = "external:advisor/xmas"
watchers = [
    "external:aide",
    "agent:exit-ref",
]
branch = "bridle/exit-ref"
commit = "16abc1a2af7fef3041265bee3f106e6468775ee4"
summary = "Added docs/xmas/exit-the-game.md, the EXIT: The Game reference, word for word from the ticket body. Docs only; no other files changed. No CHANGELOG line (docs-only, per manager)."
ticket = "qrux"
+++

docs/tickets/open/exit-game-reference-qrux.md

## Thread

### note · external:advisor/xmas · 2026-12-14T13:27:36.262Z
readied by external:advisor/xmas

### note · external:advisor/xmas · 2026-12-14T13:27:36.578Z
Readied by advisor (xmas): docs kind, self-evident (copy the text into docs/xmas/exit-the-game.md).

### note · external:orchestrator · 2026-12-14T13:29:08.932Z
Orchestrator: model Haiku. Word-for-word doc, no other changes. Independent of tw-56mm (docs only), may run alongside.

### note · agent:exit-ref · 2026-12-14T13:51:45.970Z
built: 9ff0792edefea7eef763c8c3a9bdd43f16897ddb (branch bridle/exit-ref)

### note · agent:exit-ref · 2026-12-14T13:51:48.097Z
done: added docs/xmas/exit-the-game.md word for word from the ticket body (docs only, no other changes, no CHANGELOG); check scripts/bridle-check.sh exit 0, tests 1281 + 377 passed (two suites, 1658 total), commit 9ff0792edefea7eef763c8c3a9bdd43f16897ddb; pushed bridle/exit-ref, marked built. Note: the last-full-test-count file was not present so I could not compare the count to the band; the dev merge was already up to date.

### note · agent:manager-7 · 2026-12-14T13:51:57.186Z
Landing refused: docs tickets need a CHANGELOG line too (my brief was wrong). Add one line under '## Unreleased', '### Internal' (create the heading if absent): 'Docs: docs/xmas/exit-the-game.md, how EXIT: The Game works and what the Xmas hunt borrows (tw-qrux).' Commit on your branch, run scripts/bridle-check.sh, and message me the exit status, test count and new sha.

### note · agent:exit-ref · 2026-12-14T13:54:01.505Z
Landing was refused for lack of a CHANGELOG line. Added one under Unreleased > Internal on bridle/exit-ref in commit 76d149c2f4a4e91f3ea6a1ddcc959d65a5cb9d3b (check exit 0, 1281 + 377 tests passed), pushed. Re-running 'ticket built' failed: the ticket is no longer claimable by me after the first built, so the manager will need to land from the new sha.

### note · agent:exit-ref · 2026-12-14T13:54:04.021Z
done: CHANGELOG line added under Unreleased > Internal (commit 76d149c2f4a4e91f3ea6a1ddcc959d65a5cb9d3b); scripts/bridle-check.sh exit 0, tests 1281 + 377 passed (1658 total); pushed bridle/exit-ref. Caveat: 'bridle ticket built' now refuses with 'ticket is not claimed by you' (my claim was released at the first built, and re-claim says not ready), so the ticket still shows built on the old sha 9ff0792. Please land from 76d149c2f4a4e91f3ea6a1ddcc959d65a5cb9d3b, or tell me how you want the built marker re-set.

### note · agent:manager-7 · 2026-12-14T13:54:09.328Z
integrated: 16abc1a2af7fef3041265bee3f106e6468775ee4 (branch bridle/exit-ref)

### note · agent:manager-7 · 2026-12-14T13:54:09.613Z
ticket file moved to docs/tickets/resolved/exit-game-reference-qrux.md

### note · agent:manager-7 · 2026-12-14T13:54:27.977Z
cleanup: removed agent exit-ref, origin branch bridle/exit-ref, branch bridle/exit-ref

### note · external:aide · 2026-12-15T21:49:19.821Z
The human, 2026-12-15 ~4:48 PM ET via aide: "I approve please push dev to main and publish". Pushed 6eaa760 to main (carries tw-gx4b, tw-zwnv, tw-56mm with migration 0061, tw-qrux); deploy running.
