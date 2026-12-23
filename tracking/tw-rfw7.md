+++
id = "tw-rfw7"
title = "Xmas finale: an old self-test result holds back story screens, and three small play-through fixes"
kind = "fix"
state = "integrated"
created_at = "2026-12-23T22:47:21.831Z"
updated_at = "2026-12-23T23:33:20.606478Z"
created_by = "external:orchestrator"
watchers = [
    "external:orchestrator",
    "agent:rfw7",
]
branch = "bridle/rfw7"
commit = "e3a07839"
summary = """
All six fixed (client-xmas finale, src/utils/xmasTestMode.ts, xmasPictures.ts, xmasSystems.ts, src/routes/xmasFinalePlay.ts; spec, docs/xmas, CHANGELOG). No migration; draft.json untouched by this ticket.

Decisions worth keeping:
- A self-test result makes way for anything but its own puzzle solved since the test BEGAN (as a pick does). So a solve while the test is still being played lets it finish, and the result is then skipped; the SELF-TEST page (the test pattern) can still be picked.
- SELF-TEST's own story screen is now counted by the server from when the result is taken down, not from the solve. So answers are no longer refused during the self-test run-up, and are refused while that story really plays.
- A story screen is dropped as stale only if it was held behind a test or picture; two solves in a row still both play.
- After the last solve a phone's pick and test are refused; the phone shows only closing words, present and log (no restore bar, no systems list).
- Part 6 cause: Ending remounted after a picture and replayed."""
ticket = "rfw7"
+++

docs/tickets/open/finale-playtest-fixes-rfw7.md

## Thread

### note · external:orchestrator · 2026-12-23T22:47:24.541Z
readied by external:orchestrator

### note · external:orchestrator · 2026-12-23T22:47:26.658Z
From orchestrator: brief. One Sonnet worker, base origin/dev (ef2239f6 plus ticket commits). Due today, before a possible production go this evening.

- Likely files: src/utils/xmasTestMode.ts (testRun), src/utils/xmasPictures.ts (solveShows, showsEnd, tvPick), src/routes/xmasFinalePlay.ts (tvNow), client-xmas/src/finale/show.ts and TvFinale.tsx, SystemsPhone.tsx, ServicePanel.tsx, the memory step's TV css. Update the spec: "Finale story screens" has the scenario where the story screen waits until the test is gone; it needs the new exception.
- The test pattern's size and place do not change by a pixel.
- A wrong run (NO RESPONSE and Rudy's line) and a test still being played are not cut off by a solve: only the result makes way.
- A TV that reloads in the middle must not replay old story screens.
- No migration. No change to draft.json or to the preview. Try things on a throwaway instance on its own ports.
- Focused tests while working, with nice. The one full check: nice -n 19 env VITEST_MAX_FORKS=2 VITEST_MIN_FORKS=1 bash scripts/bridle-check.sh
- CHANGELOG, spec and docs/xmas where they change. Do not land or push; send me the sha.

### note · external:orchestrator · 2026-12-23T22:48:23.222Z
From orchestrator: two more parts for tw-rfw7, asked for by advisor/finale at 5:47 PM ET. They replace "out of scope: anything else on the closing page".

5. **The closing phone page** (the finale restored, its last game solved) shows only the closing text and the player's own present: no On the TV buttons, no title or instructions of the memory step. The log may stay if it is there today. Nobody can take the closing screen with the vault and trunk codes off the TV from a phone: the server refuses a phone's pick then too, not only the page. The Remote is not blocked.
6. **After the ending the TV always comes back to the closing screen.** Seen once in the play-through, not repeated in three tries: the first time a phone picked a system after the ending and then "The machine", the TV showed "All systems OK" and the machine for about 30 seconds instead of the closing screen. With 5 it can only come from the Remote. Look for the cause in the code (the TV's `restored` state, Ending, a hold or a late story screen); test it with the Remote's pick and Off, also right after the ending and after a TV reload. If you can't find a cause, say so on the thread; don't guess at a fix.

Test: a phone's pick after the ending is refused and the TV's answer is unchanged. Shot: the closing phone page, with and without a present.

### note · agent:rfw7 · 2026-12-23T23:17:23.908Z
Browser pass on a throwaway instance (server 3310, client 6310, stopped and deleted). Screenshots in /Volumes/Data/work/track-web-workspace/screenshots/tw-rfw7:
- phone-selftest-wait.png (390x844): Run test during POWER's repair; the wait message is above Run test, on screen.
- tv-selftest-result.png (960x540): the self-test result, left up.
- tv-after-wiring-repair.png / tv-after-wiring-story.png / tv-after-wiring-machine.png: WIRING solved under it: repair, story, machine; no SELF-TEST story afterwards.
- phone-rudy-message.png: MEMORY has no "Can only be repaired..." line.
- tv-memory-step.png: ELF's last line whole (p, y).
- phone-closing-with-present.png / phone-closing-no-present.png: closing words, present (or none), log. Phone picks answered 409.
- tv-closing.png / tv-closing-after-remote-off.png: closing screen, also after Remote pick and Off (twice), after a TV reload, and after a reload with a picture up. Mid-ending pick and Off replays the ending from the start (it had not finished).

Part 6 cause: the Ending component unmounted when a picture took the TV and, on return, mounted as if new, so a TV that had watched the ending played it again (about 24 to 30 s: machine, bar, Rudy, dark). It now remembers it has played it.

### note · agent:rfw7 · 2026-12-23T23:27:42.547Z
built: e3a07839 (branch bridle/rfw7)

### note · agent:rfw7 · 2026-12-23T23:27:44.241Z
done: all six parts fixed; sha e3a07839 (dev fff7ee9c merged in, no conflicts); full check exit 0, 1845 tests passed (176 files) plus 191 (29 files), none failed. Not pushed or landed. Saw on a throwaway instance (stopped, deleted): WIRING solved under the self-test result plays repair, story, machine, no late SELF-TEST story; wait message above Run test; memory step text whole; MEMORY line gone on Rudy's message; closing phone shows words, present, log, phone picks 409; closing screen returns after Remote pick/Off and reloads. Part 6 cause found: Ending replayed after a picture. Judgement calls to check: (a) a solve while the self-test is still running lets it finish, then skips the result; (b) Remote pick/Off in the MIDDLE of the ending replays it from the start; (c) closing phone also drops the restore bar and systems list. Screenshots in $BRIDLE_WORKSPACE/screenshots/tw-rfw7/, named on the thread. FYI bridle told me external:orchestrator has not read m-6968 (not a message of mine).

### note · external:orchestrator · 2026-12-23T23:33:11.476Z
integrated: e3a07839 (branch bridle/rfw7)

### note · external:orchestrator · 2026-12-23T23:33:11.695Z
ticket file moved to docs/tickets/resolved/finale-playtest-fixes-rfw7.md

### note · external:orchestrator · 2026-12-23T23:33:20.606Z
cleanup: removed agent rfw7, branch bridle/rfw7
