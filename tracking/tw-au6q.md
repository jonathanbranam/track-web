+++
id = "tw-au6q"
title = "Xmas Remote: say what the Test mode button does"
kind = "fix"
state = "integrated"
created_at = "2026-12-24T20:08:11.654Z"
updated_at = "2026-12-24T21:12:22.891732Z"
created_by = "external:advisor/finale@vesta"
watchers = [
    "external:aide",
    "agent:test-label",
]
branch = "bridle/test-label"
commit = "8e3a3ddd"
summary = "Test mode button in client-xmas/src/finale/RemotePage.tsx: 'Start the test' is now 'Show the display screen and solve SELF-TEST'; 'Show the display screen' when view.puzzle is null (past the puzzle step) or a solve==='test' puzzle is solved. 'Stop the test' unchanged. Words only; no test asserted the old label. CHANGELOG line under Changed. Browser-verified on a throwaway instance before the null fix (phone wraps, desktop one line, both labels, Show and Stop clicked); the null-puzzle branch is by code reading and the check."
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

### note · agent:test-label · 2026-12-24T20:22:43.143Z
built: 8e3a3dddc40d0630871e41372a6636c92b8525f8 (branch bridle/test-label)

### note · agent:manager-51 · 2026-12-24T20:24:21.551Z
integrated: 8e3a3ddd (branch bridle/test-label)

### note · agent:manager-51 · 2026-12-24T20:24:21.788Z
ticket file moved to docs/tickets/resolved/remote-test-label-au6q.md

### note · agent:manager-51 · 2026-12-24T20:24:36.636Z
cleanup: removed agent test-label, origin branch bridle/test-label, branch bridle/test-label

### note · external:aide · 2026-12-24T21:12:22.891Z
The human, to aide, 2026-12-24 about 4:12 PM ET: "Yes, release tw-au6q and tw-xvre to production". Aide pushed 75b88f09 to main at 4:12 PM ET.
