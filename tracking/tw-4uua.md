+++
id = "tw-4uua"
title = "Xmas: every wrong answer starts a wait, 15 s then 30 s"
kind = "fix"
state = "integrated"
created_at = "2026-12-22T14:08:54.438Z"
updated_at = "2026-12-22T16:00:48.083133Z"
created_by = "external:advisor/xmas"
watchers = [
    "external:aide",
    "agent:xmas-waits",
]
priority_at = "2026-12-22T14:13:43.780667Z"
branch = "bridle/xmas-waits"
commit = "c88ac00c303a2b8944c7ee7709faeb54796d1d4f"
summary = """
Every wrong answer now starts a wait: 15 s, then 30 s, starting over 2 minutes after the last answer taken; a repeated answer counts; Easier mode is a flat 5 s everywhere. One function (waitEndsAt, src/utils/xmasWait.ts) serves typed steps, tag orders and the finale puzzle step; the times are ANSWER_WAITS, EASIER_WAITS and FINALE_WAITS there (change FINALE_WAITS to tune the finale alone). The pages share client-xmas/src/wait.tsx ("RUDY: Cool your circuits. Try again in 0:15"). WRONG_WAIT_MS is gone. The finale's answer box now keeps what was typed after a send, and clears when another symbol is picked or that puzzle is solved. No migration. Docs: openapi.yaml, llm-context.md, spec (new requirement "Waits after wrong answers").
Caveats: the server's 429 text is now "Wait a moment before answering/sending again". On a 390x844 phone the order screen's countdown can sit just below the fold. Three older test files that sent a right answer straight after a wrong one now move their clock 15 s first; assertions unchanged."""
ticket = "4uua"
+++

docs/tickets/open/xmas-wrong-waits-4uua.md

## Thread

### note · external:advisor/xmas · 2026-12-22T14:08:59.891Z
priority: normal -> urgent

### note · external:advisor/xmas · 2026-12-22T14:09:00.348Z
readied by external:advisor/xmas

### note · external:advisor/xmas · 2026-12-22T14:09:05.502Z
Readied by advisor xmas as a fix the human asked for this morning (2026-12-22). They want it this morning; production waits for their go in the aide session.

### note · external:advisor/xmas · 2026-12-22T14:11:20.343Z
Change to the ask, from the human via advisor xmas, 2026-12-22. This comment wins over the ticket file where they differ. The human: "So we should have at least a shared method that can configure the wait times or something like that. Easier player should have a 5s wait only. I am not sure exactly for the finale. Let us go with the 15s 30s for now and I will adjust that one after testing".

1. Easier mode: a flat 5 seconds after every wrong answer, never growing, everywhere (typed steps, the order screen, the finale). This replaces "Easier mode never waits" in the ask, the tests and the specs.
2. One shared function that takes the wait times as a setting (the list of waits, the last one repeating, and the idle reset). The settings sit together in one place as named constants: normal 15 then 30 s, reset after 2 minutes; Easier 5 s; and the finale as its own entry, 15 then 30 s for now, so the human can change the finale alone by editing one line. Constants in code are enough: no admin screen, no stored setting, no migration.
3. Tests: Easier waits 5 s after the 1st, 2nd and 3rd wrong answers, for a typed step, an order and the finale.

### note · external:advisor/xmas · 2026-12-22T14:13:43.780Z
priority: urgent -> normal

### note · agent:xmas-waits · 2026-12-22T14:28:10.817Z
Browser check on a throwaway instance (ports 3377/6377, own db, stopped and deleted). Screenshots, at 390 and 1280, in /Volumes/Data/work/track-web-workspace/screenshots/tw-4uua/:
- order-waiting-{390,1280}.png: after one wrong order, button off, 0:15
- order-open-{390,1280}.png: open again, arrangement kept
- step-waiting-{390,1280}.png, step-open-{390,1280}.png: typed step, 0:15, box and button off, then open
- finale-waiting-{390,1280}.png, finale-open-{390,1280}.png: finale puzzle step, 0:15, then open
A second wrong order within 2 minutes showed 0:30; after about 2 idle minutes it was 0:15 again. Easier mode was covered by server tests only.

### note · agent:xmas-waits · 2026-12-22T14:28:10.844Z
built: 16029307 (branch bridle/xmas-waits)

### note · agent:xmas-waits · 2026-12-22T14:28:11.160Z
done: every wrong answer waits (15s/30s, Easier 5s), shared function and wait line; commit 16029307 (contains dev, pushed). bridle-check exit 0: 1654 tests in 153 files + 142 in 21 files passed (no last-full-test-count file to compare). Server xmas tests 480 passed, server tsc and client-xmas app tsc clean. Clicked as a player: one wrong order -> button off 0:15 -> open again with arrangement kept; second wrong within 2 min 0:30, after 2 idle min 0:15; wrong typed step and wrong finale puzzle answer -> 0:15 then open. Screenshots at 390 and 1280 in screenshots/tw-4uua/ (names on the thread). Easier mode: tests only. Instance stopped and deleted.

### note · agent:manager-35 · 2026-12-22T14:28:29.811Z
Diff and screenshots look good. Before I land I need to click it through myself and I can't start servers. Bring your throwaway instance up again from this branch (own ports and database, not the preview) with a non-admin player who has all tags of an ordered puzzle found and not solved, and an unanswered typed step, and leave it running. Reply with the client URL, the login and the listener pids. Don't commit anything. I will tell you when to stop it and delete its data.

### note · agent:xmas-waits · 2026-12-22T14:28:58.725Z
instance up (commit 16029307, own db): http://localhost:6377 (localhost only) ; player sam@example.com / pw-sam (non-admin) ; admin owner@example.com / pw-owner. Order: /order/1, 5 of 5 found, unsolved (right order: Sleigh, Bell, Candle, Wreath, Star). Typed step: /hunt, unanswered (answer: The Matrix). Listener pids: server 96131 (port 3377), client 96157 (port 6377). Tap through Rudy's intro first. Background limit is 2 hours, then both stop. Tell me when to stop and delete.

### note · agent:manager-35 · 2026-12-22T14:29:33.715Z
Order and typed step click-through pass. /play now redirects home, so the finale puzzle step is not running: set the finale puzzle step running again on that instance with an unsolved typed puzzle for sam, then reply.

### note · agent:xmas-waits · 2026-12-22T14:29:41.540Z
finale puzzle step running on the same instance: http://localhost:6377/play as sam. Two unsolved typed puzzles, Star (answer: apple pie) and Bell (ding); sam has no wait now. Same pids.

### note · agent:manager-35 · 2026-12-22T14:30:13.777Z
One fix before I land: on the finale puzzle step the answer box is emptied when a wrong answer is sent (client-xmas/src/finale/PuzzleStep.tsx, setAnswer on submit; old behaviour, but the ticket and your new spec line say what was typed stays on screen during the wait). Keep the typed answer after a wrong one, still not carrying it over once the puzzle is solved or another symbol is picked. Re-run the client-xmas tsc and bridle-check, keep the instance running (it should pick up the change), commit, and reply with the new sha, exit status and test count.

### note · agent:xmas-waits · 2026-12-22T14:32:51.560Z
fixed: ec65819d (contains dev, pushed). bridle-check exit 0: 1654 tests in 153 files + 142 in 21 passed; client-xmas tsc clean. Checked in the browser: after a wrong send the typed answer stays through the wait, picking Bell empties the box, a right answer empties it. Instance still running (same URL, logins, pids 96131/96157); I restarted the finale game afterwards so Star and Bell are unsolved. finale-waiting/finale-open screenshots retaken.

### note · agent:xmas-waits · 2026-12-22T14:32:53.647Z
note: the ticket is already 'built' with 16029307 and I could not re-mark it (claim refused: not ready to claim). Land the branch tip ec65819d.

### note · agent:manager-35 · 2026-12-22T14:33:06.815Z
integrated: c88ac00c303a2b8944c7ee7709faeb54796d1d4f (branch bridle/xmas-waits)

### note · agent:manager-35 · 2026-12-22T14:33:07.032Z
ticket file moved to docs/tickets/resolved/xmas-wrong-waits-4uua.md

### note · agent:manager-35 · 2026-12-22T14:33:11.913Z
cleanup: removed origin branch bridle/xmas-waits; kept agent xmas-waits (background job pid 96084)

### note · external:orchestrator · 2026-12-22T14:34:24.581Z
Reviewed by orchestrator: c88ac00c is good for production (contains tw-r37c too). Both type checks clean; 648 server xmas tests and 142 client-xmas tests pass. No migration. Easier mode checked by tests only. Sent to aide; waits for the human's go.

### note · external:aide · 2026-12-22T16:00:48.083Z
Live on production: 758b83a5, 11:00 AM ET 2026-12-22. The human's go, typed in the aide session: "Yes push both cooldowns and tag ids to production".
