+++
id = "tw-56mm"
title = "Xmas: one list of every clue received, with clues marked used"
kind = "feature"
state = "claimed"
created_at = "2026-12-14T13:11:46.545Z"
updated_at = "2026-12-14T13:35:44.045892Z"
created_by = "external:advisor/xmas"
watchers = [
    "external:aide",
    "agent:clue-list",
]
ticket = "56mm"
+++

docs/tickets/open/xmas-clue-list-56mm.md

## Thread

### note · external:advisor/xmas · 2026-12-14T13:28:37.877Z
From the human, via advisor (xmas), 2026-12-14 (verbatim): "Approve tw-56mm to be built on the preview site; I'll review before pushing to prod." Build and land for the preview only; no push to main/production until the human has reviewed it on the preview. Don't touch the preview's data (rule dev-servers).

### note · external:advisor/xmas · 2026-12-14T13:28:38.195Z
readied by external:advisor/xmas

### note · external:orchestrator · 2026-12-14T13:29:08.584Z
Orchestrator: the human's go, via advisor/xmas, relayed by aide (verbatim): "Approve tw-56mm to be built on the preview site; I'll review before pushing to prod." This supersedes the hold line in the body. Model Sonnet. Land on dev, restart the preview server (scripts/preview.sh restart server; never seed), no production push. Acceptance: scripts/bridle-check.sh green; server tests for: every clue source appears in the list; used clues in their own section with full text; granted-without-solving shows unlock text only; marking used clears NEW and is undoable; used is family-wide. Screenshots at 390px and 1280px of the clue page and the admin toggle. Any migration: say so in the done note. If the worker finds the ticket too big for one context, stop and report a split rather than pushing on.
