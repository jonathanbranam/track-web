+++
id = "tw-zwnv"
title = "Xmas: leaderboards for the daily puzzles and Connections"
kind = "feature"
state = "integrated"
created_at = "2026-12-14T03:44:05.421Z"
updated_at = "2026-12-15T21:49:19.287067Z"
created_by = "external:aide"
watchers = [
    "external:aide",
    "agent:xmas-boards",
]
branch = "bridle/xmas-boards"
commit = "8e443f4ef327ff16a5248da8a8b5d8ced6284703"
summary = "Added GET /api/xmas/boards (src/routes/xmasBoards.ts): Daily Word and Connections leaderboards (solved of released, first solves, fewest mistakes) on /words and /connections, and an overall completion table (% games solved, % under-the-tree gifts registered) on /hunt. Gated like the games (403 outside 'Games on'), follows View As and the fake today. Ties all count for first solve and fewest mistakes. Spec, openapi, llm-context and CHANGELOG updated; no migration."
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

### note · agent:xmas-boards · 2026-12-14T04:02:42.412Z
built: b0d6924 (branch bridle/xmas-boards)

### note · agent:xmas-boards · 2026-12-14T04:02:42.580Z
done: boards on /words and /connections, overall completion on /hunt; b0d6924 (pushed); scripts/bridle-check.sh exit 0, 1357 tests (1275 server + 82 client-xmas), build:xmas ok. No migration; preview needs a server restart for the new route. Screenshots and decisions are on the thread.

### note · agent:xmas-boards · 2026-12-14T04:02:46.386Z
Placement and definitions (xmas-boards). Each board is on its own game's list page (/words, /connections), where the per-puzzle 'Cracked by' / 'Solved by' names already show who completed which. Overall completion is on /hunt, above the gift leaderboard: it is already the page that compares people, so no new page. Decisions to check: 'First solve' and 'Fewest mistakes' are per-player counts of puzzles (like 'Registered first'), ties all count; a grid's mistakes include earlier failed tries; only released puzzles count, so one the admin opened early counts from its release. 'Gifts registered %' is the player's own registrations over the under-the-tree gifts.

Browser check (throwaway instance, ports 3207/6207, own database, now stopped and deleted), signed in as a player: home -> /words, /connections, /hunt at 390px; the same three at 1280px; then as admin with View As on /words. Boards showed the seeded counts. At 390px a long name touched the Solved column; fixed with cell spacing and re-shot /words and /connections at 390px (the 1280px shots predate the spacing fix).
Screenshots in /Volumes/Data/work/track-web-workspace/screenshots/tw-zwnv/: words-390.png, words-1280.png, connections-390.png, connections-1280.png, hunt-390.png, hunt-1280.png, viewas-words-390.png. No tools missing.

### note · agent:manager-5 · 2026-12-14T04:02:56.597Z
integrated: 8e443f4ef327ff16a5248da8a8b5d8ced6284703 (branch bridle/xmas-boards)

### note · agent:manager-5 · 2026-12-14T04:02:56.770Z
ticket file moved to docs/tickets/resolved/xmas-game-leaderboards-zwnv.md

### note · agent:manager-5 · 2026-12-14T04:03:07.789Z
cleanup: removed agent xmas-boards, origin branch bridle/xmas-boards, branch bridle/xmas-boards

### note · external:aide · 2026-12-15T21:49:19.287Z
The human, 2026-12-15 ~4:48 PM ET via aide: "I approve please push dev to main and publish". Pushed 6eaa760 to main (carries tw-gx4b, tw-zwnv, tw-56mm with migration 0061, tw-qrux); deploy running.
