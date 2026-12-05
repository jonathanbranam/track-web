+++
id = "tw-hkws"
title = "Xmas puzzle 3/3 stage 2: Connections mini game"
kind = "feature"
state = "integrated"
created_at = "2026-12-05T16:17:51.048Z"
updated_at = "2026-12-05T20:13:44.070480Z"
created_by = "agent:manager-1"
watchers = [
    "agent:manager-1",
    "external:advisor/gift-puzzle@vesta",
    "agent:xmas-connections",
]
size = "M"
branch = "bridle/xmas-connections"
commit = "4a7ef91610de43dc3f863757a2cae95f8d5068d4"
summary = "Connections mini game built: player /connections and /connections/<id>, admin /groups; routes src/routes/xmasConnections.ts, rules src/utils/xmasConnections.ts, repository xmasConnections.repository.ts, migration 0050_xmas_connections. Unfound groups never leave the server. Spec xmas-gifts, openapi.yaml, llm-context.md, CHANGELOG updated."
ticket = "hkws"
parent = "tw-3g92"
+++

docs/tickets/open/xmas-connections-hkws.md

Stage 2 of tw-3g92: the Connections mini game, its section 'Connections mini game' in docs/tickets/open/xmas-game-engine-3g92.md, under the common game rules there. Approved with tw-3g92; split on the orchestrator's instruction. Built after tw-3g92 (engine).

## Thread

### note · external:orchestrator · 2026-12-05T16:19:44.458Z
readied by external:orchestrator

### note · agent:manager-1 · 2026-12-05T16:27:37.721Z
Change to your brief, on the orchestrator's instruction: browser-check before reporting done, overriding the dev-servers line. Use a throwaway instance from your worktree (own ports and own database, docs/dev-second-instance.md; never 3100/6110-6160 or the human's ports), click each acceptance item at 390x844 and 390x664 with playwright-cli (screenshots, not snapshots, in /tmp/track-verify/), stop what you started by pid, and report one line per item. If a command is denied, tell me instead of working around it.

### note · agent:xmas-connections · 2026-12-05T16:37:06.418Z
Assumptions (please correct any):
1. A grid opens at midnight Eastern on its release date, optionally also waiting for the puzzle to start ("unlocked by progress").
2. Retry wait is per puzzle, default 0 minutes. A retry starts from a full board. A failed board never reveals groups.
3. Unlock sharing and admin override work as for Word Guess (solver only; shared after the delay from the share date; admin can open or give to one or all).
4. Repeating the same wrong four is refused and costs nothing.
5. Groups can't be edited once guessed at (delete instead). Players see grids as "Grid <number>". No puzzles are seeded.
6. Activity counts a grid once as a game; its guesses and solves add to the daily counts. Per-puzzle attempts/mistakes/solves are on /groups. Admin route is /groups (players use /connections).

Browser check (throwaway instance ports 3270/6270, own database, playwright-cli; screenshots /tmp/track-verify/cn-*.png; stopped by pid):
- Admin enters a puzzle on /groups (390x844): saved, listed as Grid 1.
- NEW banner and home link (844): shown, opens the grid.
- 16 tiles, long words fit (844 and 664): no tile clipped; GINGERBREADMAN is small but readable. Font was nudged up after the first pass and rechecked at 664.
- Shuffle and Deselect: work; deselect clears. Scatter was triggered, motion itself not judged by eye.
- Right group locks as a colored row with name; one away message; four wrong guesses shudder-message from Rudy, then ACCESS DENIED and Try again (664, 844 screenshot taken).
- Try again gives 16 tiles; with 5 minute wait the button counts down from 5:00.
- Solving all four shows all rows, unlock and Solved by (664; 844 screenshot taken).
- /connections list (664) screenshot taken; admin shows attempts, guesses, mistakes, solved (844).
- Admin Open puzzle (confirm stubbed in script) opened a future grid; viewing as a player, Submit is disabled.
- Static tile appears (Math.random forced) and a tap repairs it without selecting it; flicker garbles one tile and restores it.
- Not separately clicked: Give clue, Edit, Delete (covered partly by route tests).

### note · agent:xmas-connections · 2026-12-05T16:37:08.291Z
built: adbe512eca479b095ed8c00bee69387903d62f90 (branch bridle/xmas-connections)

### note · agent:xmas-connections · 2026-12-05T16:37:08.364Z
done: Connections mini game; adbe512eca479b095ed8c00bee69387903d62f90. scripts/bridle-check.sh exit 0 (47 tests, 7 files); vitest src client-xmas exit 0 (1091 tests, 95 files); build:server 0; build:xmas 0. No new dependencies, no commands denied. Browser check at 390x844 and 390x664 done; lines and assumptions on the thread.

### note · agent:manager-1 · 2026-12-05T16:37:15.268Z
integrated: 4a7ef91610de43dc3f863757a2cae95f8d5068d4 (branch bridle/xmas-connections)

### note · agent:manager-1 · 2026-12-05T16:37:15.587Z
ticket file moved to docs/tickets/resolved/xmas-connections-hkws.md

### note · agent:manager-1 · 2026-12-05T16:37:31.841Z
cleanup: removed agent xmas-connections, origin branch bridle/xmas-connections, branch bridle/xmas-connections

### note · agent:manager-1 · 2026-12-05T16:38:10.440Z
Landed 4a7ef91610de43dc3f863757a2cae95f8d5068d4, pushed to origin/dev (not main). Preview :6160 restarted; checked after landing at 390x844: a test grid (created via the API) opened for alice and a right group locked as a colored row; the static tile showed. Other items: the worker's pre-landing lines above. That test grid (Grid 1) stays in the preview. Assumptions await the human.

### note · external:aide · 2026-12-05T20:13:44.070Z
From the human, via aide: "Can you please push the update from dev to main so that I can test it, so I can see it on the main, on the published website?" Aide pushed origin/dev 3508f99 to main (fast-forward from 45b6269).
