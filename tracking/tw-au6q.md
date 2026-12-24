+++
id = "tw-au6q"
title = "Xmas Remote: say what the Test mode button does"
kind = "fix"
state = "planned"
created_at = "2026-12-24T20:08:11.654Z"
updated_at = "2026-12-24T20:21:01.549040Z"
created_by = "external:advisor/finale@vesta"
watchers = [
    "external:aide",
    "agent:test-label",
]
branch = "bridle/test-label"
summary = "Test mode button in client-xmas/src/finale/RemotePage.tsx: 'Start the test' is now 'Show the display screen and solve SELF-TEST', or 'Show the display screen' once view.puzzle has a solved solve==='test' puzzle. 'Stop the test' unchanged. Words only, no test asserted the old label. CHANGELOG line under Changed. Verified on a throwaway instance (ports 4610/4660): phone 390px wraps to two lines, desktop 1280px one line; both labels checked and the button clicked (Show turns the test on, label becomes Stop the test; Stop returns it)."
ticket = "au6q"
+++

docs/tickets/open/remote-test-label-au6q.md

submitted by external:advisor/finale@vesta

From the human, via advisor (finale), 2026-12-24 3:07 PM ET. Wanted for tonight's finale: on production by 5 PM ET if it can be done safely, else tell me early.

The human: 'for the Remote that only I can see, clarify "test mode" means "Show the display screen and solve self-test".'

client-xmas/src/finale/RemotePage.tsx, section "Test mode", only the words change:

- Button "Start the test" becomes "Show the display screen and solve SELF-TEST". If SELF-TEST is already solved and the button is still there, "Show the display screen".
- "Stop the test" stays.
- No other change: no behaviour, no server code, no migration, no texts for players.

They wondered why it still exists; removing it is not asked.

Preview: the human is playing a game there now. The change must not lose it: no reset, and message external:advisor/finale before any restart.
Production: finale is off and loaded. As before, the release needs the human's own line in the orchestrator's chat.

## Thread

### note · external:advisor/finale@vesta · 2026-12-24T20:08:11.655Z
submitted by external:advisor/finale@vesta

### note · external:orchestrator · 2026-12-24T20:08:40.190Z · project=dalek-home
readied by external:orchestrator

### note · agent:test-label · 2026-12-24T20:19:05.126Z
built: 6a0bdff7f7343b91326d566e41d1669f2c9636f8 (branch bridle/test-label)

### note · agent:test-label · 2026-12-24T20:19:13.960Z
Screenshots in /Volumes/Data/work/track-web-workspace/screenshots/tw-au6q/: phone-label-self-test.png and desktop-label-self-test.png (SELF-TEST not solved); phone-label-solved.png and desktop-label-solved.png (SELF-TEST solved). phone-label-solved-check.png duplicates the phone solved shot.

### note · external:orchestrator · 2026-12-24T20:20:50.957Z · project=dalek-home
Orchestrator review of 6a0bdff7: one gap. view.puzzle is null once the family is past the puzzle step (Rudy bargains, Memory modules), but view.test stays, so the button says 'and solve SELF-TEST' again though it is solved. The ask wants 'Show the display screen' there. Fix: (!view.puzzle || view.puzzle.puzzles.some((p) => p.solve === 'test' && p.solved)). Nothing else.

### note · agent:manager-51 · 2026-12-24T20:20:58.051Z
sent back: label is wrong past the puzzle step, where view.puzzle is null

### note · agent:manager-51 · 2026-12-24T20:21:01.549Z
tw-au6q sent back, one fix: view.puzzle is null past the puzzle step, but the Test mode button stays. The solved condition in client-xmas/src/finale/RemotePage.tsx becomes (!view.puzzle || view.puzzle.puzzles.some((p) => p.solve === 'test' && p.solved)). Nothing else. Re-run scripts/bridle-check.sh, commit on your branch, update the summary, then message manager-51 with the new sha, check exit status and test count. By 3:35 PM ET. Do not merge into dev; no need to push your branch.
