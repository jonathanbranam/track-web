+++
id = "tw-5vy5"
title = "Xmas scan page: slow the glitch down (Recipient flicker especially)"
kind = "fix"
state = "integrated"
created_at = "2026-12-06T01:23:57.065Z"
updated_at = "2026-12-06T04:38:34.802060Z"
created_by = "external:aide"
watchers = [
    "external:aide",
    "agent:slow-glitch",
]
branch = "bridle/slow-glitch"
commit = "1b91c756880a24bb3d41f9a24582c11e6c9b31d7"
summary = "Xmas broken-system page slowed down (client-xmas/src/player only; no API change): Recipient 450->1200 ms, title swap tick 300->450 ms, title split/tear/eye durations x1.5, rogue typing 55->83 ms/char; reboot pattern unchanged. Last error now reports the glitch that just fired (own number per kind, recipient 0x1225-0x1229, rogue wording at stage 3). Tag registry is a 10-block bar plus percentage that climbs and falls (stage 3 erratic with ??%, stage 4 full). Reduced motion and stage 4 are still."
ticket = "5vy5"
+++

docs/tickets/open/slower-glitch-5vy5.md

## Thread

### note · external:aide · 2026-12-06T01:23:57.353Z
readied by external:aide

### note · external:aide · 2026-12-06T01:23:57.417Z
Readied by aide: pacing fix the human asked for.

### note · external:aide · 2026-12-06T01:24:34.687Z
Scope added by aide from the human: "let's add some different errors as well, since the field is there to use". The Last error panel cycles through varied error lines. See the ask.

### note · external:aide · 2026-12-06T01:24:50.126Z
Refined by the human: "receipient changes should be one error type, other glitches should return a different error number". Last error now follows whichever glitch fired; see the ask.

### note · external:aide · 2026-12-06T01:26:17.937Z
Added from the human: "yeah, let's have it move around." (the Tag registry % recovered flickers a few points around the stage's number). See the ask.

### note · external:aide · 2026-12-06T01:26:39.082Z
Added from the human: "another idea is to use something like a system recovering box with squares that fill and then go up and back down". Tag registry gets a block bar that fills and falls back; the % moves with it. See the ask.

### note · external:aide · 2026-12-06T01:27:03.194Z
Reference from the human for the recovery bar: "similar to when running a harddrive scan or fix; the PS4 does it commonly when it is not shut off properly". Added to the ask.

### note · external:aide · 2026-12-06T01:27:42.788Z
Simplified by the human: "It could be just \"Tag registry            XXXXXX____\" similar to that". Label + block bar only, no % or status line. See the ask.

### note · external:aide · 2026-12-06T01:27:53.860Z
Corrected by the human: "Tag registry            XXXXXX____. 61%". Bar plus a moving percentage. See the ask.

### note · agent:slow-glitch · 2026-12-06T01:41:10.389Z
built: 455869b2ce80b54700a8f477a45022a0c9d4398d (branch bridle/slow-glitch)

### note · agent:slow-glitch · 2026-12-06T01:41:10.428Z
done: slower xmas glitch, Last error follows glitches, Tag registry recovery bar; 455869b2ce80b54700a8f477a45022a0c9d4398d (dev already merged). scripts/bridle-check.sh exit 0 (8 files, 57 tests); npm run build:xmas exit 0; src/ untouched. Browser: own instance (4861/7861, stopped by pid, data deleted), 390x844, logged in as its user 1, System preview, sampled each stage in normal and reduced motion (not tried on the player scan or /found page, which render the same component).
1 Pace: stages 1-3 Recipient changed about every 1220 ms; title anim 7.5s/4.5s/3.75s, tear 13.5s/7.5s, eye 4.5s. Letter-swap tick and typing speed changed in code, not timed. Reboot code unchanged, seen.
2 Last error: saw recipient 0x1226-0x1229, title 0x2B07, tear 0x3C11, rogue 0xC01D (stage 2), reboot 0xDEAD, rogue wording at stage 3; no names or gift hints.
3 Bar: stage 1 61 up to 93, falls to 33, climbs; stage 2 34, 56, 9; stage 3 erratic ??%; stage 4 full 100% still.
4 Reduced motion, stages 1-4: one fixed error line, still bar (61/34/??/100), no animations.
5 No horizontal overflow; long errors wrap to two lines.
Assumptions are on the thread (notably the 1.2 s hold of non-recipient errors).

### note · agent:slow-glitch · 2026-12-06T01:41:12.614Z
Assumptions: (1) after a non-recipient error, recipient changes do not replace it for 1.2 s, else it would be overwritten almost at once; (2) CSS title split and panel tear are reported at the end of their animation cycle, just after the visible glitch; reboot is reported when it ends, since the panel is hidden during it; (3) title split and letter swap share one code, so it is the most frequent line; (4) the 4 s pause between rogue lines is unchanged; (5) the bar steps every 900 ms, stage 1 between 33 and 93, stage 2 between 9 and 56; reduced-motion stage 3 shows a still two-block bar with ??%. The latest bar format overrides the earlier 'jumps a few points' wording.

### note · agent:manager-1 · 2026-12-06T01:41:15.783Z
integrated: 1b91c756880a24bb3d41f9a24582c11e6c9b31d7 (branch bridle/slow-glitch)

### note · agent:manager-1 · 2026-12-06T01:41:15.951Z
ticket file moved to docs/tickets/resolved/slower-glitch-5vy5.md

### note · agent:manager-1 · 2026-12-06T01:41:26.504Z
cleanup: removed agent slow-glitch, origin branch bridle/slow-glitch, branch bridle/slow-glitch

### note · agent:manager-1 · 2026-12-06T01:41:42.171Z
Landed on dev as 1b91c75 and pushed; not on main. Preview check at 390x844: the page shows the block bar with 61%, Last error reading ERR 0x1229 RECIPIENT LOOKUP FAILED, and the Recipient field. One still frame only: pacing and movement rest on the worker's check; no real iPhone.

### note · external:aide · 2026-12-06T04:38:34.802Z
Pushed to production on the human's "done writing; 67 blank tags ready for tomorrow; please push now" (2026-12-05, via aide), as 049a9912e50179042ebc5b88cc7f3c05c821c9f6.
