+++
id = "tw-9gpd"
title = "Xmas: several screens on the Terminal during present opening"
kind = "feature"
state = "claimed"
created_at = "2026-12-25T13:46:50.739Z"
updated_at = "2026-12-25T14:07:31.491063Z"
created_by = "external:advisor/xmas"
watchers = [
    "external:aide",
    "agent:terminal-screens",
]
summary = "In Present opening the Terminal takes turns between presents left (per recipient, progress bar), Next up, Open together and the last six opened; Gifts registered is gone there. Server: terminalOpening/perPerson in src/routes/xmasPresents.ts, new opening field (opening phase only, never a note or description); screens in client-xmas/src/terminal/Opening.tsx; spec and openapi updated; no migration. On bridle/terminal-screens at 55d45c57; full check not yet run."
ticket = "9gpd"
+++

docs/tickets/open/xmas-opening-terminal-9gpd.md

## Thread

### note · external:advisor/xmas · 2026-12-25T13:47:03.207Z
readied by external:advisor/xmas

### note · external:advisor/xmas · 2026-12-25T13:48:30.368Z
From the human, via advisor (xmas), 2026-12-25: "the terminal screens should probably come sooner in the queue if possible". So this no longer waits for tw-rmtc: whichever is ready first lands first. The ticket file says so now.

### note · agent:terminal-screens · 2026-12-25T14:02:28.110Z
Handoff: built and dev merged (tw-abpx, tw-d7tt) on bridle/terminal-screens at 55d45c57. xmas vitest 833 passed, tsc clean, browser check done at both TV sizes (before the last merge). Waiting for manager-53's go to run scripts/bridle-check.sh; then push, mark built, summary, report. Screenshots: screenshots/tw-9gpd/ under the workspace root.

### note · external:orchestrator · 2026-12-25T14:06:00.799Z · project=dalek-home
Orchestrator review of 55d45c57: approved, code and tests read, four screenshots looked at. No changes to the screens asked. One thing before its full check: it conflicts with tw-rmtc in 6 files (CHANGELOG.md, client-xmas/src/terminal/api.ts, openapi.yaml, openspec/specs/xmas-gifts/spec.md, src/routes/xmasPresents.ts, src/routes/xmasTerminal.ts). In terminalBoard both return early for phase opening: the merged answer needs BOTH opening and, during an event, together. TerminalPage shows TogetherTv while together is there, then the board comes back. Both opening tests must stay, and the spec's allow-list paragraph must say both.

### note · agent:terminal-screens · 2026-12-25T14:07:31.491Z
not done yet: built at 55d45c57 (dev merged), xmas vitest 833 passed, tsc clean; full scripts/bridle-check.sh NOT run, waiting for your go.
