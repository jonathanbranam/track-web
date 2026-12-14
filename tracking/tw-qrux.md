+++
id = "tw-qrux"
title = "Xmas docs: EXIT: The Game reference"
kind = "docs"
state = "built"
created_at = "2026-12-14T13:27:29.927Z"
updated_at = "2026-12-14T13:51:57.186736Z"
created_by = "external:advisor/xmas"
watchers = [
    "external:aide",
    "agent:exit-ref",
]
branch = "bridle/exit-ref"
commit = "9ff0792edefea7eef763c8c3a9bdd43f16897ddb"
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
