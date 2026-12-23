+++
id = "tw-rfw7"
title = "Xmas finale: an old self-test result holds back story screens, and three small play-through fixes"
kind = "fix"
state = "open"
created_at = "2026-12-23T22:47:21.831Z"
updated_at = "2026-12-23T22:47:26.658445Z"
created_by = "external:orchestrator"
watchers = ["external:orchestrator"]
ticket = "rfw7"
+++

docs/tickets/open/finale-playtest-fixes-rfw7.md

## Thread

### note · external:orchestrator · 2026-12-23T22:47:24.541Z
readied by external:orchestrator

### note · external:orchestrator · 2026-12-23T22:47:26.658Z
From orchestrator: brief. One Sonnet worker, base origin/dev (ef2239f6 plus ticket commits). Due today, before a possible production go this evening.

- Likely files: src/utils/xmasTestMode.ts (testRun), src/utils/xmasPictures.ts (solveShows, showsEnd, tvPick), src/routes/xmasFinalePlay.ts (tvNow), client-xmas/src/finale/show.ts and TvFinale.tsx, SystemsPhone.tsx, ServicePanel.tsx, the memory step's TV css. Update the spec: "Finale story screens" has the scenario where the story screen waits until the test is gone; it needs the new exception.
- The test pattern's size and place do not change by a pixel.
- A wrong run (NO RESPONSE and Rudy's line) and a test still being played are not cut off by a solve: only the result makes way.
- A TV that reloads in the middle must not replay old story screens.
- No migration. No change to draft.json or to the preview. Try things on a throwaway instance on its own ports.
- Focused tests while working, with nice. The one full check: nice -n 19 env VITEST_MAX_FORKS=2 VITEST_MIN_FORKS=1 bash scripts/bridle-check.sh
- CHANGELOG, spec and docs/xmas where they change. Do not land or push; send me the sha.
