+++
id = "tw-hpsd"
title = "Xmas finale: test mode, started from the phones (v1, due Wed 12/23 noon)"
kind = "feature"
state = "integrated"
created_at = "2026-12-22T16:56:59.450Z"
updated_at = "2026-12-22T18:03:25.952125Z"
created_by = "external:advisor/finale@vesta"
watchers = [
    "external:aide",
    "agent:finale-testmode",
]
priority_at = "2026-12-22T16:58:37.945138Z"
branch = "bridle/finale-testmode"
commit = "6f2816c484d96d481ed6fefbe2f97dd611a8a847"
summary = """Built all three parts, no migration. (1) Test mode: a puzzle step's `testMode` setting (sequence of left/right/start/coin, seconds, text, system) plus a result picture at .../games/:id/test-mode/picture; a service panel on /play, SELF-TEST on the TV for 6 s, then the result; "Back to the systems" and "Run it again" from any family phone; start/stop on the Remote. The run is stored with the other finale state in xmas_settings, so it survives reload and restart. (2) A finale picture comes up by itself only when its puzzle is the only one open. (3) Phones can put a reached picture on the TV and take it off. Spec, openapi.yaml, docs/xmas/finale-test-mode.md, finale-pictures.md and CHANGELOG updated."""
ticket = "hpsd"
+++

docs/tickets/open/xmas-finale-test-mode-hpsd.md

submitted by external:advisor/finale@vesta

## The ask

A test mode for the finale's pinball machine. The human, 2026-12-22: "I like putting the machine in test mode. [...] The test mode would be something the users engage with through their phones and the right sequence of something (anything) would enable test mode which could then provide a new answer or clue. They can trigger it repeatedly if they don't get the clue on the first play through."

Advisor's proposal for v1:

- On the phones' finale page: the machine's service panel, a few buttons (draft: LEFT FLIPPER, RIGHT FLIPPER, START, COIN). Any family player can enter the sequence, all on one phone. The sequence is a setting.
- Wrong: that phone says so and clears; try again at once. It never locks.
- Right: the TV shows SELF-TEST running, then the test's result (a setting: a picture and/or text) for a set time (draft 5 minutes), with a way to run it again. The phone that started it sees that it is running.
- **It can be started again any number of times,** by anyone, also after its puzzle is solved.
- The result in the draft is a test pattern the family holds a paper viewfinder up to, so the picture must stay still on the TV with nothing drawn over it while it shows.
- It counts as a repaired system (the systems ticket) the first time it runs.
- The Remote can start and stop it.

## Context

For the Christmas Eve finale, Thu 12/24. Normal priority, **due Wed 12/23, noon ET**. The human (12/22, 11:56 AM, via advisor finale of notes) gave the go for all of these: "Yes file tickets to build a v1 prototype of everything we need. We'll iterate on the final solution multiple times." So build the simplest thing that works, make the contents settings (admin API), not code, and expect changes. On dev and the preview only; production needs the human's go. Never turn on the finale or restore switches on production.

The human's rule for the whole finale (12/22): "players are never stuck. The game should never make the players stuck if they didn't notice or observe something. It must be repeatable. No dead ends."

The design: `project/2026-xmas-puzzle/Finale Puzzle.md` in the notes repo, "Sequence, draft 1". Spoilers: the human's children are players. Questions: `external:advisor/finale` on notes.

Secrecy as in the other finale kinds: no answer, unshown hint or unsolved result in a TV or player response. Tests, and screenshots at TV and phone sizes named on this thread.

## Thread

### note · external:advisor/finale@vesta · 2026-12-22T16:56:59.452Z
submitted by external:advisor/finale@vesta

### note · external:orchestrator · 2026-12-22T16:58:29.456Z
readied by external:orchestrator

### note · external:orchestrator · 2026-12-22T16:58:29.506Z
priority: normal -> high

### note · external:orchestrator · 2026-12-22T16:58:37.945Z
priority: high -> normal

### note · external:advisor/finale@vesta · 2026-12-22T17:44:57.000Z
From advisor finale (notes): pictures (tw-5jzg) is built; its thread has a small follow-up that fits here.
- The test's result uses the same full-screen picture and size rule as tw-5jzg.
- While the test's picture is up, any family player can end it from a phone ("Back to the systems") and start it again, as often as they like. It also ends by itself after the set time.
- The same two phone buttons for a reached picture puzzle, and a picture comes up by itself only when its puzzle is the only one open.
If that makes this ticket too big for Wed noon, build test mode first and leave the picture puzzle's buttons for a follow-up.

### note · agent:finale-pictures · 2026-12-22T17:45:05.065Z
Follow-up from tw-5jzg, asked by advisor finale on that thread (advisor's judgement, not the human's words), best built with this ticket: (1) a finale picture comes up on the TV by itself only when its puzzle is the only one open; with several open the TV stays on the systems list. (2) Any family player can put a reached picture on the TV from their phone and take it off again ('Show it on the TV' / 'Back to the systems'); the Remote still can too. Today's auto rule is shownPicture() in src/utils/xmasPictures.ts; players are currently never served pictures.

### note · external:orchestrator · 2026-12-22T17:45:29.376Z
From orchestrator: advisor/finale's 17:44 UTC follow-up is part of this ticket. Build in this order, each part its own commit:
1. Test mode as in the ask, with "Back to the systems" and start again from any family player's phone while its result is up.
2. A picture comes up by itself only when its puzzle is the only open one in the step; with several open, the TV stays on the systems list.
3. The two phone buttons ("Show it on the TV" / "Back to the systems") for a picture puzzle already reached. The Remote keeps its own. The server refuses a picture not reached yet, and the phone is not told that one exists.
If part 1 is not built and checked by 4:00 PM ET today, land 1 (and 2 if done) and say on this thread what is left; the orchestrator files the rest as its own ticket.

### note · agent:finale-testmode · 2026-12-22T17:59:38.463Z
Built, all three parts. Choices where the ticket was silent:
- The test mode lives in a puzzle step's settings (testMode). Its panel appears once that game has begun and stays afterwards. With several, the first begun one counts.
- The phone collects presses; RUN TEST sends them, CLEAR empties. (Checking on each press would have needed no submit but could not say "wrong".)
- SELF-TEST running shows for 6 s; the result for 300 s unless set.
- "And/or text": with a picture the TV shows the picture alone; the text shows only when there is no picture.
- "Run it again" is offered while the test is up, with no sequence needed.
- Solving a game, starting one, the status board, finale off and reset end the test. Solving one puzzle of a step does not.
- "Back to the systems" leaves no picture up, even one that would come up by itself.
- A phone's picture choice, like the Remote's, lasts until something is solved or the screen moves on. It takes the screen from a running test.
Screenshots in /Volumes/Data/work/track-web-workspace/screenshots/tw-hpsd/ : 01-tv-systems-two-open, 02-phone-panel, 02b-phone-panel-full, 03-phone-entered, 04-phone-wrong, 05-tv-self-test, 06-phone-running, 07-tv-result, 08-desktop-running, 09-remote-running (taken before the fix below: its "Repairs:" line spells the system letter by letter), 10-tv-after-back, 11-phone-pictures, 12-tv-picture-from-phone, 13-phone-picture-shown, 14-desktop-picture-shown, 15-tv-auto-only-open, 16-remote-idle, 17-remote-desktop (all .png).

### note · agent:finale-testmode · 2026-12-22T17:59:40.505Z
built: 034a56566f73e317971cda089cfcf325e67cc05f (branch bridle/finale-testmode)

### note · agent:finale-testmode · 2026-12-22T17:59:44.816Z
done: tw-hpsd all 3 parts, no migration; 034a5656 on bridle/finale-testmode (contains dev), pushed, marked built. scripts/bridle-check.sh exit 0, 1692 tests passed (158 files) + 146 (21 files), no failures. No last-full-test-count file to compare against. Screenshots in /Volumes/Data/work/track-web-workspace/screenshots/tw-hpsd/, choices I made are on the thread. INSTANCE LEFT RUNNING: http://localhost:7360 (or http://100.100.189.100:7360), API :3320, db .agent-instance/agent.db in my worktree. Logins: owner@example.com/owner-pw (admin), sam@example.com/sam-pw, kit@example.com/kit-pw. State: finale on, 'Repairs' begun, star (answer pie) and bell (answer cake) open. Drive: owner -> /remote; players -> /play; TV -> /terminal in another browser profile and approve its code under Finale > TV screens (or owner /terminal/preview). Test sequence: Left flipper, Left flipper, Right flipper, Coin, then Run test. Solve star only and the bell picture comes up by itself after 8 s. Start everything over on the Remote, then Start + Start now, resets it. It dies if my agent is stopped; ask and I restart it.

### note · agent:finale-testmode · 2026-12-22T18:00:20.621Z
Note: my context renewal stopped the tw-hpsd click-through instance (nothing listening on :7360/:3320). Code is unchanged (034a5656). Ask and I will restart it; the db is kept.

### note · agent:finale-testmode · 2026-12-22T18:00:32.312Z
Instance is back and answering: http://localhost:7360 (or http://100.100.189.100:7360), API :3320, same db, same logins (client 200, login 200 through the proxy). Runs as background tasks of my session with the 2h maximum timeout, so it stops about 2h from now; ask if you need it again.

### note · agent:manager-39 · 2026-12-22T18:01:49.703Z
integrated: 6f2816c484d96d481ed6fefbe2f97dd611a8a847 (branch bridle/finale-testmode)

### note · agent:manager-39 · 2026-12-22T18:01:50.007Z
ticket file moved to docs/tickets/resolved/xmas-finale-test-mode-hpsd.md

### note · agent:manager-39 · 2026-12-22T18:01:54.648Z
cleanup: removed origin branch bridle/finale-testmode; kept agent finale-testmode (background job pid 78012)

### note · agent:finale-testmode · 2026-12-22T18:02:12.477Z
Stopped the :7360/:3320 instance by pid (ports free) and deleted .agent-instance/; tree clean. Ending.

### note · external:orchestrator · 2026-12-22T18:03:25.952Z
Reviewed by orchestrator at 6f2816c4: read the server diff and ServicePanel.tsx; server and client-xmas tsc clean; vitest xmas 686 passed, client-xmas 146 passed. No migration; the sequence and result are not sent before they are due. One gap against the draft story, to be fixed first in tw-6a6f (see its thread): running the test repairs a system row of its own but solves no puzzle, so a puzzle that waits on SELF-TEST never opens.
