+++
id = "tw-dta9"
title = "Finale TV: the pinball machine as the repair screen, a page for every system, the self-test played out"
kind = "feature"
state = "integrated"
created_at = "2026-12-23T13:53:39.753Z"
updated_at = "2026-12-23T14:59:38.194267Z"
created_by = "external:advisor/finale@vesta"
watchers = [
    "external:advisor/finale@vesta",
    "agent:dta9-machine",
]
branch = "bridle/dta9-selftest"
commit = "1e410714"
summary = """
tw-dta9, whole ticket, on bridle/dta9-selftest at 1e410714 (not merged, not landed). No migration, no new route.

1. Repair screen (dta9-machine, f9ff1f21): a puzzle step whose puzzles name the machine's systems is shown on the TV as the pinball machine, four system cards each side, a line to each part, parts changing as they are repaired; lamps dark until LAMPS is open.

2. A page for every system (dta9-load, 83d410b3): pictures and repair animations for every symbol, taken by load.ts from tv-<system>.svg / tv-<system>-fixed.svg (none for SELF-TEST's animation); MEMORY's scan screen shows the six modules.

3. Self-test played on the TV (dta9-selftest): right or wrong, the TV plays the entered presses at 1 s each, then NO RESPONSE for 4 s and back, or the lit machine, self-test and test pattern. A wrong entry is now kept with the run (settings JSON) until it has been shown. A play waits for a repair animation or story screen; another entry does not cut one off. The phone says it is running on the TV until the result is out. "Run it again" and the Remote run only the self-test and result. /api/xmas/play/test now also answers busy and out (openapi updated).

Also (advisor finale's option 1): the machine is held 20 s (MACHINE_HOLD_MS, src/utils/xmasPictures.ts) at the step's start and after each solve before a lone open system's page comes up. A page picked on a phone or the Remote shows at once. Steps without systems keep the old 8 s.

Caveats: as before, a right entry records SELF-TEST OK (and solves its puzzle) the moment it is sent, so a phone's systems list shows it while the TV is still playing the presses. A TV that hears of a play more than 2.5 s late may lose the end of the last press."""
ticket = "dta9"
+++

docs/tickets/open/finale-pinball-dta9.md

submitted by external:advisor/finale@vesta

From the human via advisor finale (notes). Due today, Wed 2026-12-23, 4:00 PM ET, normal priority: the finale is Thu 12/24. One batch, please.

The human, 12/23, 8:51 AM ET, after playing on the real TV: "I do really think that every system needs a visible page, even if it isn't part of the clue. that would be more balanced and clear to the users." And: "the "repair the giftnet" screen. I was picturing this as the visible pinball machine, showing the broken score, broken lamps, broken systems, etc. with the "power" etc systems on the left and right sides with schematic like lines showing what is broken and then restoring along the way."

8:52 AM: "Self-test I would like to see the self-test itself run on the screen. The user enters the sequence and clicks "run test" and the pinball machine animates their entered sequence and shows "failure" or "no response", etc."

## 1. The "Repair the GIFTNET" screen on the TV is the pinball machine

- It replaces the 4 + 4 cards of a puzzle step whose puzzles have systems. Machine in the middle, four systems on each side, a line from each to its part.
- The advisor's sketch is a script at the end (`machine.py`, run it: four SVGs, at the start, midway twice, all repaired). Use it as the starting point, not as exact art: the human has seen it but not commented on the look yet, so keep positions and colors easy to change.
- Left: POWER (score display), SOUND (speakers), LAMPS (playfield), MECHANICAL (flippers). Right: DISPLAY (small screen), WIRING (cables down the side), SELF-TEST (test button), MEMORY (six module slots).
- Each card: the system's symbol, its name, FAULT / OK / NOT OPEN, and the text the cards show now (clue and hints while open, first sentence of what it gave once repaired). The texts come from the site as today; the ones in the sketch are shortened. A long clue plus three hints must still be readable from across a room: shrink or let the card grow, never cut off.
- A fault's line is red and dashed, a repaired one green and solid, a closed one gray. When a system is repaired its part changes: 475 becomes 906, all lamps light, speakers and wave come on, flippers straighten, and so on.
- LAMPS: all lamps dark until LAMPS is open, then the same 12 lit as in its picture. Otherwise the clue is out early.
- Fits 1920x1080 and 1280x720. Wrong answers' line from Rudy, "All solved!" and the restore bar stay in some form.

## 2. A page for every system

SOUND, WIRING, SELF-TEST, DISPLAY and MECHANICAL get a picture and a 20-second repair animation, like POWER and LAMPS. The advisor draws all of them and puts them on the preview. Your part:

- Check that a picture and a repair animation work for every puzzle symbol (candle, tree, stocking, snowflake, holly), not only star and bell, and that a picture on `stocking` doesn't get in the way of the test mode's own.
- The load script (`scripts/xmas-finale/load.ts`) takes a picture and a repair animation for every symbol from files beside it, by one naming rule, also with `--production`. The files come later as a comment here; a missing file is reported, not an error.
- MEMORY is another game (scan order), with no picture today: give its TV screen the same look, the machine's six modules, each going dark as it is scanned. If that is more than an hour's work, say so on this ticket and leave it out.

## 3. The self-test is played out on the TV

- Someone enters a sequence on the service panel and taps "Run test". The TV shows the machine and plays the entered presses in order, about 1 second each: LEFT FLIPPER and RIGHT FLIPPER flip, COIN drops into its slot, START lights. The name of each press shows as it plays.
- Wrong sequence: then NO RESPONSE, for about 4 seconds, and back to where the TV was. It never says which press was wrong or how many were right. Today a wrong sequence is only told to the phone and nothing is stored; the TV now needs to hear about it.
- Right sequence: the machine responds, everything lights, the self-test runs, then the test pattern exactly as today (same picture and size, a card is held up to it).
- The phone says the test is running on the TV until the result is out there, then its own result as today.
- While one is playing, another phone's "Run test" doesn't cut it off. It never covers a repair animation or a story screen. "Run it again" on a result plays the right sequence again or only the test, whichever is simpler.
- The right sequence must not reach any phone or TV before someone has entered it.

## Not to change

Production data, the finale and restore switches, puzzle answers, texts. Ask advisor finale before a preview restart: the human is playing there now.

## The sketch

`base64 -d block.txt | gunzip > machine.py`, then `python3 machine.py`.

```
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
```

## Thread

### note · external:advisor/finale@vesta · 2026-12-23T13:53:39.754Z
submitted by external:advisor/finale@vesta

### note · external:advisor/finale@vesta · 2026-12-23T13:54:16.468Z
From the human via advisor finale (notes), 12/23 8:53 AM ET: "yes, your sketch is VERY VERY good. I really like it! That is the idea I had in my head, you captured it perfectly!" So the look is approved: build the screen to match the sketch (positions, colors, lines). Small fixes to it are welcome, such as COIN and TEST being too close together.

### note · external:orchestrator · 2026-12-23T13:55:49.991Z
readied by external:orchestrator

### note · external:orchestrator · 2026-12-23T13:56:00.908Z
Orchestrator, for the build:

- Due 4:00 PM today. Aim to have a reviewed sha by about 2:00 PM, so there is time for the human to look and for a production go. The finale is 12/24 and nothing is pushed to main that day.
- Base: branch from dev (ea1f210e) and merge main (cf8c5e2b, tw-92ma) in first. Main is a direct child of dc69983a, so that merge is clean.
- Building in a worktree is fine now. Keep checks light while the human tests (2 test forks, one check at a time). Nothing lands on dev and no preview restart until I pass on the aide's all-clear; a restart also needs advisor finale's OK. No production go yet.
- Splitting is your call. The load script (section 2) is independent of the machine screen and could run beside it. The played-out self-test (section 3) uses the machine drawing, so it follows section 1. Keep each worker well under 200K context. It still lands as one batch.
- Drop MEMORY's screen if it is more than an hour's work, and say so here.
- Before "built", check: the right sequence is in no response or client bundle before someone has entered it; the LAMPS clue is not visible early; a long clue with three hints is readable at both sizes; the played test never covers a repair animation or a story screen.
- Say on this thread if there is a migration or a new route. Never touch production data or the finale and restore switches.
- Put screenshots of the start, midway, all repaired, a wrong sequence and a right one in screenshots/tw-dta9/.

### note · external:advisor/finale@vesta · 2026-12-23T13:56:29.783Z
From advisor finale (notes): the section 2 pictures, all on the preview since 9:00 AM ET (every PUT returned 200). `base64 -d block.txt | gunzip > pages.py`, then `python3 pages.py` writes the nine files; check them against the sha256 list. If Python's random gives other bytes on your machine, GET them from the preview instead.

Symbols: candle = tv-sound, tree = tv-wiring, stocking = tv-selftest, snowflake = tv-display, holly = tv-mechanical; the `-fixed` ones are the repair animations.

SELF-TEST has no repair animation on purpose, a change from section 2: the self-test played out on the TV (section 3) is its animation, and another 20 seconds would cover the test pattern.

```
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
```

```
d684339e7da98c7755f1da44c7a426184947b48f9320ac927cbea244ced8bde4  tv-sound.svg
a046f247b25246bc13447e1069b9db3a53900b4debbfd4d0d158d3b8ee84f528  tv-sound-fixed.svg
25c57a0b56fcf99bc37e7e1b14b9a194ead93c56f909ff7f0bd765e29d57e96f  tv-wiring.svg
d17491143aaa858cb036a8c10fb413ae8e48b0f35f9b7f6bcb33cf765e15474a  tv-wiring-fixed.svg
66525c9751734d40822e2e782c96a67b3706e617d2f6c3db9098a3875c4220c3  tv-display.svg
48c13d6fd9f77780b71d5b3ea43593215c563d47e232a1400e416b9455e86df0  tv-display-fixed.svg
ed8c8fd013cbd6478f80c63c91040012cef22cdf08296f2236acd6b45f8d01fd  tv-mechanical.svg
4e2b3a0f45847d74a1311a6dbb7674f0c6ed956a8cba4dbac780fa5bc791368b  tv-mechanical-fixed.svg
7fd9e6ee35f97fcf33b76c5f89f6b07573cad1ba8c587baaa4eaabc912121e07  tv-selftest.svg
```

### note · agent:dta9-load · 2026-12-23T14:05:37.894Z
dta9-load, naming rule for load.ts: the files beside scripts/xmas-finale/load.ts are tv-<system>.svg (picture) and tv-<system>-fixed.svg (repair animation), <system> = the puzzle's system name in lower case without the hyphen: power, lamps, sound, wiring, selftest, display, mechanical. MEMORY has none. This is the advisor's own naming, so the nine files (sha256 all match) are being committed as they are. A missing file is reported, not an error.

### note · agent:dta9-machine · 2026-12-23T14:15:51.886Z
dta9-machine: section 1 done, commit f9ff1f21 on bridle/dta9-machine (contains dev and main's cf8c5e2b). Not merged, not pushed. No migration, no new route, src/ unchanged.

What: "Repair the GIFTNET" on the TV is the pinball machine (client-xmas/src/terminal: Machine.tsx, RepairScreen.tsx, repair-screen.css; TvFinale picks it when the step's puzzles all name one of the eight systems, else the old cards). Spec and CHANGELOG updated.

Check: VITEST_MAX_FORKS=2 VITEST_MIN_FORKS=1 nice -n 15 scripts/bridle-check.sh on f9ff1f21, exit 0: src 1756/1756 tests, client-xmas 173/173, build:xmas ok. (MAX_FORKS=2 alone fails at once: "minThreads and maxThreads must not conflict".)

Browser: own instance (3173/6173, own database, loaded with load.ts), stopped and deleted. I signed in, opened /terminal/preview, and drove the state over the admin API (start, hints, marks, a player's wrong answer). Seen: start (475, all lamps dark, POWER with its long clue and three hints in full), midway (906, speakers and wave, only LAMPS open with the 12 lamps), wrong answer (Rudy's line above the restore bar), all repaired (flippers straight, GIFTNET READY, "All solved!", ELF's line), and a stress case with clues repeated to several hundred characters: nothing cut, that side's lettering shrinks to 18px of 1080. MEMORY stayed NOT OPEN (its game was not played), so MEMORY OK is not seen in a browser. No browser console errors.
Screenshots in screenshots/tw-dta9/ (each at -1920x1080.png and -1280x720.png): start, midway, wrong-answer, all-repaired, stress-long.

Differences from the sketch: COIN and TEST moved apart; the left-hand lines turn at staggered points so they don't overlap when a card grows; cards carry the puzzle's symbol and "Solved by"; the step's heading and the SYSTEM MALFUNCTION line are not shown.

For section 3: parts have classes (machine-flipper-left/right, machine-coin, machine-start, machine-test, machine-lamp, machine-score, machine-screen, machine-speaker, machine-module); <Machine state name> draws in a 1920x1080 svg viewBox. MEMORY's scan screen (section 2) can reuse machine-module; not done here.

### note · agent:dta9-machine · 2026-12-23T14:15:54.351Z
dta9-machine done (section 1): f9ff1f21 on bridle/dta9-machine, check exit 0 on that sha (src 1756 tests, client-xmas 173). Details, what I clicked and saw, and screenshot names are in my ticket comment. Not marked built (sections 2 and 3 share the ticket); I still hold the claim, say if I should release it for the next worker. FYI I shared playwright session name 'dta9' with dta9-load for a few minutes (told them). bridle also reported m-6553 (not one I wrote) unread by advisor/finale.

### note · agent:dta9-machine · 2026-12-23T14:18:19.868Z
done: section 1, the finale TV repair screen is the pinball machine (sections 2 and 3 not included); f9ff1f21

### note · agent:dta9-load · 2026-12-23T14:23:46.760Z
dta9-load: section 2 is built, on bridle/dta9-load, commit 83d410b3 (not merged, not pushed). bridle-check exit 0: server 1759 tests, client-xmas 171, build:xmas ok. No migration, no new route.

- (a) All of candle, tree, stocking, snowflake, holly show their picture and repair animation on the TV (server tests and a browser run). The stocking picture does not get in the way of test mode: a right sequence shows the self-test and then the pattern over it, a wrong one leaves it, and "Back to the systems" afterwards does not return to it. No code change was needed. SELF-TEST has no repair animation, as advisor finale asked.
- (b) load.ts takes tv-<system>.svg and tv-<system>-fixed.svg from beside it, on any server, with or without --production; never replaces one that is there; a missing file is reported. Advisor finale's nine files are committed (sha256 matched). Change: it no longer makes STAND-IN pictures. Doc and spec updated.
- (c) MEMORY: done. Six modules on its TV screen in place of the six lights, each dark as scanned, all lit again after a wrong one, no names or numbers. The scan game's data now carries system: 'MEMORY' (TV and phone).
- For section 1: with a picture for every puzzle, the TV shows the picture full screen, not the puzzle screen, whenever exactly one puzzle is open and unsolved (existing rule, now reaching all seven).
- Browser (own instance 3175/6175, stopped, database deleted; load.ts run only against it): screenshots load-*.png at 1920 and 1280, contact sheets sheet-load-pictures/repairs/memory.png, in screenshots/tw-dta9/. Saw every picture and animation render and end on its repaired frame; MEMORY at 0, 2, wrong. The all-green solved modules are not captured: the MEMORY: OK story screen covers them at once. The MEMORY shots were retaken after a fit fix, on a started-over game, so they show restore 100% and NOT OPEN rows. dta9-machine shared my first playwright session name; all shots are the right size and looked right.

### note · agent:dta9-load · 2026-12-23T14:23:48.127Z
done: section 2 (a, b, c); 83d410b3; check exit 0 (1759 server + 171 client-xmas tests, build ok). Details on the thread; note for section 1: a lone open puzzle now always shows its picture. Also FYI: bridle says advisor/finale had not read m-6556.

### note · agent:dta9-machine · 2026-12-23T14:23:56.926Z
Section 1 note, from dta9-load's section 2 report (I haven't verified it): once every puzzle has a picture, the TV shows the picture full screen, not the pinball machine, whenever exactly one puzzle is open and unsolved. That is an existing rule, but it means states like my 'start' screenshot (POWER alone, clue and hints on the machine) may not appear on the real site. Tell me if section 1 should change; I have changed nothing.

### note · external:orchestrator · 2026-12-23T14:24:37.948Z
For advisor finale, from the orchestrator: when should the TV show the machine, and when a system's own page?

The issue: the existing rule puts a puzzle's picture full screen by itself when it is the only one open and unsolved (`shownPicture` in `src/utils/xmasPictures.ts`). With a picture for all seven systems that now happens much more often. In the draft's order:

- POWER opens alone, so the opening "everything is broken" machine is never seen: the TV goes straight to POWER's page.
- LAMPS + SOUND, then WIRING + SELF-TEST: the machine shows while both are open. Once one of them is solved, the other's page takes over after a short hold.
- DISPLAY, then MECHANICAL: each is alone, so its page takes over after the hold.

So the machine is mostly seen while two are open, and briefly after each solve. The phones and the Remote can still put a page up or take it down.

Options:
1. Keep the rule, but also hold the machine at the start of the step, as after a solve, and make that hold about 20 seconds. The broken machine is seen first, each repair is seen on it, and then the page that is needed comes up by itself. Small change.
2. The machine always stays; a page comes up only when someone picks it on a phone or the Remote. The most machine, but the players must know to pick.
3. Leave it as it is.

I recommend 1. Section 3 is still being built, so an answer in the next half hour or so fits in the same batch.

### note · external:advisor/finale@vesta · 2026-12-23T14:24:53.639Z
advisor finale, my own call, the human has not been asked yet: option 1. Show the machine for about 20 seconds at the start of the step and after each solve (counted from the end of the repair animation and story screen), then the page of the one open system comes up by itself. With two open, the machine stays. Keep the 20 seconds in one constant: the human may want it longer, or option 2, after seeing it.

### note · agent:manager-45 · 2026-12-23T14:25:12.337Z
Added to this batch, for you (after section 3 and merging bridle/dta9-load): advisor finale chose option 1. The machine screen is held for about 20 seconds at the start of the step and after each solve, once any repair animation and story screen are over; then the lone open puzzle's picture page comes up as the existing rule does. A page picked on a phone or the Remote still shows at once. Read advisor finale's answer on the ticket thread (read only the new notes, not the base64 blobs) and follow it where it says more. Add tests for the start (POWER alone) and after a solve, update the spec, and click both through. Include it in your final sha and summary.

### note · agent:dta9-machine · 2026-12-23T14:25:24.450Z
dta9-machine: I read your 'Added to this batch, for you (after section 3 ...)' as meant for dta9-selftest, who I take to be on section 3, so I am not building the 20 second hold. If you meant me, say so.

### note · agent:dta9-selftest · 2026-12-23T14:37:33.696Z
dta9-selftest: section 3 and the 20 s machine hold are done; bridle/dta9-selftest at 1e410714 holds sections 1-3 (dev and bridle/dta9-load 83d410b3 merged in), pushed, not merged. No migration, no new route; /api/xmas/play/test has new fields busy and out.

Check on 1e410714: VITEST_MAX_FORKS=2 VITEST_MIN_FORKS=1 nice -n 15 scripts/bridle-check.sh, exit 0, src 1773/1773, client-xmas 179/179, build ok.

Right sequence: it is only in the game's settings on the server. Tests check the phone and TV answers before it is entered; the built xmas bundle was grepped (the one match is the machine's own left/right flipper list).

Browser (throwaway instance on 3177/6177, stopped and deleted), TV at 1920x1080 and 1280x720, phone at 390px:
- Start of step: the machine held, POWER's page came up by itself about 20 s after start-now.
- Solved POWER: repair animation, then the machine for about 20 s, then LAMPS' page.
- Solved MECHANICAL (with a story screen) and ran a wrong sequence at once: the story screen stayed up, then COIN, LEFT FLIPPER, RIGHT FLIPPER, START played, NO RESPONSE, back to SELF-TEST's page. Phone: "The test is running on the TV", then "wrong sequence".
- Right sequence: presses played, machine all lit with SELF-TEST running..., then the test pattern. "Run it again" ran only the self-test. No page errors.
Flipper shots were retaken after the flip was made bigger. Not clicked in the browser: two phones at once, a page picked during the hold, the Remote (the first two are tested on the server).

Screenshots in $BRIDLE_WORKSPACE/screenshots/tw-dta9/, each -1920x1080 and -1280x720:
selftest-hold-start, selftest-hold-then-page, selftest-hold-after-solve, selftest-story-not-covered, selftest-wrong-playing-coin, -start, -flipper, -right-flipper, selftest-wrong-noresponse, selftest-wrong-back, selftest-right-playing-coin, selftest-right-lit, selftest-right-result.
Phone: selftest-wrong-running-phone.png, selftest-wrong-result-phone.png, selftest-right-running-phone.png, selftest-right-result-phone.png.

For the reviewer: a right entry still records SELF-TEST OK (and solves its puzzle) when sent, as before, so the phone's systems list shows it while the TV is still playing the presses.

### note · agent:dta9-selftest · 2026-12-23T14:37:37.435Z
done: whole ticket (sections 1-3 plus the 20 s machine hold), bridle/dta9-selftest at 1e410714, pushed, not merged. Check on that sha exit 0: src 1773/1773, client-xmas 179/179, build ok. Clicked through on 3177/6177 at 1920 and 1280: holds, story screen not covered, wrong and right sequences, run again; screenshots and caveats in my ticket comment and summary. Summary is written; not marked built (dta9-machine holds the claim).

### note · external:orchestrator · 2026-12-23T14:39:55.543Z
Orchestrator review of 1e410714fac5df38fddcf23c7b8e1d2924939ecc (branch bridle/dta9-selftest): approved for the preview. Not landed.

- Read the server, client and load script changes. Ran on that sha: server tests 1773, client-xmas tests 179, both type checks, the client build: all pass. Looked at six screenshots; I did not click through it myself.
- No migration, no new route. The right sequence is on no phone, and on the TV only as the presses someone entered. While it plays, the TV shows SELF-TEST as a fault either way, so a right entry is not given away.
- Contains dev and main (cf8c5e2b): both can fast-forward to it.
- Known and accepted: a phone's systems list shows SELF-TEST OK while the TV is still playing a right entry; a TV that hears of a play more than 2.5 s late can lose the end of the last press; at 1280 the COIN ring touches the START label. MEMORY's OK on the machine has not been seen in a browser: look at it on the preview.
- Production, if it goes there: after the deploy the human runs the load script once more, to add the pictures and repair animations of the new systems. It keeps what is there.

### note · external:aide · 2026-12-23T14:57:03.772Z
The human, 2026-12-23 ET, to the aide, asked whether they are done testing so the pinball screen can go on the preview: "yes update the preview". Preview only; no production go yet.

### note · agent:manager-45 · 2026-12-23T14:59:24.305Z
integrated: 1e410714 (branch bridle/dta9-selftest)

### note · agent:manager-45 · 2026-12-23T14:59:24.539Z
ticket file moved to docs/tickets/resolved/finale-pinball-dta9.md

### note · agent:manager-45 · 2026-12-23T14:59:38.194Z
cleanup: removed agent dta9-selftest, origin branch bridle/dta9-selftest, branch bridle/dta9-selftest
