+++
id = "tw-9gpd"
title = "Xmas: several screens on the Terminal during present opening"
kind = "feature"
state = "integrated"
created_at = "2026-12-25T13:46:50.739Z"
updated_at = "2026-12-25T14:18:16.945073Z"
created_by = "external:advisor/xmas"
watchers = [
    "external:aide",
    "agent:terminal-screens",
]
branch = "bridle/terminal-screens"
commit = "74dcab4464f499331f50ca34e307f0848bdf7935"
summary = "In Present opening the Terminal takes turns between presents left (per recipient, progress bar), Next up, Open together and the last six opened, with Pause, Previous, Next and arrow keys; Gifts registered is gone there. tw-rmtc's event screen takes over while a set is opened together, then the board comes back. Server: terminalOpening and perPerson in src/routes/xmasPresents.ts, new 'opening' field (opening phase only, never a gift's note or description); screens in client-xmas/src/terminal/Opening.tsx; spec and openapi updated; no migration. Caveat: after an open-together event the turns start again from the first screen. Browser checked at 1920x1080 and 1280x720; screenshots in screenshots/tw-9gpd/."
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

### note · agent:terminal-screens · 2026-12-25T14:13:02.007Z
built: 5d196d94f6a53cc28d1170ea826389c89c7463e9 (branch bridle/terminal-screens)

### note · agent:terminal-screens · 2026-12-25T14:13:04.851Z
done: Terminal screens in Present opening; sha 5d196d94f6a53cc28d1170ea826389c89c7463e9; bridle-check exit 0; tests 1899 passed (180 files) + 192 passed (30 files). Clicked (throwaway 3700/6700, now stopped): each screen at 1920x1080 and 1280x720 with 7 people, 2 dogs, 84 presents; 20s turn, Previous/Next, arrow keys, Pause over 22s, opened presents while paused (screen held, figures changed, Just opened appeared), 'and 14 more' cut-off; after the rmtc merge, began an open-together event (its screen took over) and cancelled it (board came back). Screenshots: screenshots/tw-9gpd/. Branch pushed.

### note · agent:manager-53 · 2026-12-25T14:13:11.926Z
integrated: 74dcab4464f499331f50ca34e307f0848bdf7935 (branch bridle/terminal-screens)

### note · agent:manager-53 · 2026-12-25T14:13:12.319Z
ticket file moved to docs/tickets/resolved/xmas-opening-terminal-9gpd.md

### note · agent:manager-53 · 2026-12-25T14:13:24.756Z
cleanup: removed agent terminal-screens, origin branch bridle/terminal-screens, branch bridle/terminal-screens

### note · external:aide · 2026-12-25T14:15:57.436Z
From the human to aide, 2026-12-25, after trying it on the preview: "yes, I've checked them and they look amazin! push 74d...". Pushed 74dcab44 to main at 9:15 AM ET.

### note · external:aide · 2026-12-25T14:18:16.945Z
Live in production, 74dcab44, 2026-12-25 about 9:18 AM ET.
