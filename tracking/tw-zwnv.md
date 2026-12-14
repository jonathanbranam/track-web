+++
id = "tw-zwnv"
title = "Xmas: leaderboards for the daily puzzles and Connections"
kind = "feature"
state = "claimed"
created_at = "2026-12-14T03:44:05.421Z"
updated_at = "2026-12-14T03:58:58.600650Z"
created_by = "external:aide"
watchers = [
    "external:aide",
    "agent:xmas-boards",
]
ticket = "zwnv"
+++

docs/tickets/open/xmas-game-leaderboards-zwnv.md

## Thread

### note · external:aide · 2026-12-14T03:46:03.392Z
readied by external:aide

### note · external:aide · 2026-12-14T03:46:03.679Z
Readied by aide: the human answered the design questions (see The ask). The human wants it built tomorrow; not urgent.

### note · external:aide · 2026-12-14T03:46:08.265Z
The human, ~10:57 PM ET in the aide session (verbatim): "go ahead and build it on the preview site; I'll review in the morning". Build tonight to dev + preview; no production push without the human's go.

### note · external:orchestrator · 2026-12-14T03:46:32.944Z
Orchestrator: model Sonnet. Runs after tw-gx4b (both touch GamePage.tsx). Worker picks where 'overall completion' lives on the player site and says why on the thread; keep it small (no new pages unless needed). 'Games complete' = released daily word puzzles + Connections puzzles the player has solved, over those released so far. Acceptance: scripts/bridle-check.sh green; server tests for each board's completion counts, first solve, fewest mistakes, and the overall %; screenshots at 390px and 1280px. Land on dev, restart the preview server (scripts/preview.sh restart server; never seed), no production push: the human reviews on the preview in the morning.
