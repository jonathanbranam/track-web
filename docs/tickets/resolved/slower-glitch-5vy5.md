---
id: tw-5vy5
title: "Xmas scan page: slow the glitch down (Recipient flicker especially)"
kind: fix
created: 2026-12-06
created_by: external:aide
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-12-06T01:41:15Z
---

## The ask

The human, 2026-12-05 ~8:30 PM ET via aide (verbatim):

> the glitch is fine, but it's a little too fast / frenetic. The recipient changes too quickly. Other changes could also be slowed down some. But overall, i like it. thanks!

In `client-xmas/src/player/BrokenSystem.tsx` and `player/broken.css`:

- Recipient flicker: from every 450 ms to about every 1200 ms.
- Everything else about 1.5x slower: the title letter swap (300 ms tick), the CSS title split and panel tear durations (including the stage 2/3 overrides), the stage 3 eye pulse, and the rogue AI typing speed (55 ms/char). Keep the stage 2 reboot pattern as is.
- Keep the look; this is pacing only. Reduced motion behaviour unchanged.

Added, the human ~8:35 PM ET via aide (verbatim):

> let's add some different errors as well, since the field is there to use

- The "Last error" panel (`statusPanels` in `player/system.ts`) shows one fixed code per stage today. Make it cycle through a handful of different error lines per stage (e.g. `ERR 0x1225`, `SEGFAULT in nice_list.c`, `CHECKSUM MISMATCH: tag registry`, `TIMEOUT: north_pole_db`), changing every few seconds, at the slower pace above. Stage 3's should sound like the rogue AI. Static (one line) with reduced motion. Nothing in them may hint at a recipient or gift.

Refined, the human ~8:40 PM ET via aide (verbatim):

> receipient changes should be one error type, other glitches should return a different error number

So the Last error panel reports what just glitched, instead of cycling on its own timer:
- When the Recipient field changes, Last error shows the recipient error type (one family, e.g. `ERR 0x1225 RECIPIENT LOOKUP FAILED`; the number may vary within that family).
- When another glitch fires (title split/letter swap, panel tear, stage 2 reboot, rogue line), Last error shows a different error number for that glitch (each glitch kind its own code).
- Stage 3 wording may sound like the rogue AI. Nothing may hint at a recipient or gift. Reduced motion: one static line.
This replaces the "changing every few seconds" bullet above.

Added, the human ~8:50 PM ET via aide (verbatim), on "is 61% recovered static text?" and the aide's option to flicker it a few points around the stage's number:

> yeah, let's have it move around.

- The Tag registry "% recovered" value jumps a few points around the stage's number (stage 1 around 61, stage 2 around 34; stage 3 stays "??%" or flickers digits), moving when other glitches fire, at the slower pace. Static at the base number with reduced motion. Not tied to real progress.

Added, the human ~8:55 PM ET via aide (verbatim):

> another idea is to use something like a system recovering box with squares that fill and then go up and back down

- Give the Tag registry panel a recovery bar of square blocks (e.g. `[■■■■■■□□□□] 61%`) that fills up, then falls back, then climbs again: the system keeps trying to recover and failing. The % beside it moves with the bar (this is how the "move around" item above is done). Stage 3: the bar fills and empties erratically or shows `??`. Stage 4 (restored): full bar, 100%, still. Reduced motion: a still bar at the stage's base number. Slow pace, in the theme's colours.

Reference for the recovery bar, the human ~9:00 PM ET via aide (verbatim):

> similar to when running a harddrive scan or fix; the PS4 does it commonly when it is not shut off properly

- So: the feel of a disk check / repair screen after an unclean shutdown (a status line like "Checking tag registry..." / "Repairing..." above the block bar). In that spirit, not a copy of any console's screen.

Simplified, the human ~9:05 PM ET via aide (verbatim):

> It could be just "Tag registry            XXXXXX____" similar to that

- This overrides the bar details above: the Tag registry panel is just its label and a block bar in the value spot (filled blocks then empty ones), filling up and falling back. No percentage, no extra status line. Stage 3 erratic, stage 4 full and still, reduced motion still.

Corrected, the human ~9:07 PM ET via aide (verbatim):

> "Tag registry            XXXXXX____. 61%"

- Final form: label, block bar, then the percentage, e.g. `Tag registry      ██████░░░░ 61%`. The % moves with the bar. Still no extra status line.
