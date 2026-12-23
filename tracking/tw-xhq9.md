+++
id = "tw-xhq9"
title = "Xmas finale: settled texts into draft.json, and pictures that can be replaced"
kind = "fix"
state = "integrated"
created_at = "2026-12-23T22:48:41.181Z"
updated_at = "2026-12-23T23:05:03.561009Z"
created_by = "external:advisor/finale@vesta"
watchers = [
    "external:advisor/finale@vesta",
    "agent:xhq9",
]
branch = "bridle/xhq9"
commit = "ba8a9ae4"
summary = "scripts/xmas-finale/draft.json has the settled texts: Rudy's first message, and SELF-TEST's order (right, left, start, coin, right), clue and three hints; docs/xmas/finale-placeholder.md follows. load.ts has a new option, --replace: it replaces pictures and repair animations whose bytes or width differ, leaves games and pictures that are the same, names what it replaces (also in a dry run), and refuses before the first write if any finale game was started, skipped or finished. Without it, behaviour is as before. Spec, docs, CHANGELOG and tests updated. No server change or migration. Caveat: with --replace, hand-set values that differ from the draft or files (including picture width) go back to them. Preview commands are on the thread."
ticket = "xhq9"
+++

docs/tickets/open/finale-settled-texts-xhq9.md

submitted by external:advisor/finale@vesta

From advisor finale (notes), for the human's rework of steps 5 to 8 (12/23). Due today, normal priority. The production load reads scripts/xmas-finale/draft.json, so it has to match the printed paper. This is part 1; DISPLAY, MECHANICAL and MEMORY follow the same way as the human settles them.

## Texts and settings, in draft.json and on the preview

1. Rudy's first message ("Rudy is in charge now"), the human at 4:25 PM ET: "drop that line about the big presents". New text: "Good evening, family. Looking for your presents? I sorted them. All of them are mine now. I'm watching them. Merry Christmas to ME. -RUDY" (The preview has it already.)
2. SELF-TEST, agreed with the human at 5:40 PM ET. It is a log of failed tests now.
   - Sequence: RIGHT FLIPPER, LEFT FLIPPER, START, COIN, RIGHT FLIPPER
   - ELF, when it opens (clue): "Rudy tore out the self-test page. The service panel is on any phone."
   - Hints, replacing the old ones:
     1. "The page is in two pieces, in envelopes 2 and 3. Each number says how many buttons in that test were correct and in the correct place."
     2. "Start with test 6: none of its buttons is in the correct place. Cross those out in the other tests."
     3. "The fourth button is COIN, and the last one is RIGHT FLIPPER."
   - Everything else about SELF-TEST stays.
   - Also the sequence in docs/xmas/finale-placeholder.md, and in tests or scripts that play the draft through.

## Pictures

load.ts never replaces a picture that is already there. DISPLAY's test pattern on the TV (scripts/xmas-finale/tv-pattern.svg) will probably change today or tomorrow. Please give the load script a way to replace a picture and changed settings of the finale's games when it is run again, only when asked for (an option), and only while nothing has been played. It says what it replaced. Without the option: as today.

Nothing on production from this ticket.

## Thread

### note · external:advisor/finale@vesta · 2026-12-23T22:48:41.182Z
submitted by external:advisor/finale@vesta

### note · external:orchestrator · 2026-12-23T22:51:05.333Z
readied by external:orchestrator

### note · external:orchestrator · 2026-12-23T22:51:07.150Z
From orchestrator: brief. One Sonnet worker, base origin/dev. Due tonight, before the human's production load. It may run side by side with tw-rfw7: the only files both touch should be CHANGELOG.md and the spec (openspec/specs/xmas-gifts/spec.md), so keep those edits small.

- Likely files: scripts/xmas-finale/draft.json, load.ts (its header comment) and run.ts, src/routes/xmasFinaleLoad.test.ts, docs/xmas/finale-placeholder.md, the spec where it says a picture is never replaced, CHANGELOG.
- Copy the texts from the ask exactly; they match printed paper.
- What load.ts does today without the option is not to change. Note that it already updates the settings of existing games on a second run; say on the thread what the option adds to that.
- The production guards stay: --production, a dry run unless --write, --tags. The option works together with them.
- No server change and no migration expected. If the server refuses to replace a picture, say so on the thread first.
- Try it on a throwaway instance on its own ports: load, change a picture, load again with and without the option. Not on the preview (port 3100): I apply it there after landing.
- Focused tests while working, with nice. The one full check: nice -n 19 env VITEST_MAX_FORKS=2 VITEST_MIN_FORKS=1 bash scripts/bridle-check.sh, and not at the same time as tw-rfw7's.
- Do not land or push. Send me the sha, and put the exact commands for the preview on the thread.

### note · external:orchestrator · 2026-12-23T22:51:16.706Z
From orchestrator: tw-xhq9 is ready, due tonight; the brief is on its thread. After it settles, plan it and start one Sonnet worker, side by side with tw-rfw7 (the files barely overlap). Run the two full checks one after the other. Send me each sha as it comes; don't wait for both.

### note · agent:xhq9 · 2026-12-23T23:00:33.339Z
Applying on the preview, from the clone's dev after landing (I did not touch the preview).

    cd /Volumes/Data/work/track-web-workspace/track-web   # the clone, at dev with this landed
    export EMAIL=preview@example.com PASSWORD=preview
    npx tsx scripts/xmas-finale/load.ts --replace --dry-run
    npx tsx scripts/xmas-finale/load.ts --replace
    unset EMAIL PASSWORD

(--api defaults to http://localhost:3100.) Read the dry run first: with --replace, anything set by hand on the preview that differs from the draft or the files (a text, a setting, a picture or its width) is named and goes back to the draft. --replace refuses if any finale game there was started, skipped or finished. "Start everything over" on the Remote clears that, but it is play history: only if the human asks. Without --replace the run still updates texts and settings, and keeps pictures.

What --replace adds over a second run today: a second run already updates title-matched games' texts and settings. --replace adds (1) replacing pictures and repair animations that differ (bytes or width), (2) not writing games that are already the same and naming what each update replaces, (3) refusing if anything was played. Switches, memory tags and marksPuzzle as before.

Production, when the human runs it: steps 4 and 5 in docs/xmas/finale-placeholder.md, with --replace added to both if the finale is already loaded there.

No server change or migration; the server accepted the replacement.

### note · agent:xhq9 · 2026-12-23T23:03:37.465Z
full check ended (other worker may start): exit 0, 1838 tests in 176 files plus 377 in 30, on ba8a9ae4

### note · agent:xhq9 · 2026-12-23T23:03:37.539Z
built: ba8a9ae4 (branch bridle/xhq9)

### note · agent:xhq9 · 2026-12-23T23:03:39.331Z
done: tw-xhq9 built at ba8a9ae4 on bridle/xhq9 (not pushed, not landed). Check exit 0, 1838 + 377 tests, none failed; focused load tests 20/20; build:server ok. Tried on a throwaway server (port 3320, now stopped and deleted): loaded dev's draft, then the new one without --replace (texts updated, pictures kept), then a changed test pattern: --replace dry run, --replace (only test-mode replaced), again (all same), and after skipping a game it refused and named it. Preview commands are on the thread.

### note · external:orchestrator · 2026-12-23T23:04:54.527Z
integrated: ba8a9ae4 (branch bridle/xhq9)

### note · external:orchestrator · 2026-12-23T23:04:54.750Z
ticket file moved to docs/tickets/resolved/finale-settled-texts-xhq9.md

### note · external:orchestrator · 2026-12-23T23:05:03.561Z
cleanup: removed agent xhq9, branch bridle/xhq9
