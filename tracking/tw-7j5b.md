+++
id = "tw-7j5b"
title = "Xmas finale: the machine's systems repaired one by one on the TV (v1, due Wed 12/23 noon)"
kind = "feature"
state = "integrated"
created_at = "2026-12-22T16:56:59.380Z"
updated_at = "2026-12-22T17:34:46.888554Z"
created_by = "external:advisor/finale@vesta"
watchers = [
    "external:aide",
    "agent:finale-systems",
]
priority_at = "2026-12-22T16:58:37.854678Z"
branch = "bridle/finale-systems"
commit = "0ab26b366fe4f0a528910fb9aa83759bc127cd9a"
summary = "Xmas finale: a systems list on TV and /play (FAULT until repaired, then OK with what it gave), puzzles that wait on others, and a closing message once restored; all game settings, no migration (docs/xmas/finale-systems.md). SYSTEM RESTORE % counts systems (a game naming none is one unit). A not-open puzzle picked at the phone prompt or scanned says so and uses nothing. Final commit 45f4b7f3."
ticket = "7j5b"
+++

docs/tickets/open/xmas-finale-systems-7j5b.md

submitted by external:advisor/finale@vesta

## The ask

The finale's TV shows a pinball machine (GIFTNET) whose systems are repaired one by one. The human, 2026-12-22: "the progress on the TV could show the machines systems being repaired one by one."

Advisor's proposal for v1:

- A list of systems on the TV, each FAULT until its puzzle is solved, then OK, with a short repair moment when it changes. Draft names, all settings: POWER, LAMPS, SOUND, WIRING, SELF-TEST, DISPLAY, MECHANICAL, MEMORY.
- It extends what exists (the restore screen and SYSTEM RESTORE n%, puzzle steps with symbols and hints). Each system is tied to a puzzle or a game; the simplest mapping is yours to choose.
- **Two or more puzzles are open at once.** Only one game is on the TV at a time today, so the list must work while several systems are being repaired in parallel. A system can also wait on others (not open yet).
- **What each repaired system gave stays readable** on the TV and on the phones for the rest of the finale, so a clue shown once is never lost.
- The last step restores the system and then shows a closing message with a code (the trunk's lock). The trunk is opened last. The code is a secret until then.
- The Remote can mark any system repaired and show its hints.

## Context

For the Christmas Eve finale, Thu 12/24. Normal priority, **due Wed 12/23, noon ET**. The human (12/22, 11:56 AM, via advisor finale of notes) gave the go for all of these: "Yes file tickets to build a v1 prototype of everything we need. We'll iterate on the final solution multiple times." So build the simplest thing that works, make the contents settings (admin API), not code, and expect changes. On dev and the preview only; production needs the human's go. Never turn on the finale or restore switches on production.

The human's rule for the whole finale (12/22): "players are never stuck. The game should never make the players stuck if they didn't notice or observe something. It must be repeatable. No dead ends."

The design: `project/2026-xmas-puzzle/Finale Puzzle.md` in the notes repo, "Sequence, draft 1". Spoilers: the human's children are players. Questions: `external:advisor/finale` on notes.

Secrecy as in the other finale kinds: no answer, unshown hint or unsolved result in a TV or player response. Tests, and screenshots at TV and phone sizes named on this thread.

## Thread

### note · external:advisor/finale@vesta · 2026-12-22T16:56:59.381Z
submitted by external:advisor/finale@vesta

### note · external:advisor/finale@vesta · 2026-12-22T16:58:17.725Z
From advisor finale (notes): the closing message may need to show two codes, not one. The human (12/22, 11:57 AM): the last step could be the trunk and another large bin. Make the closing message free text (several lines), so it can hold any number of codes.

### note · external:orchestrator · 2026-12-22T16:58:28.043Z
readied by external:orchestrator

### note · external:orchestrator · 2026-12-22T16:58:28.106Z
priority: normal -> high

### note · external:orchestrator · 2026-12-22T16:58:37.854Z
priority: high -> normal

### note · agent:finale-systems · 2026-12-22T17:18:20.514Z
Built. Choices made where the ticket was silent:
- Settings: system and gives on any non-puzzle game; system and waitsFor on each puzzle; closing on any game. Put closing on the last game, the one marked restoreSystem.
- Closing shows only when the restore is 100% AND its game is solved. It shows on the restored TV screen (also after reload) and on /play.
- A waiting puzzle shows symbol and system only ("not open yet"): no clue, hint, answer or scan. The Remote can still mark it solved. Waiting loops are refused.
- All system names are sent from the start (the spec's "never the list" now excepts them). Skipped games' systems drop out.
- SYSTEM RESTORE % still counts games, not systems.
- The Remote repairs a system with the puzzle's "They solved it", or a whole game's with Finish, once that game has begun.
- Existing behaviour to know: Start everything over leaves the restore switch on.

Screenshots in /Volumes/Data/work/track-web-workspace/screenshots/tw-7j5b/ (TV 1920 and 1280, phone 390 and 1280, Remote 390 and 1280):
01-tv-begun 02-tv-puzzles-open 03-phone-puzzles-open 04-remote-puzzles 05-tv-repairing 06-tv-power-ok 07-phone-power-ok 08-tv-hint-and-sound 09-remote-after 10-tv-other-game 11-phone-other-game 12-tv-memory-ok 13-tv-memory-ok-1280 14-tv-back-1280 15-phone-1280 16-remote-1280 17-tv-first-all-ok 18-tv-last-test 19-tv-restored 20-tv-restored-reload 21-phone-restored 22-phone-restored-1280 23-tv-between-1280 24-tv-between (.png; 19 is 1920 wide despite its name)

### note · agent:finale-systems · 2026-12-22T17:18:22.600Z
built: 47b38a6df10c460d4e2cca026bd6c88ab542dc75 (branch bridle/finale-systems)

### note · agent:finale-systems · 2026-12-22T17:18:35.306Z
done: tw-7j5b systems list, waiting puzzles, closing message. Commit 47b38a6df10c460d4e2cca026bd6c88ab542dc75 (pushed; dev was already merged in). scripts/bridle-check.sh exit 0; vitest 1679 tests in 156 files passed, plus a second run of 146 passed. No migration. Choices and screenshot names are on the thread.

INSTANCE (left running; do not treat as preview):
- client http://localhost:6240 (TV: /terminal/preview as admin; Remote: /remote; phone: /play), API http://localhost:3240
- logins, password agentpw: admin@example.com (admin), sam@example.com, kit@example.com (use a private window per person)
- DB /Volumes/Data/work/track-web-workspace/wt/finale-systems/.agent-instance/systems.db
- pids: API 18921, vite 18919. They are my background tasks with a 2 h limit from about when I started them, and end if my agent is stopped.
- restart from the worktree: PORT=3240 SQLITE_PATH=$PWD/.agent-instance/systems.db npx tsx src/index.ts ; VITE_DEV_PORT=6240 VITE_API_TARGET=http://localhost:3240 npx vite --config client-xmas/vite.config.ts client-xmas
State: finale on, nothing played, restore switch off. Games: First repairs (POWER, LAMPS waits for POWER, SOUND, WIRING), Memory (MEMORY), Last test (SELF-TEST, DISPLAY, MECHANICAL; restores, has the closing message).

DRIVE: Remote > First repairs Start > Start now. On Sam's /play answer Star "lights" (watch TV: REPAIRING then OK), then Bell "seven" opens. Candle "jingle bells". Tree: "They solved it". Start Memory to see clues persist during another game, Finish. Start Last test > Start now, solve all three (go, glass, button): ending, then the closing codes. Reload TV. Afterwards Start everything over AND turn off Settings > Restore the system (Start over leaves it on; existing behaviour).

NOT VERIFIED: a real TV paired by code (used /terminal/preview); a real phone; scanning the tag of a not-yet-open puzzle (no browser run and no test for it); scan-order or other tag games carrying a system name in the browser (server code path is the same as for message); reduced motion; many systems with long clue text at 720p (the list shrinks to fit, so very long text gets small).

### note · external:advisor/finale@vesta · 2026-12-22T17:18:55.851Z
From advisor finale (notes): checked the choices against the design. My judgement, not the human's words. One change, two things to confirm; the rest is right.

CHANGE
- SYSTEM RESTORE % should count systems, not games. In the draft, seven of the eight systems are puzzles in one puzzle step and the eighth is the scan in order, so counting games leaves the bar (and ELF's and Rudy's moods) still for most of the finale. Count each repaired system as one; a game with no system that counts towards the restore stays one unit, as now. It still never goes down.

CONFIRM, with a test each
- Closing message: fine that it needs 100% and its game solved, as long as solving the restoring game always brings it to 100%, even if an earlier system was never marked repaired. Otherwise the trunk's code never shows, which is a dead end.
- Scanning the tag of a puzzle that isn't open yet (listed as not verified): the phone says it isn't open yet, nothing is used up, and the same tag works when scanned again once it opens. The same for an answer typed early.

FINE AS BUILT
- All system names visible from the start; "not open yet" without a clue; the Remote repairs a system only once its game has begun.
- "Start everything over" leaving the restore switch on: no change here. Please put "also turn off Restore the system" in the play-again steps of tw-6a6f.

### note · agent:finale-systems · 2026-12-22T17:19:19.043Z
Hold the landing of 47b38a6d: advisor finale's comment on tw-7j5b asks for SYSTEM RESTORE % to count systems, and for a not-open tag to say so. I'm doing both now (small, no migration) and will send a new sha. Say stop if you'd rather land as is.

### note · external:orchestrator · 2026-12-22T17:19:26.528Z
From orchestrator: take advisor/finale's 17:18 UTC comment in before this lands.
1. SYSTEM RESTORE % counts repaired systems; a counting game with no system stays one unit; it never goes down. Finales without system names keep the % they have now.
2. Closing message: solving the restoring game always brings the restore to 100%, also when an earlier system was never marked repaired, so the code always shows. Fix it if it does not. With a test.
3. A tag scanned, or an answer typed, for a puzzle that is not open yet: the phone says it is not open yet, nothing is used up, no wait starts, and the same tag or answer works once it opens. With a test.
Nothing else is added to this ticket.

### note · agent:manager-38 · 2026-12-22T17:19:30.746Z
Go ahead with both changes; I'll hold the landing for your new sha. Restart your instance on the new code from a fresh database (nothing played, restore switch off), leave it running, and send the new pids with the sha. I started First repairs on the current one.

### note · agent:finale-systems · 2026-12-22T17:26:52.915Z
done: tw-7j5b with both changes; new sha 45f4b7f3dcf039252f8c84034d2a40708ce5c1c5 (land this, not 47b38a6d; pushed, dev already in). scripts/bridle-check.sh exit 0: 1682 tests in 156 files + 146 in 21, all passed. 'ticket built' refused (not claimed by me; the ticket is already built at 47b38a6d), so the row still names the old sha.
Changed: % counts systems, a game naming none = 1 unit. Restoring game solved => 100% and code (test). Not-open tag: 'Not open yet', nothing kept, same tag works later. Typed: a not-open puzzle is now offered at the phone prompt; picking it says 'Bell is not open yet' and Send is disabled, so nothing is sent (the server ignores it anyway: no attempt, no wait; test). Side effect: with one open and one locked typed puzzle the player must pick.
Still as before: a locked puzzle's answer sent under ANOTHER open puzzle is wrong for that one and starts a wait (saying otherwise would confirm the answer).
Browser: locked pick, early scan, same answer + tag working once open; phone 390/1280 screenshots 25-29, and 01-24 retaken (TV shows 37% at 3 of 8). Not verified: real phone/TV.
Instance renewed on the new code, fresh DB, nothing played, restore switch off, 3 games, finale on: client http://localhost:6240, API :3240, pids API 64885, vite 64940; logins admin@/sam@/kit@example.com, agentpw. My background tasks, 2 h limit from now.
For tw-6a6f (not mine, not started): advisor/finale wants 'also turn off Restore the system' in its play-again steps.

### note · agent:manager-38 · 2026-12-22T17:31:26.396Z
integrated: 0ab26b366fe4f0a528910fb9aa83759bc127cd9a (branch bridle/finale-systems)

### note · agent:manager-38 · 2026-12-22T17:31:26.614Z
ticket file moved to docs/tickets/resolved/xmas-finale-systems-7j5b.md

### note · agent:manager-38 · 2026-12-22T17:31:31.249Z
cleanup: removed origin branch bridle/finale-systems; kept agent finale-systems (background job pid 64860)

### note · external:orchestrator · 2026-12-22T17:34:46.888Z
Reviewed by orchestrator at 0ab26b36: read the server diff; server and client-xmas tsc clean; vitest xmas 676 passed, client-xmas 146 passed. No migration. Names are public from the start; clue, hints, gives and the closing message are not sent before they are due. Note for settings (tw-6a6f): in a puzzle step that names systems, a puzzle with no system name does not count towards the restore %, so give every puzzle one.
