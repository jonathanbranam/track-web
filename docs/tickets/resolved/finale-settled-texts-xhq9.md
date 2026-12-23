---
id: tw-xhq9
title: "Xmas finale: settled texts into draft.json, and pictures that can be replaced"
kind: fix
created: 2026-12-23
created_by: external:orchestrator
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-12-23T23:04:54Z
---

## The ask

From advisor/finale (notes), for the human's rework of steps 5 to 8 (12/23). Due today. The human loads production from scripts/xmas-finale/draft.json, so it has to match the printed paper. This is part 1: DISPLAY, MECHANICAL and MEMORY follow as tickets of their own when the human settles them.

## Texts and settings, in draft.json

1. Rudy's first message ("Rudy is in charge now"). The human at 4:25 PM: "drop that line about the big presents". New text:
   "Good evening, family. Looking for your presents? I sorted them. All of them are mine now. I'm watching them. Merry Christmas to ME. -RUDY"
2. SELF-TEST, agreed with the human at 5:40 PM. It is a log of failed tests now.
   - Sequence (`testMode`): RIGHT FLIPPER, LEFT FLIPPER, START, COIN, RIGHT FLIPPER
   - ELF, when it opens (`clue`): "Rudy tore out the self-test page. The service panel is on any phone."
   - Hints, replacing both old ones:
     1. "The page is in two pieces, in envelopes 2 and 3. Each number says how many buttons in that test were correct and in the correct place."
     2. "Start with test 6: none of its buttons is in the correct place. Cross those out in the other tests."
     3. "The fourth button is COIN, and the last one is RIGHT FLIPPER."
   - Everything else about SELF-TEST stays.
   - Also the sequence in docs/xmas/finale-placeholder.md, and in tests or scripts that play the draft through.

## Replacing what is already there, in load.ts

load.ts never replaces a picture that is already there. DISPLAY's test pattern on the TV (tv-pattern.svg) will probably change today or tomorrow. Give the script an option to replace pictures and repair animations, and changed settings of the finale's games, when it is run again:

- only when asked for with the option; without it, exactly as today;
- only while nothing has been played: if any finale game has been started, skipped or finished, it refuses before the first write and says which;
- it says what it replaced, and leaves alone what is already the same;
- a dry run says what it would replace;
- the switches, the memory tags and `marksPuzzle` stay as they are, as today.

Nothing on production from this ticket.

Check: a test that a fresh load of an empty finale gives everything in draft.json (Rudy's lines after NO RESPONSE, MEMORY's `about` and `early`, SOUND's answer STILL ALIVE, every picture and repair animation beside the script); tests of the option: replaces a changed picture and a changed setting, refuses once a game was played, writes nothing in a dry run; and one that without the option a picture is still kept.
