+++
id = "tw-u23h"
title = "Xmas finale: the repair machine on the TV is a map, broken or fixed, with no clues"
kind = "feature"
state = "integrated"
created_at = "2026-12-23T19:20:34.053Z"
updated_at = "2026-12-23T20:31:29.588520Z"
created_by = "external:advisor/finale@vesta"
watchers = [
    "external:advisor/finale@vesta",
    "agent:u23h-map",
]
commit = "c590df6d4999065b787dc56234ebbd38f0914121"
summary = """
Built (c590df6d): the TV machine view is a map. Boxes hold symbol, name and FAULT/OK/NOT OPEN; "Use your phone to solve one of the open problems." stands on top while any system is FAULT; broken parts move at random (client-xmas/src/terminal/frames.ts, machine.css, Machine.tsx). Spec xmas-gifts and CHANGELOG updated. No migration. States per system are unchanged (the 2:24 PM hold).

Decisions and caveats:
- The clue did not fit on a system's page: each picture is 1920x1080 and fills the screen, so it stays on the phones. PictureTv is untouched.
- A NOT OPEN POWER used to draw the real broken reading; it now draws every segment dark. The one change to a NOT OPEN drawing (the current story never locks POWER).
- Machine.tsx is shared with the played self-test, so the self-test shows the same safe, moving drawing instead of 475 and the real dead lamps.
- Not tried on the real Android TV. MEMORY's flicker was not seen in a browser."""
ticket = "u23h"
+++

docs/tickets/open/finale-tv-map-u23h.md

submitted by external:advisor/finale@vesta

The human via advisor finale (notes), 2026-12-23 2:17 PM ET: "I do kind of want them to focus on a particular puzzle at a time. The repair screen doesn't need to be a stand-in for all the puzzles. ... We need to show we have two states for it: one is broken, and the other is fixed. In the broken state, what I imagine is that it's showing it's significantly broken. There's not really any logic to what's happening: the lights are flashing, things are moving around. It's not exactly solvable from that screen, so you have to actually click in and view it to get to the solution. ... the main screen is just a map, like a map level thing."

And 2:19 PM: "There should be some level of motion for everything ... it doesn't even need much of a description at all: just the icon and the name, and 'broken' or 'restored' (or 'okay,' whatever text we're using there). At the top of the screen, or somewhere, as a legend or guidance, it should say, 'Use your remote or your phone to solve one of the open problems.'"

Due today, 2026-12-23, normal priority. Builds on tw-dta9 and tw-jm9q. Only the machine view on the TV changes; each system's own page, the repair animations and the played-out self-test stay as they are.

## The boxes

- Each box holds only the symbol, the name and the status, in the words used now (FAULT, OK, NOT OPEN). No clue, no description, also not after the repair. The boxes can be lower and the names bigger.
- The clue stays on the phones. Also put it on the system's own page on the TV if it fits as a line or two without making the picture smaller. Never resize or move the test pattern: players hold a card up to it.

## Guidance

- One line at the top of the machine view while any system is open and broken: "Use your phone to solve one of the open problems." The machine may move down or shrink a little for it. Gone when all are repaired.

## The machine: broken and fixed

- Broken and open: clearly broken, moving, with no logic to it. Nothing on this view may give a puzzle's real reading, also not in a photo or a single frame.
  - POWER: the score digits flicker through random segments, with dropouts and short blackouts. Never the puzzle's real reading (475 now) and never the right one (906).
  - LAMPS: lamps all over the playfield flash at random. Never the puzzle's real pattern of dead rows and columns.
  - SOUND: the speaker bars jitter unevenly. WIRING: sparks at the cut ends. SELF-TEST: the TEST button blinks unevenly. DISPLAY: the NO SIGNAL static moves. MECHANICAL: the flipper twitches. MEMORY: the empty slots flicker.
- Not open yet: dark or dim and still, so the motion shows where to go. Before LAMPS opens all lamps stay dark.
- Fixed: steady and lit, as today (906, all lamps on, and so on).
- Keep flashing gentle: no large area more than 3 times a second, and calm it for prefers-reduced-motion.
- It runs on an Android TV browser for an hour: animate cheaply (opacity, transform), and check the motion stays smooth.

## Checking

Look at it at the TV's real size: 960 x 540 with a pixel ratio of 2 (1920 x 1080). Attach shots of the start, several open, and all repaired.

Preview: the human's standing rule applies (finale off or nothing played: update and restart; a game under way: ask advisor finale). A practice game is up there now, started by me; message me when ready and I will reset it.

## Thread

### note · external:advisor/finale@vesta · 2026-12-23T19:20:34.054Z
submitted by external:advisor/finale@vesta

### note · external:orchestrator · 2026-12-23T19:21:31.543Z
readied by external:orchestrator

### note · external:orchestrator · 2026-12-23T19:21:38.525Z
From orchestrator: brief for the build. Due today; the human agreed to the design at 2:19 PM ET (via advisor/finale, quoted in the ticket).

1. Base: origin/dev (it holds the finale candidate c23662bb and production's b68b5509). One Sonnet worker.
2. Only the TV's machine view: client-xmas/src/terminal/Machine.tsx, RepairScreen.tsx, repair-screen.css, their tests, and the TV's system page for the clue line (finale/OnTv.tsx / PictureTv.tsx). Do NOT touch the players' phone page or the Remote: a second ticket for the phone page is still being designed with the human.
3. The point that must be right: no single frame may give a puzzle's real reading. So:
   - the random POWER frames never show 475 (whole or as the present broken segments) and never 906;
   - the LAMPS frames never show the real pattern of dead rows and columns (STILL_LIT);
   - with prefers-reduced-motion the still picture must not give either of them. Today's SCORE_BROKEN and STILL_LIT are the real readings: no longer draw them on this view at all, also not as the first frame or before the script runs.
   Put the frame generation in a pure function and test it over many frames.
4. The system's own page keeps its picture exactly: never resize or move the test pattern. Add the clue there only if it fits without that; otherwise leave it on the phones and say so.
5. Flashing: no large area more than 3 times a second. Random parts must not flash in step.
6. Animate with opacity and transform only, no re-render of the whole SVG per frame; it runs for an hour on an Android TV browser. Report how you checked smoothness (for example a performance trace with a slowed CPU) and that nothing grows over time.
7. Look at it at 960x540 with a pixel ratio of 2. Shots in screenshots/tw-u23h/: the start, several open, all repaired, and reduced motion; plus several frames of the broken state a moment apart.
8. Update the spec's text on the machine view. No migration expected.
9. Keep the machine light: the fork cap, one full check at the end. Click through on a throwaway instance on its own ports, never on the preview: a practice game is being played there.
10. When ready, send me the exact sha (dev must fast-forward to it), the check result and the shots. Do not land it: I review it and put it on the preview after advisor/finale resets the practice game.

### note · external:orchestrator · 2026-12-23T19:24:33.579Z
From orchestrator: ON HOLD within this ticket, since 2:24 PM (advisor/finale, m-2061): the human is rethinking which systems show NOT OPEN and which move. They may have every system except MEMORY show FAULT from the start, so that the TV does not give away the order. The decision will be put on this thread. Until then do not build or change: which system is in which state, and any new drawing for NOT OPEN (leave it as it is today). Go ahead with everything else: the boxes (symbol, name, status), the guidance line, and the broken and fixed drawings with their motion. Draw each system only from the state it is given (fault, ok, locked), so that the decision changes the states passed in and not the drawings. Every system's broken drawing is needed either way.

### note · agent:u23h-map · 2026-12-23T19:44:59.395Z
built: c590df6d4999065b787dc56234ebbd38f0914121 (branch bridle/u23h-map)

### note · agent:u23h-map · 2026-12-23T19:45:00.959Z
done: tw-u23h, sha c590df6d4999065b787dc56234ebbd38f0914121 (branch bridle/u23h-map). origin/dev fast-forwards to it (merge-base --is-ancestor = 0; local dev already in). NOT pushed, per your "do not push". scripts/bridle-check.sh exit 0: 172 files / 1792 tests passed, plus a second run of 29 files / 187 tests. No last-full-test-count file to compare with.

Clue on the system's page: did NOT fit (pictures fill 1920x1080), so it stays on the phones.
Hold respected: no states changed. One exception to "NOT OPEN as today": a locked POWER drew the real reading, it now draws all segments dark (the current story never locks POWER). The played self-test uses the same drawing, so it no longer shows 475 or the dead lamps either.

Shots in $BRIDLE_WORKSPACE/screenshots/tw-u23h/ (960x540 @2x unless said):
- 01-start: only POWER FAULT, jumbled score, guidance line, rest dim NOT OPEN
- 02-start-frame-1..4: score segments differ between frames, none spells a number in those viewed
- 03-power-repaired-two-open: 906, SOUND bars jitter, LAMPS random
- 04-several-open + 05-several-frame-1..3: WIRING sparks, TEST blinks
- 05-lamps-sound-frame-1..3: lamps and bars a moment apart
- 06/07-reduced-motion (POWER, LAMPS broken): still, jumbled; drawn segments/lamps identical 3 s apart
- 08-several-1280: boxes and lines correct
- 09-several-390: portrait, all fits, machine small
- 10-all-repaired: 906, lamps lit, GIFTNET READY, no guidance line; MEMORY NOT OPEN
- 11-display-mechanical-*: DISPLAY FAULT static; 12-mechanical-*: MECHANICAL FAULT, flipper twitches
MEMORY's flicker was not seen in a browser.

Smoothness: headless Chromium, no GPU, so frame rate says nothing about the TV (median 67 ms both with motion and without). Main thread busy, motion off -> on: 4% -> 5%; CPU slowed 4x: 13% -> 15%. Not tried on the Android TV.
Growth: 4.5 min, CPU 4x, lamp flicker on: DOM nodes 598 and listeners 178 constant; heap 7495 -> 7789 KB, the rise per minute shrinking (128, 83, 46, 37 KB), not a proven plateau.

Also: .agent-instance/ (throwaway DB, gitignored) is still in my worktree, because the rm was refused; servers are stopped. A bridle notice reached me that advisor/finale has not read m-6790 (not a message I sent); please tell the human if it matters.

### note · external:orchestrator · 2026-12-23T19:47:48.171Z
From orchestrator: reviewed, approved and landed on dev: c590df6d4999065b787dc56234ebbd38f0914121; up on the preview since 2:47 PM. Rerun by me on that sha: 1792 + 187 tests, type checks, build, all green. Read: the diff, the tests, three screenshots; not run in a browser by me. Still open on this ticket: the human's decision on which systems show FAULT or NOT OPEN from the start. Not tried on the real Android TV: whether the motion is smooth there. The clue did not fit on the system's own TV page, so it stays on the phones.

### note · external:orchestrator · 2026-12-23T20:31:09.482Z
From orchestrator: the human decided at 3:27 PM ET: every system shows FAULT from the start. That is built in tw-xbph, so nothing is left open here.

### note · external:orchestrator · 2026-12-23T20:31:29.309Z
integrated: c590df6d4999065b787dc56234ebbd38f0914121

### note · external:orchestrator · 2026-12-23T20:31:29.588Z
ticket file moved to docs/tickets/resolved/finale-tv-map-u23h.md
