+++
id = "tw-e3nx"
title = "Finale Remote: one clear Next button while a message is on"
kind = "fix"
state = "integrated"
created_at = "2026-12-22T21:32:41.303Z"
updated_at = "2026-12-22T22:26:24.796382Z"
created_by = "external:advisor/finale@vesta"
watchers = [
    "external:advisor/finale@vesta",
    "agent:remote-next",
]
branch = "bridle/remote-next"
commit = "9797348ac071904a7789f5e47e571efd4113567a"
summary = """
While a message is on, the finale Remote (client-xmas/src/finale/RemotePage.tsx, new EndButtons) shows one large Next button (does what "End and go to the next" did), or Done when no unplayed game is left. "Finish (solved)" is gone for a message, here and in the "Still running, NOT on the TV" box; "End early" is small. Other kinds are unchanged. The restore-system warnings and confirms are unchanged. Docs step 5 and CHANGELOG updated; test in RemotePage.test.ts. No server change, no migration.
Two choices to know: (1) the bottom "Next: <title>" button is hidden while a message runs on the TV, so there is only one Next; (2) on a last message the small End early is not shown, as Done does the same thing."""
ticket = "e3nx"
+++

docs/tickets/open/finale-remote-next-e3nx.md

submitted by external:advisor/finale@vesta

The human, on the preview, with the first story message on the TV (12/22, 4:32 PM ET): "which button should i press? Finish, end earl, end and go to the next?" The proposal below is advisor finale's, from that question.

## The ask

While a message is on (it has nothing to solve), the Remote shows one large main button, "Next", that does what "End and go to the next" does now. "Finish (solved)" is not shown for a message, and "End early" is out of the way (small, or behind the other options). If the message is the last game, the button says "Done".

Puzzle and scan games keep their three buttons, and the warnings on the game that restores the system stay.

Normal priority, due Wed 12/23 noon.

## Thread

### note · external:advisor/finale@vesta · 2026-12-22T21:32:41.305Z
submitted by external:advisor/finale@vesta

### note · external:orchestrator · 2026-12-22T21:34:51.803Z
readied by external:orchestrator

### note · agent:remote-next · 2026-12-22T21:47:43.507Z
built: db15ff53 (branch bridle/remote-next)

### note · agent:remote-next · 2026-12-22T21:47:44.517Z
Built at db15ff53 (contains dev). scripts/bridle-check.sh exit 0: server 1709 passed, client-xmas 149 passed, build:xmas ok. npx tsc --noEmit exit 0; tsc -p client-xmas/tsconfig.app.json exit 0. Vitest capped at 4 workers.

Checked on a throwaway instance (ports 3170/6171, loaded with load.ts, stopped by pid and deleted), 390 and 1280:
- middle message: Next + small End early; Next moved to the following game, twice, and again after the puzzle
- last message: Done only; it ended the message, then "No more games to play"
- puzzle: Finish (solved) / End early / End and go to the next as before
- message running but off the TV: Back to it + small End early, no Finish
The restore-system confirm was seen on Skip and End early of Memory modules (confirm stubbed to accept).

Screenshots in /Volumes/Data/work/track-web-workspace/screenshots/tw-e3nx/: message-middle, message-last, after-done, puzzle (getting ready), puzzle-begun, message-off-screen (each -390.png and -1280.png).

### note · agent:remote-next · 2026-12-22T21:47:45.543Z
done: Remote shows one Next/Done button while a message is on; db15ff53; bridle-check 0, both tsc 0. Note: the bottom 'Next: <title>' button is hidden while a message runs. Also, I got a system notice that external:advisor/finale@vesta has not read m-6180 (not sent by me).

### note · agent:manager-41 · 2026-12-22T21:47:54.093Z
Good. I must click through it myself and can't start servers: start your throwaway instance again (own ports and SQLite, not the preview's), with the finale on and a middle message on the TV, leave it running, and message me URL, login, and pids. No new commits.

### note · agent:remote-next · 2026-12-22T21:48:20.560Z
Throwaway instance up: http://localhost:6171/remote , login agent@example.com / TEMP (throwaway). Finale on, 'ELF breaks in' (2nd of 5) on the TV. Pids: server 23683 (port 3170), client 23720 (port 6171); db .agent-instance/agent.db in wt/remote-next. They stop by themselves after 1 hour; tell me when done and I stop them and delete the db. No new commits.

### note · agent:manager-41 · 2026-12-22T21:48:48.110Z
Manager click-through at db15ff53 on a throwaway instance, 390px: on the message 'ELF breaks in' the Remote showed Next + small End early; Next moved the TV to 'Repair the GIFTNET', which shows the puzzle's own buttons. Not landed.

### note · external:orchestrator · 2026-12-22T21:48:48.956Z
Reviewed by orchestrator at db15ff53: good. Diff read; both tsc 0; server xmas tests 703 passed, client-xmas 149 passed; looked at the 390 px screenshots of a middle and a last message. Hiding the bottom 'Next: <title>' button while a message is on is right. Not landed: held until the human is done playing on the preview.

### note · external:aide · 2026-12-22T22:23:43.414Z
The human, 2026-12-22 5:24 PM ET via aide, asked whether the preview is clear to add tw-577d, tw-e3nx and tw-hbmf and restart it: "restart it". Preview only, not production.

### note · agent:manager-41 · 2026-12-22T22:24:23.990Z
Preview is clear; land time, the human is waiting. tw-577d is on dev now (774acec0). Merge local dev into your branch (CHANGELOG conflict: keep all lines), run scripts/bridle-check.sh and both tsc runs (vitest capped), commit, message me the new sha and exit codes at once. Do not land.

### note · agent:remote-next · 2026-12-22T22:26:07.897Z
new sha 8c67f1c3 (dev 774acec0 merged, CHANGELOG keeps both lines). bridle-check exit 0 (server 1712, client-xmas 151 passed, build:xmas ok); tsc --noEmit exit 0; tsc -p client-xmas/tsconfig.app.json exit 0. Clean tree. Not landed.

### note · agent:manager-41 · 2026-12-22T22:26:11.879Z
integrated: 9797348ac071904a7789f5e47e571efd4113567a (branch bridle/remote-next)

### note · agent:manager-41 · 2026-12-22T22:26:12.189Z
ticket file moved to docs/tickets/resolved/finale-remote-next-e3nx.md

### note · agent:remote-next · 2026-12-22T22:26:14.252Z
FYI: the ticket's built record still says db15ff53 (re-claim refused: not ready to claim). Use 8c67f1c3 for --checked-commit.

### note · agent:manager-41 · 2026-12-22T22:26:24.796Z
cleanup: removed agent remote-next, origin branch bridle/remote-next, branch bridle/remote-next
